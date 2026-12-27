# ADR 0001: Static site, hash routing and one test runner

**Status:** Accepted, 2026-12-27

## Decision

- React, TypeScript, Vite and MDX, as proposed in issue #2.
- **Hash routing** (`#/lesson/1.2`), written in a few lines instead of using a library. GitHub Pages cannot send
  unknown paths to `index.html`, so ordinary paths would fail on refresh. The part after `#` never reaches the server.
- **Relative asset URLs** (`base: './'`), so one build works under any repository path.
- **Playwright for all tests.** It runs plain TypeScript tests as well as browser tests. Separate unit-test packages
  that support the Node version in use had unpatched critical advisories.

## Consequences

- Links to a heading inside a lesson are not supported, because `#` is used for the page.
- Prop types in `.mdx` files are not checked by TypeScript. Browser tests open every available lesson and fail on any
  runtime error.
- ESLint 9 and Vite 6 are used because newer versions exclude Node 21. Upgrade them once Node 22 or later is standard.
