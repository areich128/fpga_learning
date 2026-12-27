interface Props {
  /** Rising edges so far. */
  edge: number
  maxEdges: number
  onStep: () => void
  /** Returns the model to its state before the first edge. This is not the circuit's reset signal. */
  onRestart: () => void
}

export function ClockControls({ edge, maxEdges, onStep, onRestart }: Props) {
  return (
    <div className="buttons">
      <button type="button" disabled={edge >= maxEdges} onClick={onStep}>
        Step one rising edge
      </button>
      <button type="button" onClick={onRestart}>
        Restart model
      </button>
      <span role="status">
        {edge === 0 ? 'Before the first edge' : `After edge ${edge}`}
        {edge >= maxEdges && '. Restart to continue.'}
      </span>
    </div>
  )
}
