export interface Choice {
  correct?: boolean
}

export interface Grade {
  correct: boolean
  /** Every chosen option is right, but at least one right option was not chosen. */
  incomplete: boolean
}

/** Catches authoring mistakes. */
export function checkQuiz(choices: Choice[], multiple: boolean) {
  const right = choices.filter((c) => c.correct).length
  if (right === 0) throw new Error('A quiz needs a correct option.')
  if (!multiple && right > 1) throw new Error('A single-choice quiz needs exactly one correct option.')
}

export function grade(choices: Choice[], chosen: number[]): Grade {
  const anyWrong = chosen.some((i) => !choices[i]?.correct)
  const allFound = choices.every((c, i) => !c.correct || chosen.includes(i))
  return { correct: !anyWrong && allFound, incomplete: !anyWrong && !allFound }
}
