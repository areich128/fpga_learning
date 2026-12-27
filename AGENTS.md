# Contributor and agent guide

Rules for anyone, human or AI, changing this repository. What the course teaches is defined in
[COURSE_SPEC.md](COURSE_SPEC.md); references are in [SOURCES.md](SOURCES.md).

## Principles

1. Priorities, in order: technical correctness, educational intuition, maintainability, visual polish.
2. Prefer the simplest implementation that meets the issue. Do not add features for later modules.
3. Never invent results. Use the evidence levels in COURSE_SPEC.md, and write "not run" when something was not run.
4. Placeholders do not count as finished lessons. Mark unfinished content as planned.

## Repository layout

| Path | Contents |
|---|---|
| `content/` | Lesson text (MDX) |
| `src/` | Website application and reusable components |
| `labs/` | Lab instructions, starter RTL and testbenches |
| `solutions/` | Reference solutions, kept apart from `labs/` |
| `tests/` | Website tests |
| `docs/adr/` | Architecture decision records |

Directories are created by the issue that first needs them.

## Conventions

- Lesson IDs (`1.2`) and saved-data keys are permanent. Renaming one loses learners' progress.
- Use SystemVerilog for RTL. Use `logic`, `always_ff` with nonblocking assignments, and `always_comb` with blocking assignments.
- State explicit widths and signedness. Name active-low signals with an `_n` suffix.
- Number clock edges, and say whether a value is before or after the edge.
- Say Gbit/s or GB/s, never an ambiguous "G". Use decimal prefixes unless binary ones are written (GiB).
- Never commit secrets, credentials, licensed tool files or machine-specific paths.

## Writing lessons

- Follow the learning cycle. Ask for a prediction before showing a result.
- Move from a concrete example to the general idea. Keep prose short.
- State assumptions, limitations and sources for each model. Label vendor-specific behavior and name the family.
- Cite source IDs from SOURCES.md. Open a source and read the section before relying on it. Summarize; do not copy long passages.
- Conceal hints and solutions at first. Explain why a wrong answer is wrong without giving the right one.
- Complete all seven items under "Requirements for labs" in COURSE_SPEC.md.

## Accessibility

Target WCAG 2.2 level AA [WCAG].

- Everything works with a keyboard, with visible focus.
- Status is never shown by color alone.
- Diagrams and waveforms have a text equivalent.
- Text and controls are readable in light and dark themes and at phone width.

## Testing

- Keep model logic in plain functions, apart from rendering, and unit test it, including reset and boundaries.
- Test behavior in the running site as well as in unit tests.
- Test RTL with a self-checking testbench on a real HDL simulator. Record the tool and version.
- Report the exact commands run, their outcomes and anything skipped.

## Review process

1. Work on a branch, one issue per pull request. Keep it small.
2. In the pull request, give: summary, issue reference, changed files, status of each acceptance criterion,
   test commands and results, known limitations, and decisions needing a human.
3. Reviewers check hardware correctness, teaching, sources, code and actual behavior.
4. Resolve every review comment. A human approves and merges. Agents never merge or deploy.

## Change control

- Changes to outcomes, module order, evidence levels or lab requirements need an issue and human approval, and
  update COURSE_SPEC.md in the same pull request.
- Record significant technical choices as a short decision record in `docs/adr/`.
- When adding or updating a source, record its title, version or date, URL, sections and the date checked.
- Revise duration estimates only from recorded learner time.
