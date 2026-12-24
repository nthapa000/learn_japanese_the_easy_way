import type { Page } from '@playwright/test'

// joins every pair by trying, so a test needs to know nothing about the lesson
export async function solve(page: Page) {
  const left = page.getByRole('group', { name: 'Japanese' }).getByRole('button')
  const right = page.getByRole('group', { name: 'Meanings' }).getByRole('button')
  for (let i = 0; i < (await left.count()); i++)
    for (let j = 0; j < (await right.count()); j++) {
      if (!(await left.nth(i).isEnabled())) break
      if (!(await right.nth(j).isEnabled())) continue
      await left.nth(i).click()
      await right.nth(j).click()
    }
}
