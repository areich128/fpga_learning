import { checkSignals, runs, type Signal } from '../models/waveform'

const LABEL = 90
const COLUMN = 56
const ROW = 38
const TOP = 26
const HIGH = 6
const LOW = 28

interface Props {
  title: string
  signals: Signal[]
}

/** Signals over clock edges. A `clk` row is added automatically. */
export function Waveform({ title, signals }: Props) {
  checkSignals(signals)
  const columns = signals[0]!.values.map((_, n) => n)
  const width = LABEL + columns.length * COLUMN + 8
  const height = TOP + (signals.length + 1) * ROW
  const x = (n: number) => LABEL + n * COLUMN

  return (
    <figure className="waveform">
      <figcaption>
        <strong>{title}</strong>
        <br />
        Column <em>n</em> shows values just <strong>after</strong> rising edge <em>n</em>. Edge <em>n</em> samples the
        values just <strong>before</strong> it, in column <em>n</em> − 1. Column 0 is before the first edge.
      </figcaption>
      <div className="scroll" tabIndex={0} role="region" aria-label={`${title}, waveform`}>
        <svg role="img" aria-label={`${title}. The same values are in the table below.`} width={width} height={height}>
          {columns.map((n) => (
            <g key={n}>
              <text x={x(n) + COLUMN / 2} y={16} textAnchor="middle">
                {n}
              </text>
              {n > 0 && <line className="edge" x1={x(n)} x2={x(n)} y1={TOP} y2={height} />}
            </g>
          ))}
          <g transform={`translate(0 ${TOP})`}>
            <text x={0} y={22}>
              clk
            </text>
            <path
              d={`M${x(0)} ${LOW}H${x(1)}${columns
                .slice(1)
                .map((n) => `V${HIGH}H${x(n) + COLUMN / 2}V${LOW}H${x(n + 1)}`)
                .join('')}`}
            />
          </g>
          {signals.map((s, row) => (
            <g key={s.name} transform={`translate(0 ${TOP + (row + 1) * ROW})`}>
              <text x={0} y={22}>
                {s.name}
              </text>
              {runs(s.values).map((r, i, all) => {
                const from = x(r.start)
                const to = x(r.start + r.length)
                if (s.type === 'bus' || r.value === 'x') {
                  return (
                    <g key={r.start}>
                      <path
                        className={r.value === 'x' ? 'unknown' : undefined}
                        d={`M${from} 17L${from + 5} ${HIGH}H${to - 5}L${to} 17L${to - 5} ${LOW}H${from + 5}Z`}
                      />
                      <text x={(from + to) / 2} y={22} textAnchor="middle">
                        {r.value}
                      </text>
                    </g>
                  )
                }
                const y = r.value === 1 ? HIGH : LOW
                const joins = i > 0 && all[i - 1]!.value !== 'x'
                return <path key={r.start} d={`M${from} ${joins ? HIGH + LOW - y : y}V${y}H${to}`} />
              })}
            </g>
          ))}
        </svg>
      </div>
      <details>
        <summary>Show as a table</summary>
        <div className="scroll" tabIndex={0} role="region" aria-label={`${title}, table`}>
          <table>
            <thead>
              <tr>
                <th scope="col">After edge</th>
                {columns.map((n) => (
                  <th key={n} scope="col">
                    {n}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {signals.map((s) => (
                <tr key={s.name}>
                  <th scope="row">{s.name}</th>
                  {s.values.map((v, n) => (
                    <td key={n}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
