# Lab 01: three ways to build a dot product

Build `y = a[0]·b[0] + a[1]·b[1] + a[2]·b[2] + a[3]·b[3]` three times. The arithmetic never changes. What changes is how
much hardware you spend, and when each piece of it works.

| | Architecture | Idea |
|---|---|---|
| A | `dot_comb` | Four multipliers and an adder tree, no registers |
| B | `dot_pipe` | The same hardware, with a register after each level |
| C | `dot_serial` | One multiplier and one accumulator, used four times |

**Before you write any code, fill in the prediction column of [WORKSHEET.md](WORKSHEET.md).**

## Setup

You need [Node.js](https://nodejs.org/) and [Icarus Verilog](https://steveicarus.github.io/iverilog/) 12 or later. On
Windows, use the newest installer from [bleyer.org/icarus](https://bleyer.org/icarus/) and let it add Icarus to your PATH,
then open a new terminal. On Ubuntu, run `sudo apt install iverilog`. No board and no FPGA vendor tool are required.

From this directory:

| Command | Purpose |
|---|---|
| `node run.mjs` | Test your three designs |
| `node run.mjs pipe` | Test one: `comb`, `pipe` or `serial` |
| `node run.mjs compare` | Check that all three agree, inside the comparison wrapper |
| `node run.mjs pipe --wave` | Also write `build/tb_pipe.vcd` for a waveform viewer such as GTKWave |
| `node run.mjs pipe --seed=7` | Use different random vectors |

The script prints the `iverilog` and `vvp` commands it runs, so you can also type them yourself.

## Requirements

- **Interfaces.** The ports are fixed in `rtl/`. `a` and `b` are packed arrays of four bytes; element 0 is the least
  significant. A vector is accepted at a rising edge where `in_valid` is 1, `rst` is 0 and, for C, `in_ready` is 1.
- **Input assumptions.** Inputs change between rising edges. Once a vector is accepted, its inputs may change at once.
- **Clock and reset.** Everything happens at the rising edge of `clk`. `rst` is synchronous and active high. An edge that
  samples `rst = 1` accepts nothing and discards all work in progress, so afterwards `out_valid` is 0 and, for C,
  `in_ready` is 1. The data registers need no reset. A has neither clock nor reset.
- **Numerical widths.** Operands are unsigned 8-bit and `y` is unsigned 18-bit. No overflow is possible if every
  intermediate value is wide enough. Working out those widths is part of the lab.
- **Latency and initiation interval.** See below.
- **Verification.** Directed vectors, then thousands of random ones from a printed seed, compared with 32-bit reference
  arithmetic. The tests cover back-to-back vectors, bubbles, resets during work, and inputs that change while C is busy.
  To pass, every check must succeed.
- **Deliverables.** The three designs in `rtl/`, passing tests, and a completed worksheet.

### Cycle convention

As in the course's waveforms, **column *n* shows values just after rising edge *n***, and edge *n* samples column *n* − 1.

**B**, sampling a vector at edge *n*:

| After edge | n | n+1 | n+2 |
|---|---|---|---|
| Newly registered | four products | two pair sums | `y`, with `out_valid = 1` |

A new vector may be sampled at every edge, so the initiation interval is 1. There is no output backpressure.

**C**, accepting a vector at edge *n*:

| After edge | n | n+1 | n+2 | n+3 | n+4 |
|---|---|---|---|---|---|
| Accumulator holds | 0 | product 0 | + product 1 | + product 2 | + product 3 |
| `in_ready` | 0 | 0 | 0 | 0 | 1 |
| `out_valid` | 0 | 0 | 0 | 0 | 1 |

The first multiply-accumulate happens at the edge *after* acceptance. The next acceptance can be at edge *n*+5, so the
initiation interval is **5, not 4**. `out_valid` is high for one cycle, and the receiver must take `y` then. While C is
busy, `y` shows partial sums, which mean nothing to the receiver.

This is a recorded simulation of the reference designs. The inputs shown in a column are sampled by the next edge.

| After edge | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| `in_valid` | 1 | 1 | 0 | 1 | 1 | 0 |
| offered vector's correct result | 20 | 260100 | – | 12 | 81 | – |
| B `out_valid` | 0 | 0 | 0 | 1 | 1 | 0 |
| B `y` | x | x | x | 20 | 260100 | 12 (not valid) |
| C `in_ready` | 1 | 0 | 0 | 0 | 0 | 1 |
| C `out_valid` | 0 | 0 | 0 | 0 | 0 | 1 |
| C `y` | x | 0 | 4 | 10 | 16 | 20 |

C accepted only the first vector. The other three were offered while it was busy, so they were not taken. A real sender
must hold a vector until it sees `in_ready`.

## Suggested order

1. Do `dot_comb`. If only the all-255 vector fails, look at your widths.
2. Do `dot_pipe`. The most common fault is `out_valid` arriving with the wrong vector's data.
3. Do `dot_serial`. If results are too small, check whether the last product made it in.
4. Run `node run.mjs compare`.
5. Break something on purpose, such as one bit of width. Read the message and see whether it would have led you to the fault.

Only then look at the [worked solutions](../../solutions/lab01-dot-product/README.md).

## Optional: compare the hardware

`rtl/compare_top.sv` puts each core between the same input and output registers, so that tools time register-to-register
paths and cannot remove logic whose result is unused. It adds 65 input register bits and 19 output register bits to
every architecture. Subtract these when you count what the core itself needs. `in_ready` leaves the wrapper unregistered.

If you have Vivado, choose a part and one clock period, then run each architecture with `max_dsp` at −1 and at 0:

```powershell
vivado -mode batch -source synth/compare.tcl -tclargs <part> 1 5.0 -1
```

**This script has not been run**, because Vivado was not available. Record the exact part and tool version. Timing after
synthesis is only an estimate, because routes do not exist yet. Compare architectures using *post-route* slack.

## Limitations

- Tested with Icarus Verilog 12 and 14 only. The reference RTL also passes Verilator's lint, but these testbenches have not been
  run in Verilator or in Vivado's simulator.
- Simulation here has no gate or routing delays. It shows function and cycle timing, and says nothing about clock speed.
