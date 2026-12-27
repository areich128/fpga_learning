// Architecture B: the same arithmetic as A with a register after each level.
// Inputs sampled at edge n give y after edge n+2. Accepts one vector per cycle.
module dot_pipe (
  input  logic            clk,
  input  logic            rst,        // synchronous, active high
  input  logic            in_valid,
  input  logic [3:0][7:0] a,
  input  logic [3:0][7:0] b,
  output logic            out_valid,
  output logic [17:0]     y
);
  logic [3:0][15:0] p;         // after edge n
  logic [16:0]      s01, s23;  // after edge n+1
  logic             v1, v2;

  // Data needs no reset: valid says when it means something.
  always_ff @(posedge clk) begin
    p[0] <= a[0] * b[0];
    p[1] <= a[1] * b[1];
    p[2] <= a[2] * b[2];
    p[3] <= a[3] * b[3];
    s01  <= p[0] + p[1];
    s23  <= p[2] + p[3];
    y    <= s01 + s23;
  end

  always_ff @(posedge clk) begin
    if (rst) {v1, v2, out_valid} <= 3'b000;
    else     {v1, v2, out_valid} <= {in_valid, v1, v2};
  end
endmodule
