# Synthesizes, places and routes one architecture in Vivado, without creating a project.
#
#   vivado -mode batch -source synth/compare.tcl -tclargs <part> <arch> <clock_ns> <max_dsp> [rtl_dir]
#
#   part      an exact part name you have chosen, installed and can license
#   arch      0 (comb), 1 (pipe) or 2 (serial)
#   clock_ns  the same clock period for every architecture you compare
#   max_dsp   -1 lets the tool decide; 0 builds multipliers from LUTs
#   rtl_dir   defaults to rtl
#
# STATUS: not run. Vivado was not available when this script was written. Please report any problem.

if {$argc < 4} { error "usage: -tclargs <part> <arch> <clock_ns> <max_dsp> ?rtl_dir?" }
lassign $argv part arch period max_dsp rtl
if {$rtl eq ""} { set rtl rtl }
set out build/vivado_arch${arch}_dsp${max_dsp}
file mkdir $out

read_verilog -sv [list $rtl/dot_comb.sv $rtl/dot_pipe.sv $rtl/dot_serial.sv rtl/compare_top.sv]
synth_design -top compare_top -part $part -generic ARCH=$arch -max_dsp $max_dsp -flatten_hierarchy none
create_clock -name clk -period $period [get_ports clk]
report_utilization -hierarchical -file $out/utilization_synth.rpt

opt_design
place_design
route_design
report_utilization -hierarchical -file $out/utilization_routed.rpt
# Register-to-register paths only: input and output delays are deliberately not constrained.
report_timing -from [all_registers] -to [all_registers] -max_paths 5 -file $out/timing_reg2reg.rpt
report_timing_summary -file $out/timing_summary.rpt
write_checkpoint -force $out/routed.dcp
puts "Reports are in $out"
