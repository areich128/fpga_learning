import { useState } from 'react'
import { clockEdge, registerNext, registerStart, setInputs, type Bit } from '../models/clock'
import { ClockControls } from './ClockControls'
import { Waveform } from './Waveform'

const MAX_EDGES = 10

/** Conceptual model of a 4-bit register with clock enable and synchronous reset. */
export function RegisterDemo() {
  const [columns, setColumns] = useState([registerStart])
  const now = columns[columns.length - 1]!
  const bit = (name: 'rst' | 'en') => (
    <label className="inline-option">
      <input
        type="checkbox"
        checked={now[name] === 1}
        onChange={(e) => setColumns(setInputs(columns, { [name]: (e.target.checked ? 1 : 0) as Bit }))}
      />{' '}
      {name} = {now[name]}
    </label>
  )
  return (
    <section className="panel" aria-label="Register experiment">
      <p className="panel-title">Experiment: register with clock enable</p>
      <p className="meta">Conceptual model in JavaScript. No HDL is being simulated.</p>
      <p>Set the inputs, then step. Changing an input does nothing to q until the next edge.</p>
      <div>
        {bit('rst')}
        {bit('en')}
        <label className="inline-option">
          d ={' '}
          <select value={now.d} onChange={(e) => setColumns(setInputs(columns, { d: Number(e.target.value) }))}>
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
    </section>
  )
}
