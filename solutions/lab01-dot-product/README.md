# Lab 01 worked solutions

Try the [lab](../../labs/lab01-dot-product/README.md) first. To test these designs, run
`node run.mjs comb pipe serial compare --solution` in the lab directory.

**Evidence:** simulated with Icarus Verilog 14.0 (devel, s20260301-1786), and by CI on
Ubuntu’s Icarus Verilog 12. Resource counts were synthesized with Yosys
0.72+141. Nothing here was placed, routed or tested on hardware, and Vivado was not run.

## Widths

The largest operand is 255.

| Value | Largest | Bits | Why one fewer fails |
|---|---|---|---|
| Product | 255 × 255 = 65 025 | 16 | 2¹⁵ − 1 = 32 767 |
| Pair sum | 130 050 | 17 | 2¹⁶ − 1 = 65 535 |
| Total | 260 100 | 18 | 2¹⁷ − 1 = 131 071 |

SystemVerilog evaluates `a[0] * b[0]` at the width of its context. Assigned to a 16-bit target, the 8-bit operands are
extended first and nothing is lost. The same product assigned to an 8-bit value would silently lose its upper half.

The result 20 passes even if a pair sum is too narrow. That is why the all-255 vector is in the tests.

## A: combinational

`y` follows the inputs with no clock. In real use it sits between registers, and one clock period must cover a multiplier
and two adders in series. That path limits the clock, not the number of operations.

## B: pipelined

The arithmetic is unchanged. Each register shortens the longest path, so the clock can usually run faster. How much
faster is a question for post-route timing, not for simulation.

- **Latency:** accepted at edge *n*, valid after edge *n*+2. **Initiation interval:** 1.
- Nonblocking assignments make every stage read the *old* value of the stage before it. All three stages can then sit in
  one `always_ff` block, in any order, and still form a pipeline.
- Only the valid bits are reset. Old data is harmless when nothing marks it as valid, and leaving data unreset saves
  routing and may let the tools use registers inside DSP blocks.

## C: resource-shared

- **Latency:** accepted at edge *n*, valid after edge *n*+4. **Initiation interval:** 5, because the design is busy for four
  edges and accepts at the fifth. It would be wrong to call this a four-cycle design.
- The last product enters the accumulator at the same edge that raises `out_valid`, so `y` includes it.
- Capturing both operands costs 64 register bits, more than three times the accumulator. A contract that the sender holds
  its inputs steady would save them, and would move the burden to the sender.
- To reach an interval of 4, assert `in_ready` during the last multiply-accumulate too, and let that edge load the next
  vector. The result must then move to its own register, because the accumulator is cleared at that same edge: 18 more
  bits, and a longer control path.

## Logical and physical cost

Counted from the RTL:

| Core | Multipliers | Adders | Register bits |
|---|---|---|---|
| A | 4 | 3 | 0 |
| B | 4 | 3 | 119 = products 64 + pair sums 34 + `y` 18 + valid 3 |
| C | 1 | 1, plus a 2-bit index counter | 86 = operands 64 + accumulator 18 + index 2 + busy 1 + valid 1 |

Measured for the complete `compare_top`, which adds 84 register bits, using Yosys `synth_xilinx -family xc7 -flatten`:

| Core | DSP allowed: DSP48E1 / flip-flops | `-nodsp`: LUTs / flip-flops |
|---|---|---|
| A | 4 / 2 | 568 / 84 |
| B | 4 / 41 | 461 / 203 |
| C | 1 / 170 | 161 / 170 |

LUTs are the sum of the LUT2 to LUT6 cells reported. With DSPs allowed, B also used 17 LUTs and C used 40.

- **Without DSPs, the flip-flops match the count exactly:** 84 + 0, 84 + 119 and 84 + 86.
- **With DSPs, most of A's and B's registers disappear from the fabric.** They still exist, in registers inside the DSP
  blocks, where the additions were also placed.
- C uses a quarter of the DSPs but is not a quarter of the design. Storing operands and controlling the sequence takes space.
- Here one multiplier became one DSP. That is not a rule: it depends on widths, settings, the device family and the tool.
  Vivado may give different numbers.

## Throughput at 100 MHz (calculated)

| | Dot products per second | Operand bandwidth |
|---|---|---|
| B | 100 million | 64 bits × 100 MHz = 6.4 Gbit/s = 0.8 GB/s |
| C | 20 million | 1.28 Gbit/s = 0.16 GB/s |

B is worth its area only if something can deliver 0.8 GB/s to it. If data arrives more slowly, C may do the same useful
work with a quarter of the multipliers.
