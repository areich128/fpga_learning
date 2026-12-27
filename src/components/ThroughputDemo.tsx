import { useState } from 'react'
import { parseNumber, type Limits } from '../models/number'
import { bitsToGigabytes, throughput } from '../models/throughput'
import { Experiment } from './Experiment'
import { NumberField } from './NumberField'

const fields = {
  lanes: { label: 'Parallel lanes', min: 1, max: 1024 },
  clockMHz: { label: 'Clock (MHz)', min: 1, max: 1000 },
  operations: { label: 'Operations in the job', min: 1, max: 1_000_000 },
  inputBits: { label: 'Input bits per operation', min: 1, max: 4096 },
  outputBits: { label: 'Output bits per operation', min: 1, max: 4096 },
  overheadCycles: { label: 'Pipeline overhead (cycles)', min: 0, max: 1000 },
} satisfies Record<string, Limits & { label: string }>
type Field = keyof typeof fields
const names = Object.keys(fields) as Field[]

const linkLimits = { min: 0.1, max: 1000, decimals: 1 }
const start: Record<Field, string> = {
  lanes: '16',
  clockMHz: '100',
  operations: '1000',
  inputBits: '32',
  outputBits: '32',
  overheadCycles: '2',
}

const show = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 3 })
const rate = (bits: number) => `${show(bits / 1e9)} Gbit/s = ${show(bitsToGigabytes(bits))} GB/s`

export function ThroughputDemo() {
  const [text, setText] = useState(start)
  const [link, setLink] = useState('none')
  const [linkText, setLinkText] = useState('6.4')

  const values = names.map((n) => [n, parseNumber(text[n], fields[n])] as const)
  const linkRate = parseNumber(linkText, linkLimits)
  const valid = values.every(([, v]) => v !== undefined) && (link === 'none' || linkRate !== undefined)
  const r = valid
    ? throughput({
        ...(Object.fromEntries(values) as Record<Field, number>),
        link: link === 'none' ? undefined : { gigabytesPerSecond: linkRate!, shared: link === 'shared' },
      })
    : undefined

  return (
    <Experiment title="Parallel throughput and bandwidth">
      <div className="fields">
        {names.map((n) => (
          <NumberField key={n} {...fields[n]} value={text[n]} onChange={(v) => setText({ ...text, [n]: v })} />
        ))}
      </div>
      <p>
        <label>
          Memory link{' '}
          <select value={link} onChange={(e) => setLink(e.target.value)}>
            <option value="none">No limit</option>
            <option value="shared">One link shared by inputs and outputs</option>
            <option value="separate">Separate links, one each way</option>
          </select>
        </label>
      </p>
      {link !== 'none' && (
        <NumberField
          label={link === 'shared' ? 'Link rate in total (GB/s)' : 'Rate of each link (GB/s)'}
          {...linkLimits}
          value={linkText}
          onChange={setLinkText}
        />
      )}
      {r ? (
        <table>
          <caption>Results</caption>
          <tbody>
            <tr>
              <th scope="row">Ideal issue cycles</th>
              <td>
                ⌈{text.operations} ÷ {text.lanes}⌉ = {show(r.idealIssueCycles)}
              </td>
            </tr>
            <tr>
              <th scope="row">Issue cycles with this link</th>
              <td>{show(r.issueCycles)}</td>
            </tr>
            <tr>
              <th scope="row">Total with overhead</th>
              <td>
                {show(r.totalCycles)} cycles = {show(r.totalMicroseconds)} µs
              </td>
            </tr>
            <tr>
              <th scope="row">Peak rate, all lanes busy</th>
              <td>{show(r.peakOperationsPerSecond / 1e6)} million operations/s</td>
            </tr>
            <tr>
              <th scope="row">Average over the job</th>
              <td>{show(r.averageOperationsPerSecond / 1e6)} million operations/s</td>
            </tr>
            <tr>
              <th scope="row">Input needed at peak</th>
              <td>{rate(r.inputBitsPerSecond)}</td>
            </tr>
            <tr>
              <th scope="row">Output needed at peak</th>
              <td>{rate(r.outputBitsPerSecond)}</td>
            </tr>
            <tr>
              <th scope="row">Limited by</th>
              <td>
                <strong>{r.limitedByLink ? 'The memory link' : 'The number of lanes'}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      ) : (
        <p>Correct the marked values to see results.</p>
      )}
    </Experiment>
  )
}
