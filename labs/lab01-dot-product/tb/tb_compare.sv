// Sends the same vectors to all three cores through the comparison wrapper. Each must return every
// result once and in order. Measures the wrapper's latency, which includes its two register stages.
module tb_compare;
  localparam int N = 500;
  logic clk = 0, rst = 1;
  `include "vectors.svh"
  always #5 clk = !clk;

  logic [3:0][7:0] vec_a [N], vec_b [N];
  int              edge_no = 0;
  logic [2:0]      done = '0;
  always @(posedge clk) edge_no++;

  for (genvar g = 0; g < 3; g++) begin : arch
    logic            in_valid, in_ready, out_valid;
    logic [3:0][7:0] a, b;
    logic [17:0]     y;
    int              sent = 0, got = 0, first_in = 0, first_out = 0;

    compare_top #(.ARCH(g)) dut (.clk, .rst, .in_valid, .in_ready, .a, .b, .out_valid, .y);
    assign in_valid = !rst && sent < N;
    assign a        = vec_a[sent < N ? sent : 0];
    assign b        = vec_b[sent < N ? sent : 0];

    // Sample just before each rising edge changes anything.
    logic take, give;
    logic [17:0] y_s;
    always @(negedge clk) begin
      #4;
      take = in_valid && in_ready;
      give = out_valid;
      y_s  = y;
      @(posedge clk);
      #1;
      if (!rst && give === 1'b1) begin
        checks++;
        if (y_s !== 18'(reference(vec_a[got], vec_b[got])))
          report_error($sformatf("architecture %0d, result %0d: y is %0d, expected %0d", g, got, y_s,
                                 reference(vec_a[got], vec_b[got])));
        if (got == 0) first_out = edge_no - 1;  // visible after the previous edge
        got++;
        if (got == N) begin
          done[g] = 1;
          $display("architecture %0d: %0d results; first accepted at edge %0d, valid after edge %0d; %0d edges in all",
                   g, got, first_in, first_out, first_out == 0 ? 0 : edge_no - 1 - first_in);
        end
      end
      if (take === 1'b1) begin
        if (sent == 0) first_in = edge_no;
        sent++;
      end
    end
  end

  initial begin
    #1;
    for (int i = 0; i < N; i++) begin
      vec_a[i] = i < DIRECTED ? dir_a[i] : $random(rng);
      vec_b[i] = i < DIRECTED ? dir_b[i] : $random(rng);
    end
    repeat (3) @(negedge clk);
    rst = 0;
    repeat (N * 6) @(negedge clk);
    if (done != 3'b111) report_error($sformatf("only architectures %b returned every result", done));
    finish_test("compare_top");
  end
endmodule
