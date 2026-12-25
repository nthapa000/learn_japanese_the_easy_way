// sitting a mock exam from start to end
import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const narrow = () => document.documentElement.scrollWidth
const count = (page: Page) => page.getByRole('heading', { name: /^Question \d+ of \d+$/ })
const choice = (page: Page) => page.locator('main button[aria-pressed]:not(:has-text("Flag"))').first()
const faults = async (page: Page) => (await new AxeBuilder({ page }).analyze()).violations

// a screen holds up in the dark and with large text
async function fits(page: Page) {
  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await faults(page)).toEqual([])
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
  await page.emulateMedia({ colorScheme: 'light' })
}

// answers every question of the paper on screen and gives it in
async function sit(page: Page) {
  await expect(count(page)).toBeVisible()
  const all = Number((await count(page).textContent())!.split(' of ')[1])
  for (let i = 1; i <= all; i++) {
    await expect(count(page)).toHaveText(`Question ${i} of ${all}`)
    await choice(page).click()
    await page
      .getByRole('button', { name: i < all ? 'Next' : 'Finish this paper' })
      .last()
      .click()
  }
  return all
}

test.describe('with no network', () => {
  test.use({ serviceWorkers: 'allow' })

  test('a whole mock exam can be finished, sound and all', async ({ page, context }) => {
    test.setTimeout(240_000)
    await page.goto('/exam/x1')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await expect(page.getByText('The sound is saved')).toBeVisible({ timeout: 90_000 })
    await context.setOffline(true)
    await page.reload()
    let done = 0
    for (const name of ['vocabulary', 'grammar and reading']) {
      await page.getByRole('button', { name: `Start the ${name} paper` }).click()
      done += await sit(page)
    }
    await page.getByRole('button', { name: 'Start the listening paper' }).click()
    // the first talk is really played, from the saved copy
    await expect(page.locator('[data-ear="over"]')).toBeVisible({ timeout: 90_000 })
    done += await sit(page)
    expect(done).toBe(67)
    // the report, still with no network
    await expect(page.getByRole('heading', { name: /^(A clear pass|Close|Not yet)$/ })).toBeVisible()
    await expect(page.getByText(/In all \d+ of 180/)).toBeVisible()
  })
})

test('the clock keeps running, and time up hands the paper in', async ({ page }) => {
  await page.clock.install()
  await page.goto('/exam/x1')
  await page.getByRole('button', { name: 'Start the vocabulary paper' }).click()
  await expect(page.getByRole('timer')).toHaveText(/^(20:00|19:\d\d)$/)
  await choice(page).click()
  await page.clock.fastForward('16:00')
  await expect(page.getByText('Less than 5 minutes left')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('timer')).toHaveText(/^[34]:\d\d$/)
  await expect(choice(page)).toHaveAttribute('aria-pressed', 'true')
  await page.clock.fastForward('05:00')
  await expect(page.getByRole('button', { name: 'Start the grammar and reading paper' })).toBeVisible()
  await expect(page.getByText('not timed')).toBeVisible()
  await expect(page.getByText('Time ran out')).toBeVisible()
})

test('flags, the question list, no marks, and a warning for gaps', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/exam/x1')
  await expect(page.getByRole('button', { name: /^Start the/ })).toBeVisible()
  expect(await faults(page)).toEqual([])
  await page.getByRole('button', { name: /^Start the/ }).click()
  await choice(page).click()
  await expect(page.getByRole('button', { name: 'Check' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Flag' }).click()
  await page.getByText('All questions').click()
  await expect(page.getByRole('button', { name: 'Question 1, answered, flagged' })).toBeVisible()
  await page.getByRole('button', { name: 'Question 5, no answer' }).click()
  await expect(count(page)).toHaveText(/^Question 5 of/)
  await page.getByRole('button', { name: 'Previous question' }).click()
  await expect(count(page)).toHaveText(/^Question 4 of/)
  expect(await faults(page)).toEqual([])
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
  await page.evaluate(() => (document.documentElement.style.fontSize = ''))
  await page.screenshot({ path: '../docs/progress/img/w38-exam.png' })
  await page.getByText('All questions').click()
  const finish = page.getByRole('button', { name: 'Finish this paper' })
  if (!(await finish.isVisible())) await page.getByText('All questions').click()
  await finish.click()
  await expect(page.getByText('without an answer')).toBeVisible()
  await finish.click()
  await expect(page.getByText('Paper 2 of 3')).toBeVisible()
})

test('a talk plays once, even after a reload', async ({ page }) => {
  test.slow()
  await page.goto('/exam/x1')
  for (const name of ['vocabulary', 'grammar and reading']) {
    await page.getByRole('button', { name: `Start the ${name} paper` }).click()
    await page.getByText('All questions').click()
    await page.getByRole('button', { name: 'Finish this paper' }).first().click()
    await page.getByRole('button', { name: 'Finish this paper' }).first().click()
  }
  await page.getByRole('button', { name: 'Start the listening paper' }).click()
  await expect(page.getByRole('button', { name: 'Previous question' })).toHaveCount(0)
  await expect(page.locator('[data-ear="over"]')).toBeVisible({ timeout: 90_000 })
  await page.reload()
  await expect(page.locator('[data-ear="over"]')).toBeVisible()
  await expect(page.getByRole('button', { name: /Play|Slow/ })).toHaveCount(0)
})

test('a talk that cannot be heard is not used up', async ({ page }) => {
  await page.route('**/a/ja/**', (r) => r.abort())
  await page.goto('/exam/x1')
  for (const name of ['vocabulary', 'grammar and reading']) {
    await page.getByRole('button', { name: `Start the ${name} paper` }).click()
    await page.getByText('All questions').click()
    await page.getByRole('button', { name: 'Finish this paper' }).first().click()
    await page.getByRole('button', { name: 'Finish this paper' }).first().click()
  }
  await page.getByRole('button', { name: 'Start the listening paper' }).click()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  await page.unroute('**/a/ja/**')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.locator('[data-ear="on"]')).toBeVisible()
})

test('the report shows both sections, the misses with reasons, and sends words to reviews', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.clock.install()
  await page.goto('/exam/x1')
  // the first choice on the written papers, nothing on the listening one
  for (const name of ['vocabulary', 'grammar and reading']) {
    await page.getByRole('button', { name: `Start the ${name} paper` }).click()
    await sit(page)
  }
  await page.getByRole('button', { name: 'Start the listening paper' }).click()
  for (let i = 0; i < 23; i++) await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Finish this paper' }).click()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  await expect(page.getByText('Pass mark 38.')).toBeVisible()
  await expect(page.getByText('Pass mark 19.')).toBeVisible()
  await expect(page.getByText('This is an estimate')).toBeVisible()
  await expect(page.getByText(/words? you missed will come back in your reviews/)).toBeVisible()
  const miss = page.locator('[data-miss]').first()
  await miss.locator('summary').click()
  await expect(miss.getByText('Right answer:')).toBeVisible()
  expect(await faults(page)).toEqual([])
  await page.screenshot({ path: '../docs/progress/img/w39-report.png' })
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  expect(await page.evaluate(narrow)).toBeLessThanOrEqual(360)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Not yet' })).toBeVisible()
  // the next day the missed words are really asked, though no lesson was taken
  await page.clock.fastForward('30:00:00')
  await page.goto('/review')
  await expect(page.getByRole('button', { name: /Check|Continue/ })).toBeVisible()
  await expect(page.getByText('Nothing to review yet')).toHaveCount(0)
})

