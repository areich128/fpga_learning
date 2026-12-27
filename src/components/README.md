# Component guide

Lessons use these tags without importing them. [Lesson 0.2](../../content/0.2.mdx) is a working example of every one.
Logic lives in `src/models/` as plain functions with unit tests; components only draw it and handle input.

An `id` prop is a permanent saved-data key and must be unique within its lesson. Changing one loses learners' answers.
In MDX, leave a blank line inside a tag for its contents to be read as Markdown.

| Component | Props | Saved? |
|---|---|---|
| `Quiz` | `question`, `options: { text, correct?, feedback }[]`, `multiple?`; children show once correct | No |
| `PredictionWorksheet` | `id`, `prompts: { id, label, unit? }[]`; children are the comparison | Yes |
| `Hints` with `Hint` | Children, shown one at a time | No |
| `Solution` | Children, concealed at first | No |
| `CodeFile` | `name`; wraps one fenced block. Every fenced block has Copy; this adds Download | – |
| `Scratchpad` | `id`, `label`, `name` (download file), `starter?` | Yes |
| `LabSpec` | `interfaces`, `inputs`, `clockReset`, `widths`, `latency`, `verification`, `deliverables`; all required | – |
| `Checklist` | `id`, `title`, `items: { id, text }[]` | Yes |
| `CompetencyCheck` | `id`, `skills: { id, text }[]` | Yes |
| `Callout` | `kind?: 'note' \| 'mistake' \| 'assumption'`; children | – |
| `Waveform` | `title`, `signals: { name, values, type?: 'bit' \| 'bus' }[]` | – |
| `BlockDiagram` | `title`, `description`, `blocks: { id, label, x, y }[]`, `wires: { from, to, label? }[]` | – |
| `RegisterDemo`, `LutDemo`, `FabricDemo`, `ThroughputDemo`, `PipelineDemo`, `StageDelayDemo`, `DotProductDemo` | None | No |

`ClockControls` (`edge`, `maxEdges`, `onStep`, `onRestart`) is for building experiments in TSX. See `RegisterDemo.tsx`,
which pairs it with `clockEdge` and `setInputs` from `src/models/clock.ts`.

`Experiment` (`title`, children) frames an experiment and adds the notice that it is conceptual. `NumberField` reads a
number within limits, and reports text that is not one.

Each demonstration’s lesson text, with its objective, prediction and explanation, is in `content/experiments/`. Import
that file into a lesson and pass on the components: `<Lut components={props.components} />`.

## Writing rules

- Quiz feedback explains the chosen option. For a wrong option, never name the right one.
- **Waveform columns:** column *n* holds values after rising edge *n*, and column 0 is before the first edge. Edge *n*
  samples column *n* − 1. The component prints this rule and adds the `clk` row. Use `'x'` for unknown.
- A diagram's `description` must say in words what the picture shows.
- MDX removes indentation from code inside a tag. Put starter code in an `export const` and pass that instead.
- A mistake such as a quiz with no correct option throws an error, which the browser tests catch.
