// Shared by the testbenches. Element 0 is written last, because it is the least significant.
localparam int DIRECTED = 5;
logic [3:0][7:0] dir_a [DIRECTED];
logic [3:0][7:0] dir_b [DIRECTED];
int              dir_y [DIRECTED];
int              seed = 1;  // set with +seed=N
int              rng;       // state of the random generator, started from seed

initial begin
  dir_a[0] = {8'd4, 8'd3, 8'd2, 8'd1}; dir_b[0] = {8'd1, 8'd2, 8'd3, 8'd4}; dir_y[0] = 20;
  dir_a[1] = '0;                       dir_b[1] = '0;                       dir_y[1] = 0;
  dir_a[2] = '1;                       dir_b[2] = '1;                       dir_y[2] = 260100;
  dir_a[3] = {8'd0, 8'd1, 8'd0, 8'd1}; dir_b[3] = {8'd8, 8'd7, 8'd6, 8'd5}; dir_y[3] = 12;
  dir_a[4] = {8'd0, 8'd0, 8'd0, 8'd9}; dir_b[4] = {8'd7, 8'd7, 8'd7, 8'd9}; dir_y[4] = 81;
  void'($value$plusargs("seed=%d", seed));
  rng = seed;
end

// Reference: 32-bit arithmetic, far wider than any result.
function automatic int reference(input logic [3:0][7:0] a, input logic [3:0][7:0] b);
  int sum;
  sum = 0;
  for (int i = 0; i < 4; i++) sum += int'(a[i]) * int'(b[i]);
  return sum;
endfunction

int checks = 0;
int errors = 0;

task automatic finish_test(input string name);
  if (errors == 0) begin
    $display("PASS %s: %0d checks, seed %0d", name, checks, seed);
    $finish;
  end else begin
    $display("FAILED %s: %0d errors, seed %0d", name, errors, seed);
    $fatal(1);
  end
endtask

task automatic report_error(input string message);
  errors++;
  $display("ERROR %s", message);
endtask