test('time running out is not said again when the paper is sat again', async ({ page }) => {
  await page.clock.install()
  await page.goto('/exam/u33l05')
  await page.getByRole('button', { name: /^Start the/ }).click()
  await page.clock.fastForward('01:00:00')
  await expect(page.getByText('Time ran out')).toBeVisible()
  await page.getByRole('button', { name: 'Sit it again' }).click()
  await page.getByRole('button', { name: 'Yes, start again' }).click()
  await expect(page.getByRole('button', { name: /^Start the/ })).toBeVisible()
  await expect(page.getByText('Time ran out')).toHaveCount(0)
})

test('a paper that is not a mock is not offered', async ({ page }) => {
  await page.goto('/exam/x0')
  await expect(page.getByRole('heading', { name: 'There is no such exam' })).toBeVisible()
})

test('a timed paper of the course is one paper, and ends in a count', async ({ page }) => {
  await page.goto('/exam/u33l05')
  await expect(page.getByRole('heading', { name: 'Timed paper' })).toBeVisible()
  await fits(page)
  await page.screenshot({ path: '../docs/progress/img/w40-paper.png' })
  await page.getByRole('button', { name: 'Start the vocabulary paper' }).click()
  const all = await sit(page)
  await expect(page.getByRole('heading', { name: 'Vocabulary paper done' })).toBeVisible()
  await expect(page.getByText(new RegExp(`of ${all} right`))).toBeVisible()
  await expect(page.getByText('Pass mark')).toHaveCount(0)
  await fits(page)
})

test('the mistake review waits for its mock, then counts as done', async ({ page }) => {
  await page.goto('/exam/u36l02')
  await expect(page.getByRole('heading', { name: 'Sit Mock exam 1 first' })).toBeVisible()
  await fits(page)
  await page.getByRole('link', { name: 'Go to Mock exam 1' }).click()
  for (const name of ['vocabulary', 'grammar and reading', 'listening']) {
    await page.getByRole('button', { name: `Start the ${name} paper` }).click()
    if (name === 'listening') {
      for (let i = 0; i < 23; i++) await page.getByRole('button', { name: 'Next', exact: true }).click()
      await page.getByRole('button', { name: 'Finish this paper' }).click()
    } else await sit(page)
  }
  await expect(page.getByText(/In all \d+ of 180/)).toBeVisible()
  // starting it again must not lose the last finished one
  await page.getByRole('button', { name: 'Sit it again' }).click()
  await expect(page.getByRole('alert')).toContainText('takes this report off the screen')
  await page.screenshot({ path: '../docs/progress/img/sit-again.png' })
  await page.getByRole('button', { name: 'Yes, start again' }).click()
  await expect(page.getByRole('button', { name: 'Start the vocabulary paper' })).toBeVisible()
  await page.goto('/exam/u36l02')
  await expect(page.getByRole('heading', { name: /^What you missed/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sit it again' })).toHaveCount(0)
  await page.goto('/')
  // the unit holding what is next opens by itself
  const rows = page.locator('details[open] a', { hasText: 'Exam' })
  await expect(rows.filter({ hasText: 'Done' })).toHaveCount(2)
})
