import { useState } from 'react'
import { clockEdge, setInputs } from '../models/clock'
import { parseNumber } from '../models/number'
import { periods, pipelineNext, pipelineStart, type Token } from '../models/pipeline'
import { BitBox } from './BitBox'
import { ClockControls } from './ClockControls'
import { Experiment } from './Experiment'
import { NumberField } from './NumberField'
import { Waveform } from './Waveform'

const MAX_EDGES = 14
const delayLimits = { min: 0, max: 100, decimals: 1 }
const ns = (n: number) => `${n.toLocaleString('en-US', { maximumFractionDigits: 1 })} ns`
const token = (t: Token) => (t === null ? '–' : `T${t}`)

export function PipelineDemo() {
  const [columns, setColumns] = useState([pipelineStart])
  const now = columns[columns.length - 1]!
  const signals = ([0, 1, 2] as const).flatMap((s) => [
    { name: `v${s + 1}`, values: columns.map((c) => (c.stages[s] === null ? 0 : 1)) },
    { name: `stage ${s + 1}`, values: columns.map((c) => token(c.stages[s])), type: 'bus' as const },
  ])

  return (
    <Experiment title="Clock-stepped pipeline">
      <div>
        <BitBox name="rst" value={now.rst} onChange={(rst) => setColumns(setInputs(columns, { rst }))} />
        <BitBox name="in_valid" value={now.inValid} onChange={(inValid) => setColumns(setInputs(columns, { inValid }))} />
      </div>
      <ClockControls
        edge={columns.length - 1}
        maxEdges={MAX_EDGES}
        onStep={() => setColumns(clockEdge(columns, pipelineNext))}
        onRestart={() => setColumns([pipelineStart])}
      />
      <p role="status">
        Input {now.inValid ? token(now.token) : 'bubble'} → stage 1: {token(now.stages[0])} → stage 2:{' '}
        {token(now.stages[1])} → stage 3: {token(now.stages[2])}
      </p>
      <Waveform
        title="Pipeline signals"
        signals={[
          { name: 'rst', values: columns.map((c) => c.rst) },
          { name: 'in_valid', values: columns.map((c) => c.inValid) },
          { name: 'input', values: columns.map((c) => token(c.inValid ? c.token : null)), type: 'bus' },
          ...signals,
        ]}
      />
    </Experiment>
  )
}

/** Compares one long path with three shorter ones, using invented delays. */
export function StageDelayDemo() {
  const [delays, setDelays] = useState(['4', '3', '3'])
  const [overhead, setOverhead] = useState('0.5')
  const parsed = [...delays, overhead].map((d) => parseNumber(d, delayLimits))
  const valid = parsed.every((d) => d !== undefined)
  const p = valid ? periods(parsed.slice(0, 3), parsed[3]!) : undefined

  return (
    <Experiment title="One long path or three short ones">
      <p>These delays are invented. They are not measurements, and the results are not clock speeds of any device.</p>
      <div className="fields">
        {delays.map((d, i) => (
          <NumberField
            key={i}
            label={`Stage ${i + 1} logic (ns)`}
            {...delayLimits}
            value={d}
            onChange={(v) => setDelays(delays.with(i, v))}
          />
        ))}
        <NumberField label="Register overhead (ns)" {...delayLimits} value={overhead} onChange={setOverhead} />
      </div>
      {p ? (
        <table>
          <caption>Results for these invented delays</caption>
          <thead>
            <tr>
              <th scope="col">Quantity</th>
              <th scope="col">Combinational</th>
              <th scope="col">Three stages</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Shortest clock period</th>
              <td>{ns(p.combinational)}</td>
              <td>{ns(p.pipelined)}</td>
            </tr>
            <tr>
              <th scope="row">Time between results</th>
              <td>{ns(p.combinational)}</td>
              <td>{ns(p.pipelined)}</td>
            </tr>
            <tr>
              <th scope="row">Time from input to its result</th>
              <td>{ns(p.combinational)}</td>
              <td>{ns(p.pipelinedInputToResult)}</td>
            </tr>
          </tbody>
        </table>
      ) : (
        <p>Correct the marked values to see results.</p>
      )}
    </Experiment>
  )
}
