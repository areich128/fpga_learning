import { useState } from 'react'
import type { Bit } from '../models/clock'
import { lutAddress, lutOutput, lutPresets, presetName } from '../models/lut'
import { BitBox } from './BitBox'
import { ClockControls } from './ClockControls'
import { Experiment } from './Experiment'

const MAX_EDGES = 50

export function LutDemo() {
  const [bits, setBits] = useState<Bit[]>(lutPresets.AND!)
  const [a, setA] = useState<Bit>(0)
  const [b, setB] = useState<Bit>(0)
  const [clocked, setClocked] = useState<{ edge: number; q: Bit | 'x' }>({ edge: 0, q: 'x' })
  const address = lutAddress([a, b])
  const output = lutOutput(bits, [a, b])
  const name = presetName(bits)

  return (
    <Experiment title="Programmable LUT">
      <p>
        <label>
          Function{' '}
          <select value={name ?? 'Custom'} onChange={(e) => setBits(lutPresets[e.target.value] ?? bits)}>
            {Object.keys(lutPresets).map((p) => (
              <option key={p}>{p}</option>
            ))}
            {!name && <option>Custom</option>}
          </select>
        </label>
      </p>
      <div role="group" aria-label="LUT inputs">
        <BitBox name="A" value={a} onChange={setA} />
        <BitBox name="B" value={b} onChange={setB} />
      </div>
      <table>
        <caption>Configuration bits: change these to reprogram the LUT</caption>
        <thead>
          <tr>
            <th scope="col">Address</th>
            <th scope="col">B</th>
            <th scope="col">A</th>
            <th scope="col">Stored bit</th>
            <th scope="col">Selected</th>
          </tr>
        </thead>
        <tbody>
          {bits.map((bit, i) => (
            <tr key={i} className={i === address ? 'selected' : undefined}>
              <th scope="row">{i}</th>
              <td>{i >> 1}</td>
              <td>{i & 1}</td>
              <td>
                <BitBox name={`bit ${i}`} value={bit} onChange={(v) => setBits(bits.with(i, v))} />
              </td>
              <td>{i === address && '◀ selected'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Combinational output <strong>O = {output}</strong>, from address {address}. Registered output{' '}
        <strong>Q = {clocked.q}</strong>, which copies O only at a clock edge.
      </p>
      <ClockControls
        edge={clocked.edge}
        maxEdges={MAX_EDGES}
        onStep={() => setClocked({ edge: clocked.edge + 1, q: output })}
        onRestart={() => setClocked({ edge: 0, q: 'x' })}
      />
      <p className="meta">
        Bits 3 down to 0 are {[...bits].reverse().join('')}, or {`4'h${lutHex(bits)}`}.
      </p>
    </Experiment>
  )
}

const lutHex = (bits: Bit[]) => lutAddress(bits).toString(16).toUpperCase()
