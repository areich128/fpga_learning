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
  // TODO 1: Declare a register for every value that crosses from one stage to the next.

  always_ff @(posedge clk) begin
    // TODO 2: Write all three stages. Each stage may read only the registers of the one before it.
    y <= '0;
  end

  always_ff @(posedge clk) begin
    // TODO 3: Move valid alongside the data. How many registers must it pass through?
    //         Which registers does reset need to clear?
    out_valid <= 1'b0;
  end
endmodule
