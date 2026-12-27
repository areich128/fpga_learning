import { availableLessons } from '../lessons'
import { lessonHref } from '../router'

export function HomePage() {
  return (
    <>
      <h1>FPGA Engineering Academy</h1>
      <p>
        A self-paced course for engineers who already know basic digital logic and want to design real FPGA hardware:
        predict what it will do, experiment, build it, verify it and debug it.
      </p>
      <h2>Available now</h2>
      <ul>
        {availableLessons.map((l) => (
          <li key={l.id}>
            <a href={lessonHref(l.id)}>
              {l.id} {l.title}
            </a>
          </li>
        ))}
      </ul>
      <p>Module 1 is being written. Anything marked “Planned” in the contents does not exist yet.</p>
    </>
  )
}
