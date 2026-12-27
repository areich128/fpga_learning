import { useState } from 'react'
import { clockEdge, setInputs } from '../models/clock'
import { dotCombinational, dotNext, dotStart, vectors, type DotColumn } from '../models/dotProduct'
import { BitBox } from './BitBox'
import { ClockControls } from './ClockControls'
import { Experiment } from './Experiment'
import { Waveform } from './Waveform'

const MAX_EDGES = 16
const list = (v: (number | string)[]) => `[${v.join(', ')}]`

function pipeAction({ rst, inValid }: DotColumn) {
  if (rst) return 'clear its valid bits'
  return inValid ? 'accept this vector' : 'take in a bubble'
}

function serialAction({ rst, inValid, serial }: DotColumn) {
  if (rst) return 'stop and become ready'
  if (serial.busy) {
    const product = `add product ${serial.index} (${serial.held!.a[serial.index]} × ${serial.held!.b[serial.index]})`
    return inValid ? `${product}; the vector offered is not accepted` : product
  }
  return inValid ? 'accept this vector and clear the accumulator' : 'wait'
}

export function DotProductDemo() {
  const [columns, setColumns] = useState([dotStart])
  const edge = columns.length - 1
  const now = columns[edge]!
  const { pipe, serial } = now
  const comb = dotCombinational(now.vector)
  const change = (inputs: Partial<DotColumn>) => setColumns(setInputs(columns, inputs))

  // A result after edge n belongs to the vector accepted 2 edges earlier in B, and 4 edges earlier in C.
  const results = (of: (c: DotColumn) => { outValid: number; y: number | 'x' }, latency: number) =>
    columns.flatMap((c, n) => (of(c).outValid ? [`${of(c).y} (accepted at edge ${n - latency}, valid after ${n})`] : []))

  return (
    <Experiment title="Three dot-product architectures">
      <p>
        <label>
          Vector{' '}
          <select
            value={vectors.indexOf(now.vector)}
            onChange={(e) => change({ vector: vectors[Number(e.target.value)]! })}
          >
            {vectors.map((v, i) => (
              <option key={i} value={i}>
                {list(v.a)} · {list(v.b)}
              </option>
            ))}
          </select>
        </label>
      </p>
      <div>
        <BitBox name="rst" value={now.rst} onChange={(rst) => change({ rst })} />
        <BitBox name="in_valid" value={now.inValid} onChange={(inValid) => change({ inValid })} />
      </div>
      <ClockControls
        edge={edge}
        maxEdges={MAX_EDGES}
        onStep={() => setColumns(clockEdge(columns, dotNext))}
        onRestart={() => setColumns([dotStart])}
      />
      <p>
        At edge {edge + 1}, B will {pipeAction(now)}. C will {serialAction(now)}.
      </p>

      <div className="scroll" tabIndex={0} role="region" aria-label="Values inside each architecture">
        <table>
          <caption>Values {edge === 0 ? 'before the first edge' : `after edge ${edge}`} (x = nothing stored yet)</caption>
          <thead>
            <tr>
              <th scope="col">Value</th>
              <th scope="col">A: combinational</th>
              <th scope="col">B: pipelined</th>
              <th scope="col">C: resource-shared</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Products</th>
              <td>{list(comb.p)}</td>
              <td>
                {list(pipe.p)}, valid = {pipe.v1}
              </td>
              <td>{serial.busy ? `working on product ${serial.index}` : 'idle'}</td>
            </tr>
            <tr>
              <th scope="row">Pair sums</th>
              <td>
                {comb.s01}, {comb.s23}
              </td>
              <td>
                {pipe.s01}, {pipe.s23}, valid = {pipe.v2}
              </td>
              <td>none</td>
            </tr>
            <tr>
              <th scope="row">Output y</th>
              <td>{comb.y}, follows the inputs</td>
              <td>
                {pipe.y}, {pipe.outValid ? 'valid ✓' : 'not valid'}
              </td>
              <td>
                {serial.y}, {serial.outValid ? 'valid ✓' : 'not valid'}
              </td>
            </tr>
            <tr>
              <th scope="row">Results so far</th>
              <td>–</td>
              <td>{results((c) => c.pipe, 2).join('; ') || 'none'}</td>
              <td>{results((c) => c.serial, 4).join('; ') || 'none'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Waveform
        title="B and C with the same inputs"
        signals={[
          { name: 'rst', values: columns.map((c) => c.rst) },
          { name: 'in_valid', values: columns.map((c) => c.inValid) },
          { name: 'a·b', values: columns.map((c) => dotCombinational(c.vector).y), type: 'bus' },
          { name: 'B valid', values: columns.map((c) => c.pipe.outValid) },
          { name: 'B y', values: columns.map((c) => c.pipe.y), type: 'bus' },
          { name: 'C ready', values: columns.map((c) => (c.serial.busy ? 0 : 1)) },
          { name: 'C valid', values: columns.map((c) => c.serial.outValid) },
          { name: 'C y', values: columns.map((c) => c.serial.y), type: 'bus' },
        ]}
      />
    </Experiment>
  )
}
