// progress on this device. Actions are added, never changed
import { newId, dayOf, sortEvs, type Ev } from '@n5/core'
import { Dexie, type Table } from 'dexie'
import { LANGS, savedMeaning, setMeaning } from './meaning.ts'
import { getPrefs, setPrefs, type Prefs } from './prefs.ts'

export type NewEv = Pick<Ev, 'kind' | 'item' | 'skill' | 'grade' | 'data'>
interface Row {
  k: string
  v: unknown
}

const KINDS = ['seen', 'review', 'lesson', 'scene', 'exam', 'setting']
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const SKILLS = ['read', 'hear', 'recall', 'write']
const isStr = (x: unknown) => typeof x === 'string'
// a date that exists, written exactly as we write it
const isDay = (x: unknown) =>
  isStr(x) && /^\d{4}-\d\d-\d\d$/.test(x as string) && new Date(x as string).toJSON()?.slice(0, 10) === x
const isTime = (x: unknown) => isStr(x) && new Date(x as string).toJSON() === x
// the log is never edited, so a bad line must not get in: it could not be taken out
const isEv = (e: unknown) =>
  isObj(e) &&
  ['id', 'dev', 'cv'].every((k) => isStr(e[k])) &&
  isTime(e.at) &&
  isDay(e.day) &&
  KINDS.includes(e.kind as string) &&
  (e.item === undefined || isStr(e.item)) &&
  (e.skill === undefined || SKILLS.includes(e.skill as string)) &&
  (e.grade === undefined || [1, 2, 3, 4].includes(e.grade as number)) &&
  isObj(e.data)

// checks the whole file before anything is written
function read(json: string): { evs: Ev[]; set: Record<string, unknown> } {
  let f: unknown
  try {
    f = JSON.parse(json)
  } catch {
    f = null
  }
  if (!isObj(f) || f.app !== 'n5' || f.v !== 1 || !Array.isArray(f.evs) || !f.evs.every(isEv) || !isObj(f.set))
    throw new Error('not a progress file')
  return { evs: f.evs as Ev[], set: f.set }
}

export async function openStore(name = 'n5') {
  const db = new Dexie(name) as Dexie & { evs: Table<Ev, string>; set: Table<Row, string> }
  db.version(1).stores({ evs: 'id', set: 'k' })
  await db.open()

  // one id for this device, made once
  const dev = await db.transaction('rw', db.set, async () => {
    const old = await db.set.get('dev')
    if (old) return old.v as string
    const made = newId(Date.now())
    await db.set.put({ k: 'dev', v: made })
    return made
  })

  const all = async () => sortEvs(await db.evs.toArray())

  const stamp = (e: NewEv, ms: number, cv: string): Ev => ({
    ...e,
    id: newId(ms),
    dev,
    at: new Date(ms).toISOString(),
    day: dayOf(ms, new Date(ms).getTimezoneOffset()),
    cv,
  })

  return {
    all,
    async add(e: NewEv, ms: number, cv: string): Promise<Ev> {
      const full = stamp(e, ms, cv)
      await db.evs.add(full)
      return full
    },
    // all or nothing, so a closed tab cannot keep half a lesson
    async finish(es: NewEv[], key: string, ms: number, cv: string): Promise<void> {
      await this.commit(es, { [key]: null }, ms, cv)
    },
    async commit(es: NewEv[], sets: Record<string, unknown>, ms: number, cv: string): Promise<void> {
      await db.transaction('rw', db.evs, db.set, async () => {
        await db.evs.bulkAdd(es.map((e, i) => stamp(e, ms + i, cv)))
        await db.set.bulkPut(Object.entries(sets).map(([k, v]) => ({ k, v })))
      })
    },
    async get<T>(k: string, or: T): Promise<T> {
      const r = await db.set.get(k)
      return r ? (r.v as T) : or
    },
    set: async (k: string, v: unknown) => void (await db.set.put({ k, v })),
    // the device id stays behind, so two devices stay two
    async save(): Promise<string> {
      const set = Object.fromEntries((await db.set.toArray()).filter((r) => r.k !== 'dev').map((r) => [r.k, r.v]))
      // these two live outside the database
      const meaning = savedMeaning()
      return JSON.stringify({
        app: 'n5',
        v: 1,
        evs: await all(),
        set: { ...set, ...(meaning && { meaning }), prefs: getPrefs() },
      })
    },
    // returns how many actions were new. Settings from the file win
    async load(json: string): Promise<number> {
      const f = read(json)
      const { meaning, prefs, ...rest } = f.set
      // this device keeps its own id
      delete rest.dev
      const n = await db.transaction('rw', db.evs, db.set, async () => {
        const have = new Set(await db.evs.toCollection().primaryKeys())
        const fresh = [...new Map(f.evs.filter((e) => !have.has(e.id)).map((e) => [e.id, e])).values()]
        await db.evs.bulkAdd(fresh)
        await db.set.bulkPut(Object.entries(rest).map(([k, v]) => ({ k, v })))
        return fresh.length
      })
      const lang = LANGS.find(([k]) => k === meaning)
      if (lang) setMeaning(lang[0])
      if (prefs) setPrefs(prefs as Prefs)
      return n
    },
    // asks the browser not to clear the data when space runs low
    keep: async () => (await navigator.storage?.persist?.()) ?? false,
    close: () => db.close(),
  }
}
export type Store = Awaited<ReturnType<typeof openStore>>

// one connection for the whole app, never closed, so a screen change cannot cut a write short
let shared: Promise<Store | null> | undefined
// null when the browser refuses storage: the app still works, but forgets
export const store = () => (shared ??= openStore().catch(() => null))
