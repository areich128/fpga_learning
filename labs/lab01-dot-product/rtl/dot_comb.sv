// Architecture A: four multipliers and a balanced adder tree. No clock, no registers.
module dot_comb (
  input  logic [3:0][7:0] a,
  input  logic [3:0][7:0] b,
  output logic [17:0]     y
);
  // TODO 1: Declare the four products and the two pair sums. For each level, work out the
  //         largest value first, then choose the width. Record it in WORKSHEET.md.

  always_comb begin
    // TODO 2: Form the products, add them in pairs, then add the pairs.
    y = '0;
  end
endmodule
