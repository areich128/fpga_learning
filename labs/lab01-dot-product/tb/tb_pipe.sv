// Outputs are checked at the falling edge, halfway between rising edges, and inputs change just after.
module tb_pipe;
  logic            clk = 0, rst = 1, in_valid = 0, out_valid;
  logic [3:0][7:0] a = '0, b = '0;
  logic [17:0]     y;
  int              edge_no = 0;
  `include "vectors.svh"

  dot_pipe dut (.clk, .rst, .in_valid, .a, .b, .out_valid, .y);
  always #5 clk = !clk;

  // What must be in flight: [0] was sampled at the latest edge, [2] is due at the output.
  logic exp_valid [3] = '{0, 0, 0};
  int   exp_y     [3] = '{0, 0, 0};
  int   accepted = 0, returned = 0, discarded = 0;

  // Drives one cycle, then checks the values after its rising edge.
  task automatic cycle(input logic r, input logic v, input logic [3:0][7:0] va, input logic [3:0][7:0] vb);
    rst      = r;
    in_valid = v;
    a        = va;
    b        = vb;
    @(negedge clk);
    edge_no++;
    for (int i = 2; i > 0; i--) begin
      exp_valid[i] = exp_valid[i-1];
      exp_y[i]     = exp_y[i-1];
    end
    exp_valid[0] = v;
    exp_y[0]     = reference(va, vb);
    if (v && !r) accepted++;
    if (r) for (int i = 0; i < 3; i++) begin
      if (exp_valid[i] && !(i == 0)) discarded++;
      exp_valid[i] = 0;
    end

    checks++;
    if (out_valid !== exp_valid[2])
      report_error($sformatf("after edge %0d: out_valid is %b, expected %b (inputs sampled at edge %0d, rst = %b)",
                             edge_no, out_valid, exp_valid[2], edge_no - 2, r));
    else if (exp_valid[2]) begin
      returned++;
      if (y !== 18'(exp_y[2]))
        report_error($sformatf("after edge %0d: y is %0d, expected %0d from the vector sampled at edge %0d",
                               edge_no, y, exp_y[2], edge_no - 2));
    end
    if (errors >= 5) finish_test("dot_pipe");
  endtask

  logic r, v;
  initial begin
    @(negedge clk);
    cycle(1, 0, '0, '0);
    // Directed vectors, back to back.
    for (int i = 0; i < DIRECTED; i++) begin
      if (reference(dir_a[i], dir_b[i]) != dir_y[i]) report_error("the reference model is wrong");
      cycle(0, 1, dir_a[i], dir_b[i]);
    end
    // One isolated vector among bubbles that carry misleading data.
    for (int i = 0; i < 8; i++) cycle(0, i == 3, $random(rng), $random(rng));
    // Reset with the pipeline full, then an immediate restart.
    for (int i = 0; i < 4; i++) cycle(0, 1, $random(rng), $random(rng));
    cycle(1, 1, '1, '1);
    for (int i = 0; i < 6; i++) cycle(0, i < 2, $random(rng), $random(rng));
    // Random: back to back, then with bubbles and occasional resets.
    for (int i = 0; i < 2000; i++) cycle(0, 1, $random(rng), $random(rng));
    for (int i = 0; i < 4000; i++) begin
      v = $random(rng);
      r = ($random(rng) & 31) == 0;
      cycle(r, v, $random(rng), $random(rng));
    end
    for (int i = 0; i < 4; i++) cycle(0, 0, '0, '0);
    if (accepted != returned + discarded) report_error("some vectors are unaccounted for");
    $display("dot_pipe: %0d accepted, %0d returned, %0d discarded by reset", accepted, returned, discarded);
    finish_test("dot_pipe");
  end
endmodule
