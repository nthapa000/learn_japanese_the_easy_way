// The access rules of every migration, tried on a throwaway database.
// Needs psql and a Postgres on this machine: PGHOST, PGPORT, PGUSER say where. Run: pnpm rules
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { dayOf, newId } from '../../core/src/events.ts'

const host = process.env.PGHOST ?? '127.0.0.1'
// it makes roles and databases, so never point it at a real project
if (!['127.0.0.1', 'localhost', '::1'].includes(host) || process.env.PGHOSTADDR) throw new Error('rule tests run on a local Postgres only')
const env = { ...process.env, PGHOST: host, PGUSER: process.env.PGUSER ?? 'postgres' }

const dir = resolve('supabase/migrations')
const migrations = readdirSync(dir)
  .filter((f) => f.endsWith('.sql'))
  .sort()

// Supabase used to hand every new table to all roles. Projects made after May 2026 do not
const OPEN = `alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;`

const q = (s: string) => `'${s.replaceAll("'", "''")}'`

it('numbers the migrations 0001, 0002 and so on', () => {
  expect(migrations.map((f) => f.slice(0, 5))).toEqual(migrations.map((_, i) => `${String(i + 1).padStart(4, '0')}_`))
})

describe.each([
  ['open', OPEN],
  ['closed', ''],
])('events table, %s default grants', (mode, grants) => {
  const name = `n5_rules_${mode}_${process.pid}`
  const run = (db: string, sql: string) =>
    execFileSync('psql', ['-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-d', db], {
      env,
      input: sql,
      encoding: 'utf8',
      stdio: 'pipe',
    }).trim()
  const root = (sql: string) => run(name, sql)
  // one request, as the server makes it: the role and the token's user
  const as = (user: string | null, sql: string) =>
    root(`begin;
      set local role ${user ? 'authenticated' : 'anon'};
      set local request.jwt.claims = ${q(JSON.stringify(user ? { sub: user } : {}))};
      ${sql};
      commit;`)

  const join_ = () => {
    const id = randomUUID()
    root(`insert into auth.users values ('${id}')`)
    return id
  }

  // a line as app/src/store.ts stamps it
  const line = (more: Record<string, unknown> = {}) => {
    const now = Date.now()
    return {
      id: newId(now),
      dev: newId(now),
      kind: 'review',
      item: 'v0101',
      skill: 'read',
      grade: 3,
      data: { due: true },
      at: new Date(now).toISOString(),
      day: dayOf(now, 0),
      cv: '0096c58c5f',
      ...more,
    }
  }
  // sends lines the way sync will: ids the server has are skipped
  const send = (rows: Record<string, unknown>[]) => {
    const cols = Object.keys(rows[0]!).join(', ')
    return `insert into public.events (${cols})
      select ${cols} from jsonb_populate_recordset(null::public.events, ${q(JSON.stringify(rows))})
      on conflict (id) do nothing`
  }
  // a bare insert: with "on conflict" the read rule would refuse it and hide a broken add rule
  const bare = (row: Record<string, unknown>) => send([row]).replace('on conflict (id) do nothing', '')

  // the server fills seq itself, so it must not be asked for
  const add = (user: string | null, row = line()) => as(user, send([row]))
  const count = (where = 'true') => Number(root(`select count(*) from public.events where ${where}`))

  beforeAll(() => {
    run('postgres', `drop database if exists ${name}`)
    run('postgres', `create database ${name}`)
    root(readFileSync(join(import.meta.dirname, 'supabase.sql'), 'utf8'))
    root(grants)
    for (const f of migrations) root(readFileSync(join(dir, f), 'utf8'))
  })
  afterAll(() => void run('postgres', `drop database if exists ${name}`))

  it('lets a user add and read their own lines', () => {
    const a = join_()
    const l = line()
    add(a, l)
    expect(as(a, 'select id, user_id, cv from public.events')).toBe(`${l.id}|${a}|${l.cv}`)
  })

  it('stores a line sent twice once', () => {
    const a = join_()
    const l = line()
    add(a, l)
    add(a, l)
    expect(count(`id = '${l.id}'`)).toBe(1)
  })

  it('takes every kind of line the app makes', () => {
    const a = join_()
    const bare = { item: undefined, skill: undefined, grade: undefined }
    for (const kind of ['seen', 'review', 'lesson', 'scene', 'exam', 'setting']) add(a, line({ kind, ...bare }))
    expect(count(`user_id = '${a}'`)).toBe(6)
  })

  it('hides a user from another', () => {
    const [a, b] = [join_(), join_()]
    add(a)
    expect(as(b, `select count(*) from public.events where user_id = '${a}'`)).toBe('0')
  })

  it('refuses a line forged in another name', () => {
    const [a, b] = [join_(), join_()]
    expect(() => add(b, line({ user_id: a }))).toThrow('row-level security')
    expect(() => as(b, bare(line({ user_id: a })))).toThrow('row-level security')
    expect(count(`user_id = '${a}'`)).toBe(0)
  })

  it('lets nobody change or remove a line', () => {
    const a = join_()
    add(a)
    for (const sql of [
      'update public.events set grade = 1',
      'delete from public.events',
      'truncate public.events',
    ]) {
      expect(() => as(a, sql), sql).toThrow('permission denied')
      expect(() => as(null, sql), sql).toThrow('permission denied')
    }
    expect(count(`user_id = '${a}' and grade = 3`)).toBe(1)
  })

  it('shuts out a visitor who is not signed in', () => {
    const a = join_()
    add(a)
    expect(() => as(null, 'select * from public.events')).toThrow('permission denied')
    expect(() => add(null)).toThrow('permission denied')
    expect(() => add(null, line({ user_id: a }))).toThrow('permission denied')
    expect(() => as(null, bare(line({ user_id: a })))).toThrow('permission denied')
  })

  it('keeps the numbering for itself', () => {
    const a = join_()
    expect(() => add(a, line({ seq: 1 }))).toThrow('seq')
    expect(() => as(a, `select nextval('public.events_seq_seq')`)).toThrow('permission denied')
  })

  it('numbers lines in the order they arrive', () => {
    const a = join_()
    add(a)
    add(a)
    expect(as(a, 'select count(distinct seq) from public.events where seq > 0')).toBe('2')
  })

  it('refuses a line that is out of bounds', () => {
    const a = join_()
    const late = new Date(Date.now() + 2 * 86_400_000).toISOString()
    const long = 'x'.repeat(65)
    for (const bad of [
      { kind: 'other' },
      { grade: 5 },
      { data: { said: 'x'.repeat(4000) } },
      { at: late },
      { cv: long },
      { item: long },
      { skill: long },
    ])
      expect(() => add(a, line(bad)), Object.keys(bad)[0]).toThrow('check constraint')
  })

  it('lets nobody change one column', () => {
    const a = join_()
    add(a)
    for (const col of ['data', 'item', 'at'])
      expect(() => as(a, `update public.events set ${col} = ${col}`), col).toThrow('permission denied')
  })

  it('removes every line with the account', () => {
    const [a, b] = [join_(), join_()]
    add(a)
    add(b)
    root(`delete from auth.users where id = '${a}'`)
    expect(count(`user_id = '${a}'`)).toBe(0)
    expect(count(`user_id = '${b}'`)).toBe(1)
  })
})
