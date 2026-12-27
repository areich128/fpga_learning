// Records the reference designs, cycle by cycle, in build/trace.txt. The website's JavaScript model is
// tested against this record. Needs --solution, because it reads the reference designs' internal names.
module tb_trace;
  logic            clk = 0, rst = 1, in_valid = 0;
  logic [3:0][7:0] a = '0, b = '0;
  logic            pipe_valid, serial_valid, serial_ready;
  logic [17:0]     pipe_y, serial_y;
  int              file;
  `include "vectors.svh"

  dot_pipe   u_pipe   (.clk, .rst, .in_valid, .a, .b, .out_valid(pipe_valid), .y(pipe_y));
  dot_serial u_serial (.clk, .rst, .in_valid, .in_ready(serial_ready), .a, .b, .out_valid(serial_valid), .y(serial_y));
  always #5 clk = !clk;

  // Column n: the values after edge n, with the inputs that edge n+1 will sample.
  task automatic column(input logic r, input logic v, input int vector);
    rst      = r;
    in_valid = v;
    a        = dir_a[vector];
    b        = dir_b[vector];
    #1;
    checks++;
    $fdisplay(file, "%b %b %0d | %0d %0d %0d %0d %0d %0d %0d %b %b %b | %b %b %0d %b",
              rst, in_valid, vector,
              u_pipe.p[0], u_pipe.p[1], u_pipe.p[2], u_pipe.p[3], u_pipe.s01, u_pipe.s23, pipe_y,
              u_pipe.v1, u_pipe.v2, pipe_valid, serial_ready, u_serial.busy, serial_y, serial_valid);
    @(negedge clk);
  endtask

  initial begin
    file = $fopen("build/trace.txt", "w");
    $fdisplay(file, "rst in_valid vector | p0 p1 p2 p3 s01 s23 y v1 v2 out_valid | in_ready busy y out_valid");
    // Reset without loading any data, so unknown values stay visible until something is stored.
    in_valid = 0;
    a = 'x;
    b = 'x;
    repeat (2) @(negedge clk);
    column(0, 1, 0);
    column(0, 1, 2);
    column(0, 0, 3);  // bubble
    column(0, 1, 3);
    column(0, 1, 4);
    column(0, 0, 1);
    column(0, 0, 1);
    column(0, 1, 0);
    column(0, 1, 2);
    column(1, 1, 2);  // reset with work in flight
    column(0, 1, 0);
    for (int i = 0; i < 7; i++) column(0, 0, 1);
    $fclose(file);
    finish_test("trace");
  end
endmodule
