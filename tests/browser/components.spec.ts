import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

test.beforeEach(({ page }) => page.goto('#/lesson/0.2'))

const demo = (page: Page) => page.getByRole('region', { name: 'Experiment: Register with clock enable' })

/** Reads one row of the demo's table: the text equivalent of its waveform. */
async function row(page: Page, name: string) {
  const table = demo(page).locator('details')
  if ((await table.getAttribute('open')) === null) await table.locator('summary').click()
  return table.getByRole('row', { name }).getByRole('cell').allTextContents()
}

test('a quiz explains a wrong answer without giving the right one, then allows a retry', async ({ page }) => {
  const quiz = page.locator('form').first()
  await expect(quiz.getByRole('button', { name: 'Check answer' })).toBeDisabled()
  await expect(quiz.getByRole('status')).toBeEmpty()
  await quiz.getByLabel('It becomes 9').check()
  await expect(quiz.getByRole('status')).toBeEmpty()
  await quiz.getByRole('button', { name: 'Check answer' }).click()
  await expect(quiz.getByRole('status')).toContainText('Not correct')
  await expect(quiz.getByRole('status')).toContainText('tested before the reset')
  await expect(quiz.getByRole('status')).not.toContainText('It becomes 0')
  await quiz.getByLabel('It becomes 0').check()
  await expect(quiz.getByRole('status')).toBeEmpty()
  await quiz.getByRole('button', { name: 'Check answer' }).click()
  await expect(quiz.getByRole('status')).toContainText('✓ Correct')
  await expect(quiz.getByRole('status')).toContainText('Reset priority comes from')
})

test('a multiple-choice quiz accepts several choices', async ({ page }) => {
  const quiz = page.locator('form').nth(1)
  await quiz.getByLabel('Changing d').check()
  await quiz.getByLabel('None of the inputs').check()
  await quiz.getByRole('button', { name: 'Check answer' }).click()
  await expect(quiz.getByRole('status')).toContainText('Not correct')
  await quiz.getByLabel('Changing d').uncheck()
  await quiz.getByRole('button', { name: 'Check answer' }).click()
  await expect(quiz.getByRole('status')).toContainText('✓ Correct')
})

test('a worksheet hides its answer until every prediction is written, and saves them', async ({ page }) => {
  const sheet = page.getByRole('group', { name: 'Prediction worksheet' })
  const compare = sheet.getByRole('button', { name: 'Compare with the worked answer' })
  const boxes = sheet.getByRole('textbox')
  await boxes.nth(0).fill('x')
  await boxes.nth(1).fill('5')
  await boxes.nth(2).fill('  ')
  await expect(compare).toBeDisabled()
  await boxes.nth(2).fill('9')
  await expect(sheet.getByText('is still 5')).toHaveCount(0)
  await compare.click()
  await expect(sheet.getByText('is still 5')).toBeVisible()
  await page.reload()
  await expect(boxes.nth(2)).toHaveValue('9')
  await expect(sheet.getByText('is still 5')).toHaveCount(0)
  await boxes.nth(2).fill('5')
  await expect(boxes.nth(2)).toHaveValue('5')
})

test('hints appear one at a time and the solution starts concealed', async ({ page }) => {
  const hints = page.getByRole('group', { name: 'Hints' })
  await expect(hints.getByRole('listitem')).toHaveCount(0)
  await hints.getByRole('button', { name: 'Show hint 1 of 3' }).click()
  await expect(hints.getByRole('listitem')).toHaveCount(1)
  await hints.getByRole('button', { name: 'Show hint 2 of 3' }).click()
  await hints.getByRole('button', { name: 'Show hint 3 of 3' }).click()
  await expect(hints.getByRole('listitem')).toHaveCount(3)
  await expect(hints.getByRole('button', { name: 'All hints shown' })).toBeDisabled()

  const answer = page.getByText('wraps from 15 to 0', { exact: false }).filter({ hasText: '//' })
  await expect(answer).toHaveCount(0)
  await page.getByRole('button', { name: 'Show solution' }).click()
  await expect(answer.first()).toBeVisible()
  await page.getByRole('button', { name: 'Hide solution' }).click()
  await expect(answer).toHaveCount(0)
})

