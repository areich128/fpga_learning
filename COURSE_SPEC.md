# FPGA Engineering Academy: course specification

This is the durable reference for what the course teaches and how a learner shows they have learned it.
Contributor rules are in [AGENTS.md](AGENTS.md). References such as `[UG474]` are defined in [SOURCES.md](SOURCES.md).

**Status:** Module 1 is the only module being developed in this release. Modules 2–12 are outlines and
may change after the Module 1 pilot.

## Audience and scope

- **For:** engineers who already know basic digital logic, some programming and engineering mathematics.
  The first learner has embedded, PCB, RF and DSP experience. A university avionics team follows.
- **Teaches:** hardware intuition, architecture, implementation, verification, timing closure and debugging.
- **Does not teach:** introductory Boolean algebra or number systems.
- **Length:** about 76 hours in total (target range 60–80). These are planning estimates, not measurements.
  Replace them with recorded learner times after each pilot.
- **Tools:** examples use SystemVerilog and AMD Vivado. No board is assumed. Anything specific to one vendor
  or device family is labeled, so the underlying lesson transfers.

## Priorities

When goals conflict, decide in this order: technical correctness, educational intuition, maintainability,
visual polish.

## The learning cycle

Every module follows these six steps, in order. Each lesson includes the steps that suit its size.

| Step | The learner… | Evidence |
|---|---|---|
| 1. Predict | commits to an answer before seeing the result | saved prediction |
| 2. Experiment | changes a model or design and observes it | observation compared with the prediction |
| 3. Implement | builds something from a specification | RTL, constraints or a design document |
| 4. Verify | shows that it meets the specification | self-checking test output or a tool report |
| 5. Debug | diagnoses a fault that was injected or found | written root cause and fix |
| 6. Demonstrate competency | explains or applies the idea unaided | completed competency check |

Learners can revisit any prerequisite and retry any assessment without penalty. Hints are progressive.
Solutions are kept separate and start concealed.

## Evidence levels

Every result in the course names the strongest level that was actually reached. A higher level is never implied.

| Level | Meaning |
|---|---|
| **Conceptual** | Produced by a teaching model or by hand calculation. No HDL was run. |
| **Simulated** | An HDL simulator ran the RTL. Name the simulator and version. |
| **Synthesized** | A synthesis tool mapped the RTL. Any timing is an estimate. Name the tool, version and part. |
| **Implemented** | Placed and routed, with post-route timing. Name the tool, version, part and constraints. |
| **Physically tested** | Observed on hardware. Name the board, setup and measurement method. |

Unrun work is written as "not run", with the reason. Blank result tables stay blank.

## Requirements for technical models

Each interactive or written model states its assumptions, its limitations and its sources, and labels
vendor-specific behavior.

## Requirements for labs

Each lab specifies the items below, or marks one "not applicable" with a reason:

1. Interfaces: ports, direction and protocol
2. Input assumptions
3. Clock and reset: active edge, polarity, synchronous or asynchronous, state after reset
4. Numerical widths: signedness, growth and overflow behavior
5. Latency and initiation interval, including which edge counts as edge 0
6. Verification: directed cases, random cases with seed, reference model and pass criterion
7. Deliverables

## Module summary

| Module | Subject | Prerequisites | Hours |
|---|---|---|---|
| 1 | FPGA architecture and hardware intuition | Basic digital logic | 4 (range 3–5) |
| 2 | SystemVerilog | 1 | 6 |
| 3 | Toolchain | 1, 2 | 5 |
| 4 | Verification | 2 | 7 |
| 5 | Static timing | 3 | 6 |
| 6 | CDC and resets | 4, 5 | 6 |
| 7 | Memory and FIFOs | 4, 6 | 6 |
| 8 | External interfaces | 5, 6 | 6 |
| 9 | Streaming and AXI | 4, 7 | 6 |
| 10 | Fixed-point DSP | 4, 9 | 8 |
| 11 | Optimization and debugging | 5, 9 | 6 |
| 12 | Capstone | 1–11 | 10 |

