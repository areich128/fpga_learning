import { useState } from 'react'
import { clockEdge, registerNext, registerStart, setInputs, type RegisterColumn } from '../models/clock'
import { BitBox } from './BitBox'
import { ClockControls } from './ClockControls'
import { Experiment } from './Experiment'
import { Waveform } from './Waveform'

const MAX_EDGES = 10

/** Conceptual model of a 4-bit register with clock enable and synchronous reset. */
export function RegisterDemo() {
  const [columns, setColumns] = useState([registerStart])
  const now = columns[columns.length - 1]!
  const change = (inputs: Partial<RegisterColumn>) => setColumns(setInputs(columns, inputs))
  return (
    <Experiment title="Register with clock enable">
      <p>Set the inputs, then step. Changing an input does nothing to q until the next edge.</p>
      <div>
        <BitBox name="rst" value={now.rst} onChange={(rst) => change({ rst })} />
        <BitBox name="en" value={now.en} onChange={(en) => change({ en })} />
        <label className="inline-option">
          d ={' '}
          <select value={now.d} onChange={(e) => change({ d: Number(e.target.value) })}>
            {Array.from({ length: 16 }, (_, v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <ClockControls
        edge={columns.length - 1}
        maxEdges={MAX_EDGES}
        onStep={() => setColumns(clockEdge(columns, registerNext))}
        onRestart={() => setColumns([registerStart])}
      />
      <Waveform
        title="Register signals"
        signals={[
          { name: 'rst', values: columns.map((c) => c.rst) },
          { name: 'en', values: columns.map((c) => c.en) },
          { name: 'd[3:0]', values: columns.map((c) => c.d), type: 'bus' },
          { name: 'q[3:0]', values: columns.map((c) => c.q), type: 'bus' },
        ]}
      />
    </Experiment>
  )
}