test('stepping the register gives post-edge values, holds, resets, stops and restarts', async ({ page }) => {
  const step = demo(page).getByRole('button', { name: 'Step one rising edge' })
  expect(await row(page, 'q[3:0]')).toEqual(['x'])
  await demo(page).getByLabel('en = 0').check()
  expect(await row(page, 'q[3:0]')).toEqual(['x'])
  await step.click()
  await demo(page).getByLabel('en = 1').uncheck()
  await demo(page).getByRole('combobox').selectOption('9')
  await step.click()
  expect(await row(page, 'q[3:0]')).toEqual(['x', '5', '5'])
  await demo(page).getByLabel('en = 0').check()
  await demo(page).getByLabel('rst = 0').check()
  await step.click()
  expect(await row(page, 'q[3:0]')).toEqual(['x', '5', '5', '0'])
  await expect(demo(page).getByText('After edge 3')).toBeVisible()
  for (let i = 3; i < 10; i++) await step.click()
  await expect(step).toBeDisabled()
  await demo(page).getByRole('button', { name: 'Restart model' }).click()
  expect(await row(page, 'q[3:0]')).toEqual(['x'])
  await expect(demo(page).getByLabel('rst = 0')).not.toBeChecked()
})

test('waveforms state their edge convention and say they are not HDL simulation', async ({ page }) => {
  await expect(page.getByText('shows values just after rising edge').first()).toBeVisible()
  await expect(demo(page).getByText('No HDL is being simulated')).toBeVisible()
})

test('the scratchpad saves edits, can be emptied, and can go back to the starter', async ({ page }) => {
  const pad = page.getByRole('region', { name: 'Write a 4-bit counter' })
  const box = pad.getByRole('textbox')
  await expect(pad.getByText('does not compile, simulate or check')).toBeVisible()
  await expect(pad.getByRole('button', { name: 'Discard my edits' })).toBeDisabled()
  await expect(box).toHaveValue(/^module counter \(\n {2}input {2}logic/)
  await box.fill('')
  await expect(box).toHaveValue('')
  await box.fill('my code')
  await page.reload()
  await expect(box).toHaveValue('my code')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    pad.getByRole('button', { name: 'Download' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('counter.sv')
  expect(readFileSync(await download.path(), 'utf8')).toBe('my code')
  await pad.getByRole('button', { name: 'Discard my edits' }).click()
  await expect(box).toHaveValue(/TODO/)
})

test('code can be copied and downloaded exactly', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const block = page.locator('.code').first()
  await block.getByRole('button', { name: 'Copy' }).click()
  await expect(block.getByRole('status')).toHaveText('Copied')
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    block.getByRole('button', { name: 'Download' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('enabled_register.sv')
  expect(readFileSync(await download.path(), 'utf8')).toBe(copied)
  expect(copied).toMatch(/^module enabled_register \([\s\S]*q <= d;[\s\S]*endmodule\n$/)
})

test('checklists and competency ratings are saved and mark the lesson in progress', async ({ page }) => {
  await page.getByLabel('I tested rst and en together').check()
  await expect(page.getByText('1 of 3 done')).toBeVisible()
  await page.getByRole('group', { name: /Say which waveform column/ }).getByLabel('With notes').check()
  await page.reload()
  await expect(page.getByLabel('I tested rst and en together')).toBeChecked()
  await expect(page.getByRole('group', { name: /Say which/ }).getByLabel('With notes')).toBeChecked()
  await expect(page.getByRole('group', { name: /Explain what a clock/ }).getByLabel('With notes')).not.toBeChecked()
  await page.goto('#/progress')
  await expect(page.getByRole('main').getByText('0.2 Using the interactive tools: In progress')).toBeVisible()
  await page.goto('#/lesson/0.2')
  await page.getByLabel('I tested rst and en together').uncheck()
  await expect(page.getByText('0 of 3 done')).toBeVisible()
})

test('interactive tools work from the keyboard', async ({ page }) => {
  const step = demo(page).getByRole('button', { name: 'Step one rising edge' })
  await demo(page).getByLabel('en = 0').focus()
  await page.keyboard.press('Space')
  await step.focus()
  await page.keyboard.press('Enter')
  expect(await row(page, 'q[3:0]')).toEqual(['x', '5'])
  const quiz = page.locator('form').first()
  await quiz.getByLabel('It becomes 9').focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(quiz.getByRole('status')).toContainText('✓ Correct')
})

test('previous and next move between lessons', async ({ page }) => {
  await page.getByRole('link', { name: /Previous: 0\.1/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('0.1 How this course works')
  await page.getByRole('link', { name: /Next: 0\.2/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('0.2 Using the interactive tools')
})
