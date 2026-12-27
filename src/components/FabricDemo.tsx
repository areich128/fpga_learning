import { useState } from 'react'
import type { Bit } from '../models/clock'
import {
  evaluate,
  inputs,
  luts,
  problems,
  sinks,
  sources,
  switchExists,
  usedLuts,
  type Connection,
  type Lut,
} from '../models/fabric'
import { lutPresets } from '../models/lut'
import { BitBox } from './BitBox'
import { BlockDiagram } from './BlockDiagram'
import { Experiment } from './Experiment'

// Placed so that no route is drawn across a block it does not connect to.
const blocks = [
  { id: 'A', label: 'input A', x: 10, y: 10 },
  { id: 'B', label: 'input B', x: 10, y: 130 },
  { id: 'C', label: 'input C', x: 10, y: 240 },
  { id: 'L1', label: 'LUT L1', x: 200, y: 70 },
  { id: 'L2', label: 'LUT L2', x: 200, y: 170 },
  { id: 'L3', label: 'LUT L3', x: 380, y: 120 },
  { id: 'Y', label: 'output Y', x: 540, y: 120 },
]

const switchCount = sinks.flatMap((to) => sources.filter((from) => switchExists({ from, to }))).length

export function FabricDemo() {
  const [connections, setConnections] = useState<Connection[]>([])
  const [functions, setFunctions] = useState<Record<Lut, string>>({ L1: 'XOR', L2: 'AND', L3: 'XOR' })
  const [values, setValues] = useState<Record<string, Bit>>({ A: 0, B: 0, C: 0 })

  const isOn = (c: Connection) => connections.some((o) => o.from === c.from && o.to === c.to)
  const toggle = (c: Connection) =>
    setConnections(isOn(c) ? connections.filter((o) => o.from !== c.from || o.to !== c.to) : [...connections, c])

  const config = { L1: lutPresets[functions.L1]!, L2: lutPresets[functions.L2]!, L3: lutPresets[functions.L3]! }
  const found = problems(connections)
  const used = usedLuts(connections)

  return (
    <Experiment title="Small routing fabric">
      <div role="group" aria-label="Fabric inputs">
        {inputs.map((i) => (
          <BitBox key={i} name={i} value={values[i]!} onChange={(v) => setValues({ ...values, [i]: v })} />
        ))}
      </div>
      <div>
        {luts.map((l) => (
          <label key={l} className="inline-option">
            {l}{' '}
            <select value={functions[l]} onChange={(e) => setFunctions({ ...functions, [l]: e.target.value })}>
              {Object.keys(lutPresets).map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="scroll" tabIndex={0} role="region" aria-label="Routing switches">
        <table className="switches">
          <caption>Routing switches. A dash means no switch exists there.</caption>
          <thead>
            <tr>
              <th scope="col">From \ to</th>
              {sinks.map((to) => (
                <th key={to} scope="col">
                  {to}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sources.map((from) => (
              <tr key={from}>
                <th scope="row">{from}</th>
                {sinks.map((to) => (
                  <td key={to}>
                    {switchExists({ from, to }) ? (
                      <input
                        type="checkbox"
                        aria-label={`${from} to ${to}`}
                        checked={isOn({ from, to })}
                        onChange={() => toggle({ from, to })}
                      />
                    ) : (
                      '–'
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div role="status">
        <p>
          <strong>Y = {evaluate(connections, config, values)}</strong>. Using {used.length} of {luts.length} LUTs and{' '}
          {connections.length} of {switchCount} switches.
        </p>
        {found.length === 0 ? (
          <p className="good">✓ No problems found.</p>
        ) : (
          <ul className="warn">
            {found.map((p) => (
              <li key={p}>✗ {p}</li>
            ))}
          </ul>
        )}
      </div>
      <button type="button" onClick={() => setConnections([])}>
        Clear all routes
      </button>
      <BlockDiagram
        title="Routes in use"
        description={
          connections.length === 0
            ? 'Nothing is connected yet.'
            : `${connections.map((c) => `${c.from} drives ${c.to}`).join('; ')}.`
        }
        blocks={blocks}
        wires={connections.map((c) => ({ from: c.from, to: c.to.split('.')[0]! }))}
      />
    </Experiment>
  )
}
