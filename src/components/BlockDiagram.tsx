import { useId } from 'react'

const W = 110
const H = 48

export interface Block {
  id: string
  label: string
  /** Top-left corner. Blocks are 110 wide and 48 high. */
  x: number
  y: number
}

interface Props {
  title: string
  /** Describes the same structure in words. Shown under the diagram. */
  description: string
  blocks: Block[]
  /** Wires leave the right side of `from` and enter the left side of `to`. Feedback wires loop below. */
  wires: { from: string; to: string; label?: string }[]
}

export function BlockDiagram({ title, description, blocks, wires }: Props) {
  const arrow = useId()
  const find = (id: string) => {
    const block = blocks.find((b) => b.id === id)
    if (!block) throw new Error(`Diagram "${title}" has a wire to an unknown block "${id}".`)
    return block
  }
  const width = Math.max(...blocks.map((b) => b.x)) + W + 24
  const height = Math.max(...blocks.map((b) => b.y)) + H + 40

  return (
    <figure>
      <div className="scroll" tabIndex={0} role="region" aria-label={`${title}, diagram`}>
        <svg className="diagram" role="img" aria-label={`${title}. ${description}`} width={width} height={height}>
          <defs>
            <marker id={arrow} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto">
              <path className="arrowhead" d="M0 0L8 4L0 8Z" />
            </marker>
          </defs>
          {wires.map(({ from, to, label }) => {
            const a = find(from)
            const b = find(to)
            const x1 = a.x + W
            const y1 = a.y + H / 2
            const forward = b.x > x1
            // Feedback enters lower down, so it is not mistaken for a forward input.
            const y2 = b.y + (forward ? H / 2 : H - 8)
            const middle = (x1 + b.x) / 2
            const below = Math.max(a.y, b.y) + H + 16
            return (
              <g key={`${from}-${to}`}>
                <path
                  markerEnd={`url(#${arrow})`}
                  d={
                    forward
                      ? `M${x1} ${y1}H${middle}V${y2}H${b.x}`
                      : `M${x1} ${y1}h12V${below}H${b.x - 16}V${y2}H${b.x}`
                  }
                />
                {label && (
                  <text x={middle} y={forward ? y2 - 6 : below + 16} textAnchor="middle">
                    {label}
                  </text>
                )}
              </g>
            )
          })}
          {blocks.map((b) => (
            <g key={b.id}>
              <rect x={b.x} y={b.y} width={W} height={H} rx={3} />
              <text x={b.x + W / 2} y={b.y + H / 2 + 5} textAnchor="middle">
                {b.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption>
        <strong>{title}.</strong> {description}
      </figcaption>
    </figure>
  )
}
