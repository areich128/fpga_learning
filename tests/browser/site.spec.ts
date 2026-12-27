import { readFileSync, readdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const lessonIds = readdirSync('content')
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => f.replace('.mdx', ''))

const openContents = async (page: Page) => {
  const button = page.getByRole('button', { name: 'Contents' })
  if (await button.isVisible()) await button.click()
}

for (const path of ['#/', '#/progress', ...lessonIds.map((id) => `#/lesson/${id}`)]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${path} in ${theme} theme is accessible, fits the screen and has no errors`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
      await page.emulateMedia({ colorScheme: theme })
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      await openContents(page)
      const results = await new AxeBuilder({ page }).analyze()
      expect(results.violations.map((v) => [v.id, v.nodes.map((n) => n.html)])).toEqual([])
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])
    })
  }
}

test('every internal link leads to a real page', async ({ page }) => {
  for (const path of ['#/', '#/progress', ...lessonIds.map((id) => `#/lesson/${id}`)]) {
    await page.goto(path)
    const links = await page.locator('a[href^="#"]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!))
    for (const link of new Set(links)) {
      expect(['#/', '#/progress', ...lessonIds.map((id) => `#/lesson/${id}`)], `link on ${path}`).toContain(link)
    }
  }
})

test('the sample lesson shows equations, highlighted code and a component', async ({ page }) => {
  await page.goto('#/lesson/0.1')
  await expect(page.locator('.katex-display')).toHaveCount(0) // The answer waits for a prediction.
  await page.getByRole('textbox').fill('64')
  await page.getByRole('button', { name: 'Compare with the worked answer' }).click()
  await expect(page.locator('.katex-display')).toBeVisible()
  await expect(page.locator('pre .hljs-keyword').first()).toBeVisible()
  await expect(page.getByText('Common mistake', { exact: true })).toBeVisible()
})

test('direct links, refresh, and back and forward work', async ({ page }) => {
  await page.goto('#/lesson/0.1')
  const heading = page.getByRole('heading', { level: 1 })
  await expect(heading).toHaveText('0.1 How this course works')
  await page.reload()
  await expect(heading).toHaveText('0.1 How this course works')
  await openContents(page)
  await page.getByRole('link', { name: 'Your progress and data' }).first().click()
  await expect(heading).toHaveText('Your progress and data')
  await expect(page).toHaveTitle(/Your progress and data/)
  await page.goBack()
  await expect(heading).toHaveText('0.1 How this course works')
})

test('planned and unknown lessons say so', async ({ page }) => {
  await page.goto('#/lesson/1.7')
  await expect(page.getByText('planned but has not been written yet')).toBeVisible()
  await expect(page.getByRole('checkbox')).toHaveCount(0)
  await openContents(page)
  await expect(page.getByRole('link', { name: /From RTL to device/ })).toHaveCount(0)
  await page.goto('#/lesson/99.9')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lesson not found')
  await page.goto('#/nonsense')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
})

test('opening a lesson does not count as progress; marking it does, and it persists', async ({ page }) => {
  await page.goto('#/lesson/0.1')
  await openContents(page)
  const link = page.getByRole('navigation', { name: 'Course contents' }).getByRole('link', { name: /0\.1/ })
  await expect(link).toContainText('Not started')
  await page.getByRole('checkbox', { name: 'I have completed this lesson' }).check()
  await expect(link).toContainText('Complete')
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'I have completed this lesson' })).toBeChecked()
})

test('progress can be exported, reset and imported', async ({ page }) => {
  await page.goto('#/lesson/0.1')
  await page.getByRole('checkbox', { name: 'I have completed this lesson' }).check()
  await page.goto('#/progress')
  const main = page.getByRole('main')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export progress' }).click(),
  ])
  const saved = readFileSync(await download.path())

  await page.getByRole('button', { name: 'Reset progress…' }).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(main.getByText('0.1 How this course works: Complete')).toBeVisible()
  await page.getByRole('button', { name: 'Reset progress…' }).click()
  await page.getByRole('button', { name: 'Delete everything' }).click()
  await expect(main.getByText('0.1 How this course works: Not started')).toBeVisible()

  const file = { name: 'progress.json', mimeType: 'application/json' }
  await page.getByLabel(/Import progress/).setInputFiles({ ...file, buffer: saved })
  await expect(main.getByText('0.1 How this course works: Complete')).toBeVisible()
  await page.getByLabel(/Import progress/).setInputFiles({ ...file, buffer: Buffer.from('{}') })
  await expect(page.getByText(/Nothing was changed/)).toBeVisible()
  await expect(main.getByText('0.1 How this course works: Complete')).toBeVisible()
})

test('blocked or damaged storage is reported and the site still works', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('fpga-academy:progress', 'garbage'))
  await page.goto('#/lesson/0.1')
  await expect(page.getByRole('alert')).toContainText('could not be read')
  expect(await page.evaluate(() => localStorage.getItem('fpga-academy:progress:unreadable'))).toBe('garbage')

  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked')
      },
    }),
  )
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('blocking storage')
  await page.getByRole('checkbox', { name: 'I have completed this lesson' }).check()
  await expect(page.getByRole('checkbox', { name: 'I have completed this lesson' })).toBeChecked()
})

test('two open tabs share progress', async ({ page, context }) => {
  await page.goto('#/lesson/0.1')
  const other = await context.newPage()
  await other.goto('#/lesson/0.1')
  await other.getByRole('checkbox', { name: 'I have completed this lesson' }).check()
  await expect(page.getByRole('checkbox', { name: 'I have completed this lesson' })).toBeChecked()
})

test('the theme choice persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('#/')
  await page.getByRole('button', { name: 'Use dark theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('the site can be used from the keyboard', async ({ page }) => {
  await page.goto('#/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  const first = page.getByRole('main').getByRole('link').first()
  await expect(first).toBeFocused()
  expect(await first.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('solid')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('0.1 How this course works')
  await expect(page.getByRole('main')).toBeFocused()
  await page.getByRole('checkbox', { name: 'I have completed this lesson' }).focus()
  await page.keyboard.press('Space')
  await expect(page.getByRole('checkbox', { name: 'I have completed this lesson' })).toBeChecked()
})
