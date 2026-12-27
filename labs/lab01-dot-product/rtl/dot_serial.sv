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
  // TODO 1: Declare the state. What must be remembered between edges, besides the running sum?
  //         The inputs may change as soon as a vector has been accepted.

  // TODO 2: Drive in_ready from that state.
  assign in_ready = 1'b0;

  always_ff @(posedge clk) begin
    // TODO 3: Handle reset, acceptance and accumulation. Check that the last product is in y
    //         before out_valid rises.
    out_valid <= 1'b0;
    y         <= '0;
  end
endmodule