A module is complete when its deliverables exist, its verification passes at the stated evidence level, and
the learner has answered its competency check without looking at a solution.

## Module 1: FPGA architecture and hardware intuition

- **Outcomes:** explain how LUTs, flip-flops, BRAM and DSP slices are used and choose between them; compare
  parallel, pipelined and resource-shared arithmetic; explain why clock frequency alone does not measure
  performance and how memory bandwidth limits parallelism.
- **Readings:** [UG474] Overview and Functional Details; [UG473]; [UG479]; [UG472]; [UG949] Design Creation with RTL.
- **Experiments:** programmable LUT, conceptual fabric, throughput and bandwidth, clock-stepped pipeline,
  dot-product comparison.
- **Engineering lab:** Lab 01, three architectures for a four-element unsigned 8-bit dot product.
- **Debugging challenge:** find why a pipelined result is paired with the wrong valid bit.
- **Completion:** all seven lessons, the Lab 01 worksheet and a device-selection rationale.

| Lesson | Title |
|---|---|
| 1.1 | What an FPGA is |
| 1.2 | LUTs and registers |
| 1.3 | Fabric and routing |
| 1.4 | Dedicated resources |
| 1.5 | Clocks and I/O |
| 1.6 | Hardware architecture |
| 1.7 | From RTL to device |

## Module 2: SystemVerilog

- **Outcomes:** write synthesizable, parameterized RTL; predict the width and signedness of an expression;
  explain blocking and nonblocking assignment in terms of hardware.
- **Readings:** [IEEE1800]; [UG901] SystemVerilog Support and HDL Coding Techniques; [NBA].
- **Experiments:** expression width and sign explorer; assignment-ordering comparison.
- **Engineering lab:** a parameterized saturating accumulator.
- **Debugging challenge:** repair an unintended latch and a truncated signed product.
- **Completion:** the lab passes its supplied tests for at least three parameter sets.

## Module 3: Toolchain

- **Outcomes:** build from an empty project; constrain clocks and pins; read synthesis and implementation reports.
- **Readings:** [UG901] Vivado Synthesis; [UG903] Defining Clocks and Physical Constraints; [UG904] Implementing the Design.
- **Experiments:** change one RTL construct and compare the resulting netlists.
- **Engineering lab:** a scripted, repeatable build of a small design.
- **Debugging challenge:** diagnose a build with a missing clock constraint and an unassigned I/O standard.
- **Completion:** the build runs from a clean checkout and its reports are explained in writing.

## Module 4: Verification

- **Outcomes:** write self-checking tests, scoreboards and assertions; measure whether tests find injected bugs.
- **Readings:** [VERILATOR]; [ICARUS]; [COCOTB]; [SBY]; [UG900] Preparing for Simulation.
- **Experiments:** run weak and strong tests against the same set of mutated designs.
- **Engineering lab:** a scoreboard and assertions for a ready/valid register stage.
- **Debugging challenge:** find injected bugs from failing tests alone, without reading the RTL first.
- **Completion:** the learner's tests detect every injected bug and pass on the correct design.

## Module 5: Static timing

- **Outcomes:** interpret setup and hold reports; constrain input and output delays; close timing with a justified change.
- **Readings:** [UG906] Timing Analysis; [UG903] Defining Clocks and Constraining I/O Delay; [UG949] Design Closure.
- **Experiments:** a slack calculator with adjustable logic, routing, skew and setup terms.
- **Engineering lab:** close timing on a supplied design without changing its function.
- **Debugging challenge:** identify a path hidden by an incorrect timing exception.
- **Completion:** post-route timing is met with every constraint explained.

## Module 6: CDC and resets

- **Outcomes:** choose a synchronizer, handshake or asynchronous FIFO for a given crossing; explain metastability
  and mean time between failures; design a safe reset release.
