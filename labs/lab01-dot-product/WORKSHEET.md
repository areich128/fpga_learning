# Lab 01 worksheet

Write every prediction before running anything, and do not go back and correct it. The difference is the useful part.

## 1. Widths

| Value | Largest possible value | Bits needed |
|---|---|---|
| One product | | |
| Sum of two products | | |
| Sum of four products | | |

What is the smallest set of inputs that would reveal a pair sum that is one bit too narrow?

## 2. Architecture

"Latency" is the number of edges from the one that accepts a vector to the one after which its result is valid.

| | A predicted | B predicted | B measured | C predicted | C measured |
|---|---|---|---|---|---|
| Multipliers in the RTL | | | – | | – |
| Adders in the RTL | | | – | | – |
| Register bits in the core | | | – | | – |
| Latency (edges) | – | | | | |
| Initiation interval (edges) | – | | | | |
| Edges to accept 500 vectors | – | | | | |

Take measurements from the output of `node run.mjs serial compare`, or from a waveform. The wrapper used by `compare`
adds one edge before the core and one after it.

- At 100 MHz, how many dot products per second can B and C each complete?
- How many input bits per second must arrive to keep B busy?

## 3. Physical resources (optional; needs a synthesis tool)

Tool and version: ____________  Part: ____________  Clock constraint: ____________

Evidence level: synthesized / implemented

| | A predicted | A measured | B predicted | B measured | C predicted | C measured |
|---|---|---|---|---|---|---|
| LUTs | | | | | | |
| Flip-flops | | | | | | |
| DSP blocks | | | | | | |
| Post-route slack (ns) | | | | | | |

Leave blank anything you did not measure.

## 4. Explain the differences

1. Which prediction was furthest out? What did you believe that turned out to be wrong?
2. Did the number of `*` operators match the number of DSP blocks? Did your register count match the flip-flop count?
   Give a reason for each difference.
3. C has a quarter of the multipliers. Is it a quarter of the size? Where does the rest go?
4. When would you choose C even though B is five times faster at the same clock?
5. How could C accept a vector every four edges instead of five? What would that cost?
