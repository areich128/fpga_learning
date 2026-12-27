// Compiles and runs the testbenches with Icarus Verilog. Usage: node run.mjs [test...] [options]
import { spawnSync } from 'node:child_process'
import console from 'node:console'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// Each test and the designs it needs. The first three run by default.
const cores = { comb: ['dot_comb'], pipe: ['dot_pipe'], serial: ['dot_serial'] }
const tests = { ...cores, compare: ['dot_comb', 'dot_pipe', 'dot_serial'], trace: ['dot_pipe', 'dot_serial'] }

const args = process.argv.slice(2)
const options = args.filter((a) => a.startsWith('--'))
const names = args.filter((a) => !a.startsWith('--'))
const seed = options.find((o) => /^--seed=\d+$/.test(o))
const known = options.every((o) => o === '--solution' || o === '--wave' || o === seed)
if (!known || names.some((n) => !(n in tests))) {
  console.error(`Usage: node run.mjs [${Object.keys(tests).join('|')}]... [--solution] [--wave] [--seed=N]`)
  process.exit(2)
}

const lab = dirname(fileURLToPath(import.meta.url))
const rtl = options.includes('--solution') ? join(lab, '../../solutions/lab01-dot-product/rtl') : join(lab, 'rtl')
const build = join(lab, 'build')
mkdirSync(build, { recursive: true })

/** Runs a tool from the lab directory and shows the command, so it can be repeated by hand. */
function run(tool, toolArgs, quiet = false) {
  if (!quiet) console.log(`> ${tool} ${toolArgs.join(' ')}`)
  const result = spawnSync(tool, toolArgs, { cwd: lab, encoding: 'utf8' })
  if (result.error) {
    console.error(`Could not start ${tool}. Install Icarus Verilog and check that it is on your PATH.`)
    process.exit(2)
  }
  if (!quiet) process.stdout.write(result.stdout + result.stderr)
  return result
}

const path = (...parts) => relative(lab, join(...parts)).replaceAll('\\', '/')
console.log(run('iverilog', ['-V'], true).stdout.split('\n')[0])

const failed = []
for (const name of names.length > 0 ? names : Object.keys(cores)) {
  const top = `tb_${name}`
  const out = path(build, `${top}.vvp`)
  const sources = [`tb/${top}.sv`, ...tests[name].map((m) => path(rtl, `${m}.sv`))]
  if (name === 'compare') sources.push('rtl/compare_top.sv')
  const wave = options.includes('--wave')
  if (wave) {
    writeFileSync(
      join(build, 'wave.sv'),
      `module wave; initial begin $dumpfile("build/${top}.vcd"); $dumpvars(0, ${top}); end endmodule\n`,
    )
    sources.push('build/wave.sv')
  }
  const compiled = run('iverilog', ['-g2012', '-Wall', '-Wno-timescale', '-I', 'tb', '-s', top, ...(wave ? ['-s', 'wave'] : []), '-o', out, ...sources])
  const simulated = compiled.status === 0 && run('vvp', ['-n', out, ...(seed ? [`+${seed.slice(2)}`] : [])])
  if (!simulated || simulated.status !== 0 || !simulated.stdout.includes('PASS')) failed.push(name)
  if (wave) console.log(`Waveform: ${path(build, `${top}.vcd`)}`)
}
if (failed.length > 0) {
  console.log(`\nNot passing: ${failed.join(', ')}`)
  process.exit(1)
}
