import type { MDXComponents } from 'mdx/types'
import { createElement } from 'react'
import { allLessons, neighbors } from '../curriculum'
import { availableLessons, lessonContent } from '../lessons'
import { withCompleted } from '../progress'
import { updateProgress, useProgress } from '../progressStore'
import { lessonHref } from '../router'
import { LessonId } from '../useEntry'
import { BlockDiagram } from './BlockDiagram'
import { Callout } from './Callout'
import { Checklist } from './Checklist'
import { CodeBlock, CodeFile } from './CodeBlock'
import { CompetencyCheck } from './CompetencyCheck'
import { Hint, Hints, Solution } from './Reveal'
import { DotProductDemo } from './DotProductDemo'
import { FabricDemo } from './FabricDemo'
import { LabSpec } from './LabSpec'
import { LutDemo } from './LutDemo'
import { PipelineDemo, StageDelayDemo } from './PipelineDemo'
import { PredictionWorksheet } from './PredictionWorksheet'
import { Quiz } from './Quiz'
import { RegisterDemo } from './RegisterDemo'
import { Scratchpad } from './Scratchpad'
import { ThroughputDemo } from './ThroughputDemo'
import { Waveform } from './Waveform'

/** Everything lessons can use without importing it. */
const mdxComponents: MDXComponents = {
  BlockDiagram,
  Callout,
  Checklist,
  CodeFile,
  CompetencyCheck,
  DotProductDemo,
  FabricDemo,
  Hint,
  Hints,
  LabSpec,
  LutDemo,
  PipelineDemo,
  PredictionWorksheet,
  Quiz,
  RegisterDemo,
  Scratchpad,
  Solution,
  StageDelayDemo,
  ThroughputDemo,
  Waveform,
  pre: CodeBlock,
  // Wide content scrolls inside its own box, which must be reachable by keyboard.
  table: (props) => (
    <div className="scroll" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  ),
}

export function LessonPage({ id }: { id: string }) {
  const { progress } = useProgress()
  const lesson = allLessons.find((l) => l.id === id)
  const content = lessonContent.get(id)

  if (!lesson || !content) {
    return (
      <>
        <h1>{lesson ? `${lesson.id} ${lesson.title}` : 'Lesson not found'}</h1>
        <p>{lesson ? 'This lesson is planned but has not been written yet.' : 'There is no lesson with this number.'}</p>
        <p>
          <a href="#/">See what is available</a>
        </p>
      </>
    )
  }

  const complete = progress.completed.includes(id)
  const { previous, next } = neighbors(availableLessons, id)
  return (
    <article>
      <h1>
        {lesson.id} {lesson.title}
      </h1>
      {lesson.minutes && <p className="meta">About {lesson.minutes} minutes (estimate)</p>}
      {lesson.objectives && (
        <section className="objectives" aria-labelledby="objectives">
          <h2 id="objectives">After this lesson you can</h2>
          <ul>
            {lesson.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      )}
      <LessonId.Provider value={id}>{createElement(content, { components: mdxComponents })}</LessonId.Provider>
      <label className="complete">
        <input
          type="checkbox"
          checked={complete}
          onChange={(e) => updateProgress((p) => withCompleted(p, id, e.target.checked))}
        />{' '}
        I have completed this lesson
      </label>
      <nav aria-label="Previous and next lesson" className="pager">
        {previous && (
          <a href={lessonHref(previous.id)}>
            ← Previous: {previous.id} {previous.title}
          </a>
        )}
        {next && (
          <a className="next" href={lessonHref(next.id)}>
            Next: {next.id} {next.title} →
          </a>
        )}
      </nav>
    </article>
  )
}
