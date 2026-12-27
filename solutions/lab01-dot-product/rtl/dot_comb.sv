// Architecture A: four multipliers and a balanced adder tree. No clock, no registers.
module dot_comb (
  input  logic [3:0][7:0] a,
  input  logic [3:0][7:0] b,
  output logic [17:0]     y
);
  logic [3:0][15:0] p;         // 255 * 255 =  65025, needs 16 bits
  logic [16:0]      s01, s23;  //             130050, needs 17 bits
                               //             260100, needs 18 bits
  always_comb begin
    p[0] = a[0] * b[0];
    p[1] = a[1] * b[1];
    p[2] = a[2] * b[2];
    p[3] = a[3] * b[3];
    s01  = p[0] + p[1];
    s23  = p[2] + p[3];
    y    = s01 + s23;
  end
endmodule