- **Readings:** [CDC]; [AFIFO]; [ZIPCDC]; [UG949] Clock Domain Crossing; [UG903] CDC Constraints.
- **Experiments:** two-clock stepping model showing missed and repeated pulses.
- **Engineering lab:** a request/acknowledge crossing for a multi-bit value.
- **Debugging challenge:** explain why individually synchronized bus bits produce an invalid value.
- **Completion:** tests pass over several clock ratios and the crossing report is explained. Simulation alone
  does not prove that a crossing is safe.

## Module 7: Memory and FIFOs

- **Outcomes:** infer distributed and block RAM; size a FIFO from rates and burst length; account for read latency.
- **Readings:** [UG473]; [UG901] RAM HDL Coding Techniques; [ZIPFIFO]; [AFIFO].
- **Experiments:** a FIFO occupancy model with adjustable producer and consumer rates.
- **Engineering lab:** a synchronous FIFO with full, empty and occupancy outputs.
- **Debugging challenge:** find an off-by-one error that appears only when the FIFO is full.
- **Completion:** randomized tests pass and the inferred memory type is confirmed in a synthesis report.

## Module 8: External interfaces

- **Outcomes:** implement and verify UART and SPI; explain source-synchronous I/O and board-level constraints.
- **Readings:** [UG471]; [UG903] Constraining I/O Delay; the datasheet of the chosen peripheral.
- **Experiments:** a UART sampling model with adjustable baud-rate error.
- **Engineering lab:** a UART receiver and an SPI controller, each with a bus-functional test model.
- **Debugging challenge:** diagnose an SPI clock-phase mismatch from a waveform.
- **Completion:** both interfaces pass error-injection tests, with timing budgets documented.

## Module 9: Streaming and AXI

- **Outcomes:** build ready/valid pipelines that neither lose nor duplicate data under backpressure.
- **Readings:** [AXI]; [AXIS]; [ZIPSKID].
- **Experiments:** a stepping model of a skid buffer with controllable stalls.
- **Engineering lab:** a streaming stage with full throughput and registered outputs.
- **Debugging challenge:** find a stage that drops data on the first stalled cycle.
- **Completion:** protocol assertions and randomized stall tests pass.

## Module 10: Fixed-point DSP

- **Outcomes:** choose a fixed-point format; bound growth and rounding error; verify a FIR filter and an NCO
  against a numerical reference.
- **Readings:** [UG479]; [UG901] Multipliers, FIR Filters and Convergent Rounding.
- **Experiments:** a quantization explorer comparing rounding modes and word lengths.
- **Engineering lab:** a FIR filter and an NCO with a reference model.
- **Debugging challenge:** find an overflow that occurs only for one class of input.
- **Completion:** output error stays within a bound the learner derived before testing.

## Module 11: Optimization and debugging

- **Outcomes:** trade resources, latency, throughput and power using measurements; diagnose hardware faults methodically.
- **Readings:** [UG906] Implementation Analysis and Closure Techniques; [UG908]; [UG949] Design Closure.
- **Experiments:** compare two implementations of one function under identical constraints.
- **Engineering lab:** meet a new throughput target within a fixed resource budget.
- **Debugging challenge:** isolate an intermittent fault using embedded logic analysis. A recorded capture is supplied
  for learners without a board.
- **Completion:** a before-and-after comparison with tool versions, constraints and a justified recommendation.

## Module 12: Capstone

- **Outcomes:** deliver a verified, timing-closed subsystem from requirements.
- **Readings:** chosen by the learner from the source register and justified in the design document.
- **Experiments:** an early prototype of the riskiest part of the design.
- **Engineering lab:** requirements, architecture, RTL, verification plan, constraints and implementation reports.
- **Debugging challenge:** a reviewer injects a fault, and the learner finds and documents it.
- **Completion:** a design review by another person against the learner's own requirements.
