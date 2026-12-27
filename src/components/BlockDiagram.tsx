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

interface Wire {
  from: string
  to: string
  label?: string
}

interface Props {
  title: string
  /** Describes the same structure in words. Shown under the diagram. */
  description: string
  blocks: Block[]
  /**
   * Wires leave the right side of `from`, run level, and turn just before entering the left side of `to`.
   * Feedback wires loop below every block. Place blocks so that level runs do not cross other blocks.
   */
  wires: Wire[]
}

export function BlockDiagram({ title, description, blocks, wires }: Props) {
  const arrow = useId()
  const find = (id: string) => {
    const block = blocks.find((b) => b.id === id)
    if (!block) throw new Error(`Diagram "${title}" has a wire to an unknown block "${id}".`)
    return block
  }
  const isForward = (w: Wire) => find(w.to).x > find(w.from).x + W
  const feedback = wires.filter((w) => !isForward(w))
  const lowest = Math.max(...blocks.map((b) => b.y)) + H
  const width = Math.max(...blocks.map((b) => b.x)) + W + 24
  const height = lowest + 40 + feedback.length * 8

  return (
    <figure>
      <div className="scroll" tabIndex={0} role="region" aria-label={`${title}, diagram`}>
        <svg className="diagram" role="img" aria-label={`${title}. ${description}`} width={width} height={height}>
          <defs>
            <marker id={arrow} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto">
              <path className="arrowhead" d="M0 0L8 4L0 8Z" />
            </marker>
          </defs>
          {wires.map((wire, i) => {
            const a = find(wire.from)
            const b = find(wire.to)
            const x1 = a.x + W
            const y1 = a.y + H / 2
            // Wires into one block arrive at separate points, so they do not look joined.
            const arriving = wires.filter((w) => w.to === wire.to)
            const slot = arriving.indexOf(wire)
            const y2 = b.y + (H * (slot + 1)) / (arriving.length + 1)
            const turn = b.x - 20 - slot * 10
            const loop = feedback.indexOf(wire)
            const below = lowest + 16 + loop * 8
            return (
              <g key={i}>
                <path
                  markerEnd={`url(#${arrow})`}
                  d={
                    loop < 0
                      ? `M${x1} ${y1}H${turn}V${y2}H${b.x}`
                      : `M${x1} ${y1}h${10 + loop * 6}V${below}H${turn}V${y2}H${b.x}`
                  }
                />
                {wire.label && (
                  <text x={(x1 + b.x) / 2} y={loop < 0 ? y2 - 6 : below + 16} textAnchor="middle">
                    {wire.label}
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
