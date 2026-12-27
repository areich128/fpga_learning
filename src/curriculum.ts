export interface Lesson {
  /** Permanent: saved progress is keyed by this. */
  id: string
  title: string
  minutes?: number
  objectives?: string[]
}

export interface Module {
  number: number
  title: string
  lessons: Lesson[]
}

/** A lesson is available when `content/<id>.mdx` exists; everything else is shown as planned. */
export const modules: Module[] = [
  {
    number: 0,
    title: 'Start here',
    lessons: [
      {
        id: '0.1',
        title: 'How this course works',
        minutes: 10,
        objectives: [
          'Describe the six-step learning cycle used in every module',
          'Tell apart conceptual, simulated, synthesized, implemented and physically tested results',
          'Back up and restore your saved progress',
        ],
      },
      {
        id: '0.2',
        title: 'Using the interactive tools',
        minutes: 15,
        objectives: [
          'Step a clocked model and read its waveform using the course’s edge numbering',
          'Predict the output of a register with a clock enable and synchronous reset',
          'Use worksheets, hints, quizzes and checklists, and know which of them are saved',
        ],
      },
      {
        id: '0.3',
        title: 'Architecture experiments',
        minutes: 75,
        objectives: [
          'Configure a lookup table and connect several through limited routing',
          'Work out whether lanes or bandwidth limit a parallel design',
          'Tell latency, initiation interval and clock period apart',
          'Compare three architectures that compute the same dot product',
        ],
      },
    ],
  },
  {
    number: 1,
    title: 'FPGA architecture and hardware intuition',
    lessons: [
      { id: '1.1', title: 'What an FPGA is' },
      { id: '1.2', title: 'LUTs and registers' },
      { id: '1.3', title: 'Fabric and routing' },
      { id: '1.4', title: 'Dedicated resources' },
      { id: '1.5', title: 'Clocks and I/O' },
      { id: '1.6', title: 'Hardware architecture' },
      { id: '1.7', title: 'From RTL to device' },
    ],
  },
  { number: 2, title: 'SystemVerilog', lessons: [] },
  { number: 3, title: 'Toolchain', lessons: [] },
  { number: 4, title: 'Verification', lessons: [] },
  { number: 5, title: 'Static timing', lessons: [] },
  { number: 6, title: 'CDC and resets', lessons: [] },
  { number: 7, title: 'Memory and FIFOs', lessons: [] },
  { number: 8, title: 'External interfaces', lessons: [] },
  { number: 9, title: 'Streaming and AXI', lessons: [] },
  { number: 10, title: 'Fixed-point DSP', lessons: [] },
  { number: 11, title: 'Optimization and debugging', lessons: [] },
  { number: 12, title: 'Capstone', lessons: [] },
]

export const allLessons: Lesson[] = modules.flatMap((m) => m.lessons)

export function neighbors(lessons: Lesson[], id: string): { previous?: Lesson; next?: Lesson } {
  const i = lessons.findIndex((l) => l.id === id)
  return i < 0 ? {} : { previous: lessons[i - 1], next: lessons[i + 1] }
}
