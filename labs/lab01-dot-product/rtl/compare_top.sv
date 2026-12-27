// Supplied. Puts each architecture between identical registers, so that tool reports are comparable.
// Adds 65 input register bits (a, b, valid) and 19 output register bits (y, valid) to every core.
module compare_top #(
  parameter int ARCH = 0  // 0: dot_comb, 1: dot_pipe, 2: dot_serial
) (
  input  logic            clk,
  input  logic            rst,
  input  logic            in_valid,
  output logic            in_ready,
  input  logic [3:0][7:0] a,
  input  logic [3:0][7:0] b,
  output logic            out_valid,
  output logic [17:0]     y
);
  logic [3:0][7:0] a_q, b_q;
  logic            valid_q, core_valid;
  logic [17:0]     core_y;

  // The input registers hold their vector until the core takes it.
  always_ff @(posedge clk) begin
    if (rst)           valid_q <= 1'b0;
    else if (in_ready) valid_q <= in_valid;
    if (in_ready) begin
      a_q <= a;
      b_q <= b;
    end
  end

  generate
    if (ARCH == 0) begin : g_comb
      assign in_ready   = 1'b1;
      assign core_valid = valid_q;
      dot_comb core (.a(a_q), .b(b_q), .y(core_y));
    end else if (ARCH == 1) begin : g_pipe
      assign in_ready = 1'b1;
      dot_pipe core (.clk, .rst, .in_valid(valid_q), .a(a_q), .b(b_q), .out_valid(core_valid), .y(core_y));
    end else begin : g_serial
      dot_serial core (.clk, .rst, .in_valid(valid_q), .in_ready, .a(a_q), .b(b_q),
                       .out_valid(core_valid), .y(core_y));
    end
  endgenerate

  always_ff @(posedge clk) begin
    if (rst) out_valid <= 1'b0;
    else     out_valid <= core_valid;
    y <= core_y;
  end
endmodule
