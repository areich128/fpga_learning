import { expect, test, type Page } from '@playwright/test'

test.beforeEach(({ page }) => page.goto('#/lesson/0.3'))

const experiment = (page: Page, title: string) =>
  page.getByRole('region', { name: `Experiment: ${title}`, exact: true })

test('every experiment says it is conceptual, and has a prediction with a hidden answer', async ({ page }) => {
  const experiments = page.getByRole('region', { name: /^Experiment: / })
  await expect(experiments).toHaveCount(6)
  await expect(experiments.getByText('No HDL is being simulated, synthesized or timed')).toHaveCount(6)
  await expect(page.getByRole('group', { name: 'Prediction worksheet' })).toHaveCount(5)
  await expect(page.getByText('Objective:')).toHaveCount(5)
  await expect(page.getByText('What to take away.')).toHaveCount(5)
  await expect(page.getByText('Model assumptions')).toHaveCount(5)
  await expect(page.getByText('addresses 1 and 2')).toHaveCount(0)
})

test('LUT: inputs select a stored bit, and Q waits for the clock', async ({ page }) => {
  const lut = experiment(page, 'Programmable LUT')
  await lut.getByRole('combobox').selectOption('XOR')
  await expect(lut.getByText("0110, or 4'h6")).toBeVisible()
  await lut.getByLabel('A = 0').check()
  await expect(lut.getByRole('row', { name: /selected/ })).toContainText('bit 1 = 1')
  await expect(lut.getByText('O = 1')).toBeVisible()
  await expect(lut.getByText("0110, or 4'h6")).toBeVisible() // Inputs do not change the configuration.
  await expect(lut.getByText('Q = x')).toBeVisible()
  await lut.getByRole('button', { name: 'Step one rising edge' }).click()
  await expect(lut.getByText('Q = 1')).toBeVisible()
  await lut.getByLabel('bit 1 = 1').uncheck()
  await expect(lut.getByText('O = 0')).toBeVisible()
  await expect(lut.getByText('Q = 1')).toBeVisible()
  await expect(lut.getByRole('combobox')).toHaveValue('Custom')
  await lut.getByRole('button', { name: 'Restart model' }).click()
  await expect(lut.getByText('Q = x')).toBeVisible()
})

test('fabric: the published solution works, and faults are reported', async ({ page }) => {
  const fabric = experiment(page, 'Small routing fabric')
  const route = (name: string) => fabric.getByLabel(name, { exact: true })
  await expect(fabric.getByText('Y is not connected')).toBeVisible()
  await expect(route('A to Y')).toHaveCount(0)
  for (const name of ['A to L1.0', 'B to L1.1', 'L1 to L3.0', 'C to L3.1', 'L3 to Y']) await route(name).check()
  await expect(fabric.getByText('No problems found')).toBeVisible()
  await expect(fabric.getByText('Using 2 of 3 LUTs and 5 of 21 switches')).toBeVisible()
  let expected = 0
  for (const input of ['A', 'B', 'C']) {
    await expect(fabric.getByText(`Y = ${expected}`)).toBeVisible()
    await fabric.getByLabel(`${input} = 0`).check()
    expected = 1 - expected
  }
  await expect(fabric.getByText('Y = 1')).toBeVisible()
  await route('B to L1.0').check()
  await expect(fabric.getByText('L1.0 has several drivers: A and B')).toBeVisible()
  await expect(fabric.getByText('Y = x')).toBeVisible()
  await fabric.getByRole('button', { name: 'Clear all routes' }).click()
  await route('L1 to L2.0').check()
  await route('L2 to L1.0').check()
  await expect(fabric.getByText('Combinational loop through L1 and L2')).toBeVisible()
})

test('fabric: no route is drawn across a block it does not connect to', async ({ page }) => {
  const fabric = experiment(page, 'Small routing fabric')
  for (const box of await fabric.locator('.switches').getByRole('checkbox').all()) await box.check()
  const crossings = await fabric.locator('svg.diagram').evaluate((svg) => {
    const boxes = [...svg.querySelectorAll('rect')].map((r) => r.getBBox())
    const wires = [...svg.querySelectorAll<SVGPathElement>('path[marker-end]')]
    return wires.filter((wire) => {
      for (let at = 1; at < wire.getTotalLength(); at += 1) {
        const p = wire.getPointAtLength(at)
        if (boxes.some((b) => p.x > b.x + 1 && p.x < b.x + b.width - 1 && p.y > b.y + 1 && p.y < b.y + b.height - 1))
          return true
      }
      return false
    }).length
  })
  expect(crossings).toBe(0)
})

