# FPGA Engineering Academy

A self-paced, interactive FPGA engineering course for engineers who know basic digital logic. See
[COURSE_SPEC.md](COURSE_SPEC.md) for the curriculum.

**Status:** the website framework and learning components are in place, with two introductory lessons,
five architecture experiments and Lab 01. Module 1 lessons are planned, not written.

## Run it on Windows

You need [Git](https://git-scm.com/) and [Node.js](https://nodejs.org/) 20.19 or later. An LTS release is recommended.
In PowerShell:

```powershell
git clone https://github.com/areich128/fpga_learning.git
cd fpga_learning
npm ci
npm run dev
```

Open the address it prints. If PowerShell blocks `npm`, use `npm.cmd` instead. The same commands work on macOS and Linux.
On Node 21, `npm ci` prints `EBADENGINE` warnings; they do not stop the install.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Local site that updates as you edit |
| `npm run typecheck` | Check types |
| `npm run lint` | Check code style |
| `npm run build` | Production build in `dist/` |
| `npm test` | All tests, against the last build. Run `npm run build` first. Needs Google Chrome |
| `npm run test:unit` | Logic tests only |
| `npm run preview` | Serve the build under `/fpga_learning/`, as GitHub Pages would |

## Labs

Labs run on your own computer and do not need the website. Lab 01 needs Node.js and Icarus Verilog; see its
[instructions](labs/lab01-dot-product/README.md).

## Deploy

Deployment is manual. In the repository settings, set **Pages → Source** to **GitHub Actions**, then run the
**Deploy** workflow from the Actions tab.

## Contribute

Read [AGENTS.md](AGENTS.md), then [content/README.md](content/README.md) to write a lesson and the
[component guide](src/components/README.md) for interactive tools. Report problems and
feedback in [GitHub issues](https://github.com/areich128/fpga_learning/issues).
