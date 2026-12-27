# Writing lessons

1. Add the lesson to `src/curriculum.ts` with an `id`, `title`, estimated `minutes` and `objectives`.
2. Create `content/<id>.mdx`, for example `content/1.1.mdx`. The site lists a lesson as available as soon as this
   file exists, so do not commit a placeholder.
3. Start headings at `##`. The page adds the title, duration, objectives and navigation.
4. Run `npm run build`, then `npm test`. The tests open every available lesson.

| To write | Use |
|---|---|
| Inline or display math | `$2^k$`, or `$$` on its own lines |
| Highlighted code | A fenced block marked `sv` |
| A link to another lesson | `[LUTs](#/lesson/1.2)` |
| A component | Its tag, with no import. Available components are listed in `src/components/LessonPage.tsx` |

IDs are permanent because saved progress uses them. Teaching rules are in [AGENTS.md](../AGENTS.md).
