// Outputs are checked at the falling edge, halfway between rising edges, and inputs change just after.
// The inputs change every cycle, even while the design is busy, so operands must be captured.
module tb_serial;
  logic            clk = 0, rst = 1, in_valid = 0, in_ready, out_valid;
  logic [3:0][7:0] a = '0, b = '0;
  logic [17:0]     y;
  int              edge_no = 0;
  `include "vectors.svh"

  dot_serial dut (.clk, .rst, .in_valid, .in_ready, .a, .b, .out_valid, .y);
  always #5 clk = !clk;

  int remaining = 0;  // products still to add
  int exp_y = 0;
  int accept_edge = 0;
  int accepted = 0, returned = 0, discarded = 0;
  int min_interval = 1000;

  task automatic cycle(input logic r, input logic v, input logic [3:0][7:0] va, input logic [3:0][7:0] vb);
    logic exp_out;
    rst      = r;
    in_valid = v;
    a        = va;
    b        = vb;
    @(negedge clk);
    edge_no++;
    exp_out = 0;
    if (r) begin
      if (remaining > 0) discarded++;
      remaining   = 0;
      accept_edge = 0;
    end else if (remaining > 0) begin
      remaining--;
      exp_out = (remaining == 0);
    end else if (v) begin
      remaining = 4;
      exp_y     = reference(va, vb);
      accepted++;
      if (accept_edge > 0 && edge_no - accept_edge < min_interval) min_interval = edge_no - accept_edge;
      accept_edge = edge_no;
    end

    checks++;
    if (in_ready !== (remaining == 0))
      report_error($sformatf("after edge %0d: in_ready is %b, expected %b (last acceptance at edge %0d)",
                             edge_no, in_ready, remaining == 0, accept_edge));
    if (out_valid !== exp_out)
      report_error($sformatf("after edge %0d: out_valid is %b, expected %b (last acceptance at edge %0d)",
                             edge_no, out_valid, exp_out, accept_edge));
    else if (exp_out) begin
      returned++;
      if (y !== 18'(exp_y))
        report_error($sformatf("after edge %0d: y is %0d, expected %0d from the vector accepted at edge %0d",
                               edge_no, y, exp_y, accept_edge));
    end
    if (errors >= 5) finish_test("dot_serial");
  endtask

  logic r, v;
  initial begin
    @(negedge clk);
    cycle(1, 0, '0, '0);
    for (int i = 0; i < DIRECTED; i++) begin
      if (reference(dir_a[i], dir_b[i]) != dir_y[i]) report_error("the reference model is wrong");
      cycle(0, 1, dir_a[i], dir_b[i]);
      for (int k = 0; k < 5; k++) cycle(0, 0, $random(rng), $random(rng));
    end
    // Reset at every point of the calculation, with a new vector straight afterwards.
    for (int k = 0; k < 6; k++) begin
      cycle(0, 1, '1, '1);
      for (int i = 0; i < k; i++) cycle(0, 0, '1, '1);
      cycle(1, 1, '1, '1);
      cycle(0, 1, dir_a[0], dir_b[0]);
      for (int i = 0; i < 5; i++) cycle(0, 0, $random(rng), $random(rng));
    end
    // Random: always offering a vector, then with gaps and occasional resets.
    for (int i = 0; i < 3000; i++) cycle(0, 1, $random(rng), $random(rng));
    for (int i = 0; i < 6000; i++) begin
      v = $random(rng);
      r = ($random(rng) & 31) == 0;
      cycle(r, v, $random(rng), $random(rng));
    end
    for (int i = 0; i < 6; i++) cycle(0, 0, '0, '0);
    if (accepted != returned + discarded) report_error("some vectors are unaccounted for");
    $display("dot_serial: %0d accepted, %0d returned, %0d discarded by reset", accepted, returned, discarded);
    $display("dot_serial: shortest interval between acceptances was %0d edges", min_interval);
    finish_test("dot_serial");
  end
endmodule