test('throughput: worked example, link limit and invalid input', async ({ page }) => {
  const demo = experiment(page, 'Parallel throughput and bandwidth')
  const row = (name: string) => demo.getByRole('row', { name })
  await expect(row('Ideal issue cycles')).toContainText('63')
  await expect(row('Total with overhead')).toContainText('65 cycles = 0.65 µs')
  await expect(row('Input needed at peak')).toContainText('51.2 Gbit/s = 6.4 GB/s')
  await expect(row('Limited by')).toContainText('The number of lanes')
  await demo.getByRole('combobox').selectOption('shared')
  for (const [lanes, cycles, limit] of [
    ['16', '125', 'memory link'],
    ['32', '125', 'memory link'],
    ['8', '125', 'number of lanes'],
    ['7', '143', 'number of lanes'],
  ] as const) {
    await demo.getByLabel('Parallel lanes').fill(lanes)
    await expect(row('Issue cycles with this link').getByRole('cell')).toHaveText(cycles)
    await expect(row('Limited by')).toContainText(limit)
  }
  for (const bad of ['0', '', '-3', '2.5', '1025']) {
    await demo.getByLabel('Parallel lanes').fill(bad)
    await expect(demo.getByText('Enter a whole number from 1 to 1,024')).toBeVisible()
    await expect(demo.getByRole('table')).toHaveCount(0)
  }
})

/** Reads one row of an experiment's waveform table. */
async function wave(page: Page, title: string, name: string) {
  const table = experiment(page, title).locator('details')
  if ((await table.getAttribute('open')) === null) await table.locator('summary').click()
  const row = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name, exact: true }) })
  return row.getByRole('cell').allTextContents()
}

test('pipeline: a bubble travels, reset empties it, and restart clears everything', async ({ page }) => {
  const title = 'Clock-stepped pipeline'
  const demo = experiment(page, title)
  const step = demo.getByRole('button', { name: 'Step one rising edge' })
  await step.click()
  await demo.getByLabel('in_valid = 1').uncheck()
  await step.click()
  await demo.getByLabel('in_valid = 0').check()
  for (let i = 0; i < 3; i++) await step.click()
  expect(await wave(page, title, 'stage 3')).toEqual(['–', '–', '–', 'T1', '–', 'T2'])
  expect(await wave(page, title, 'v3')).toEqual(['0', '0', '0', '1', '0', '1'])
  await demo.getByLabel('rst = 0').check()
  await step.click()
  await expect(demo.getByText('stage 1: – → stage 2: – → stage 3: –')).toBeVisible()
  await demo.getByRole('button', { name: 'Restart model' }).click()
  expect(await wave(page, title, 'stage 3')).toEqual(['–'])
  expect(await wave(page, title, 'input')).toEqual(['T1'])
})

test('stage delays: the figures quoted in the lesson', async ({ page }) => {
  const demo = experiment(page, 'One long path or three short ones')
  await expect(demo.getByRole('row', { name: 'Time between results' }).getByRole('cell')).toHaveText(['10.5 ns', '4.5 ns'])
  await expect(demo.getByRole('row', { name: 'Time from input' }).getByRole('cell')).toHaveText(['10.5 ns', '13.5 ns'])
  await demo.getByLabel('Stage 1 logic').fill('fast')
  await expect(demo.getByRole('table')).toHaveCount(0)
})

test('dot product: the counts and edges quoted in the lesson', async ({ page }) => {
  const title = 'Three dot-product architectures'
  const demo = experiment(page, title)
  const step = demo.getByRole('button', { name: 'Step one rising edge' })
  await step.click()
  await demo.getByRole('combobox').selectOption({ label: '[255, 255, 255, 255] · [255, 255, 255, 255]' })
  await expect(demo.getByText('the vector offered is not accepted')).toBeVisible()
  for (let i = 1; i < 11; i++) await step.click()
  const valid = async (name: string) =>
    (await wave(page, title, name)).flatMap((v, edge) => (v === '1' ? [edge] : []))
  expect(await valid('B valid')).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11])
  expect(await valid('C valid')).toEqual([5, 10])
  const results = demo.getByRole('row', { name: 'Results so far' })
  await expect(results).toContainText('20 (accepted at edge 1, valid after 5); 260100 (accepted at edge 6, valid after 10)')
  await demo.getByRole('button', { name: 'Restart model' }).click()
  await expect(results.getByRole('cell')).toHaveText(['–', 'none', 'none'])
})
