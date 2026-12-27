// Architecture C: one multiplier and one accumulator, reused for four products.
// Accept at edge n; add products 0..3 at edges n+1..n+4; y is valid after edge n+4.
// The next vector can be accepted at edge n+5.
module dot_serial (
  input  logic            clk,
  input  logic            rst,        // synchronous, active high
  input  logic            in_valid,
  output logic            in_ready,
  input  logic [3:0][7:0] a,
  input  logic [3:0][7:0] b,
  output logic            out_valid,  // one cycle per result, no backpressure
  output logic [17:0]     y           // the accumulator: a result only while out_valid = 1
);
  logic [3:0][7:0] a_q, b_q;  // captured operands
  logic [1:0]      index;
  logic            busy;
  logic [15:0]     product;

  assign in_ready = !busy;
  assign product  = a_q[index] * b_q[index];

  always_ff @(posedge clk) begin
    if (rst) begin
      busy      <= 1'b0;
      out_valid <= 1'b0;
    end else begin
      out_valid <= 1'b0;
      if (busy) begin
        y     <= y + 18'(product);
        index <= index + 2'd1;
        if (index == 2'd3) begin
          busy      <= 1'b0;
          out_valid <= 1'b1;
        end
      end else if (in_valid) begin
        a_q   <= a;
        b_q   <= b;
        y     <= '0;
        index <= '0;
        busy  <= 1'b1;
      end
    end
  end
endmodule
