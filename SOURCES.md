# Source register

Link targets were checked on **2026-12-27**. Cite an entry by its ID.

**How they were checked.** The AMD portal returns HTTP 200 even for pages that do not exist, so AMD titles, dates
and section names were confirmed against the portal's own metadata. Other links were opened and their page
titles confirmed. Entries marked † are PDFs whose title and date were confirmed but whose contents were not
read, so no section is listed. Before a lesson relies on one, read the relevant section and add it here.

"Date" is the publisher's release date where one was found.

## AMD device documentation (7 Series only)

These describe one device family. Do not present their details as true of all FPGAs.

| ID | Title | Version or date | Relevant sections |
|---|---|---|---|
| UG474 | [7 Series FPGAs Configurable Logic Block User Guide](https://docs.amd.com/r/en-US/ug474_7Series_CLB) | 2025-04-01 | Overview; Functional Details (Look-Up Table, Storage Elements, Distributed RAM, Carry Logic); Interconnect Resources |
| UG470 | [7 Series FPGAs Configuration User Guide](https://docs.amd.com/v/u/en-US/ug470_7Series_Config) | 2023-12-05 | † |
| UG471 | [7 Series FPGAs SelectIO Resources User Guide](https://docs.amd.com/v/u/en-US/ug471_7Series_SelectIO) | 2018-05-08 | † |
| UG472 | [7 Series FPGAs Clocking Resources User Guide](https://docs.amd.com/v/u/en-US/ug472_7Series_Clocking) | 2018-07-30 | † |
| UG473 | [7 Series FPGAs Memory Resources User Guide](https://docs.amd.com/v/u/en-US/ug473_7Series_Memory_Resources) | 2019-07-03 | † |
| UG479 | [7 Series DSP48E1 Slice User Guide](https://docs.amd.com/v/u/en-US/ug479_7Series_DSP48E1) | 2018-03-27 | † |
| DS180 | [7 Series FPGAs Data Sheet: Overview](https://docs.amd.com/v/u/en-US/ds180_7Series_Overview) | 2020-09-08 | † |

## AMD Vivado documentation

These links always open the newest release. The version is the one checked.

| ID | Title | Version or date | Relevant sections |
|---|---|---|---|
| UG900 | [Logic Simulation](https://docs.amd.com/r/en-US/ug900-vivado-logic-simulation) | 2026.2, 2026-12-09 | Preparing for Simulation; Simulating with Vivado Simulator |
| UG901 | [Synthesis](https://docs.amd.com/r/en-US/ug901-vivado-synthesis) | 2026.2, 2026-12-23 | Vivado Synthesis; HDL Coding Techniques; SystemVerilog Support |
| UG903 | [Using Constraints](https://docs.amd.com/r/en-US/ug903-vivado-using-constraints) | 2026.2, 2026-11-20 | Defining Clocks; Constraining I/O Delay; CDC Constraints; Physical Constraints |
| UG904 | [Implementation](https://docs.amd.com/r/en-US/ug904-vivado-implementation) | 2026.2, 2026-11-11 | Implementing the Design; Analyzing and Viewing Implementation Results |
| UG906 | [Design Analysis and Closure Techniques](https://docs.amd.com/r/en-US/ug906-vivado-design-analysis) | 2026.2, 2026-11-25 | Timing Analysis; Implementation Analysis and Closure Techniques |
| UG908 | [Programming and Debugging](https://docs.amd.com/r/en-US/ug908-vivado-programming-debugging) | 2026.2, 2026-11-25 | Sections to be listed when Module 11 is written |
| UG949 | [UltraFast Design Methodology Guide](https://docs.amd.com/r/en-US/ug949-vivado-design-methodology) | 2026.2, 2026-11-11 | Design Creation with RTL (including Clock Domain Crossing); Design Constraints; Design Closure |

## Standards

| ID | Title | Version or date | Relevant sections |
|---|---|---|---|
| IEEE1800 | [IEEE 1800-2023, SystemVerilog](https://standards.ieee.org/ieee/1800/7743/) | 2023 | Catalog page checked, text not read; list sections when Module 2 is written |
| AXI | [AMBA AXI Protocol Specification (IHI 0022)](https://developer.arm.com/documentation/ihi0022/latest/) | Latest; issue letter not recorded | Title checked only; list sections when Module 9 is written |
| AXIS | [AMBA AXI-Stream Protocol Specification (IHI 0051)](https://developer.arm.com/documentation/ihi0051/latest/) | Latest; issue letter not recorded | Title checked only; list sections when Module 9 is written |
| WCAG | [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/) | 2.2 | Level A and AA criteria |

## Papers

The original sunburst-design.com links now redirect to this library, which lists each paper by title.

| ID | Title | Version or date | Relevant sections |
|---|---|---|---|
| NBA | [Nonblocking Assignments in Verilog Synthesis, Coding Styles That Kill!](https://www.paradigm-works.com/technical-library?term=nonblocking) | SNUG San Jose 2000 | Listing checked; paper not read |
| CDC | [Clock Domain Crossing Design & Verification Techniques Using SystemVerilog](https://www.paradigm-works.com/technical-library?term=clock+domain+crossing) | SNUG Boston 2008 | Listing checked; paper not read |
| AFIFO | [Simulation and Synthesis Techniques for Asynchronous FIFO Design](https://www.paradigm-works.com/technical-library?term=asynchronous+fifo) | SNUG 2002 | Listing checked; paper not read |

## Open tools and tutorials

| ID | Title | Version or date | Relevant sections |
|---|---|---|---|
| VERILATOR | [Verilator User's Guide](https://verilator.org/guide/latest/) | Latest (5.055 development docs) | Choose when a lab adopts the tool |
| ICARUS | [Icarus Verilog documentation](https://steveicarus.github.io/iverilog/) | Latest | [Icarus Verilog Usage](https://steveicarus.github.io/iverilog/usage/index.html) |
| YOSYS | [Yosys documentation](https://yosyshq.readthedocs.io/projects/yosys/en/latest/) | Latest; 0.72+141 used for Lab 01 | `synth_xilinx` command reference |
| COCOTB | [cocotb documentation](https://docs.cocotb.org/en/stable/) | Stable | Choose when Module 4 is written |
| SBY | [YosysHQ SBY documentation](https://symbiyosys.readthedocs.io/en/latest/) | Latest | Choose when Module 4 is written |
| EDAPLAY | [EDA Playground](https://www.edaplayground.com/) and its [documentation](https://eda-playground.readthedocs.io/en/latest/) | Web service | External HDL simulation in a browser |
| HDLBITS | [HDLBits](https://hdlbits.01xz.net/wiki/Main_Page) | Web service | Optional RTL practice |
| PROJECTF | [Project F tutorials](https://projectf.io/tutorials/) | Web | Optional worked FPGA projects |
| ZIPCDC | [Some Simple Clock-Domain Crossing Solutions](https://zipcpu.com/blog/2017/10/20/cdc.html) | 2017-10-20 | Whole article |
| ZIPFIFO | [Getting the basic FIFO right](https://zipcpu.com/blog/2017/07/29/fifo.html) | 2017-07-29 | Whole article |
| ZIPSKID | [Building a Skid Buffer for AXI processing](https://zipcpu.com/blog/2019/05/22/skidbuffer.html) | 2019-05-22 | Whole article |
