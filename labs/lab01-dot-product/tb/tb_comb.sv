module tb_comb;
  logic [3:0][7:0] a, b;
  logic [17:0]     y;
  `include "vectors.svh"

  dot_comb dut (.a, .b, .y);

  task automatic check(input int expected);
    #1;
    checks++;
    if (y !== 18'(expected))
      report_error($sformatf("a = %0d %0d %0d %0d, b = %0d %0d %0d %0d: y is %0d, expected %0d",
                             a[0], a[1], a[2], a[3], b[0], b[1], b[2], b[3], y, expected));
  endtask

  initial begin
    #1;
    for (int i = 0; i < DIRECTED; i++) begin
      a = dir_a[i];
      b = dir_b[i];
      check(dir_y[i]);
    end
    for (int i = 0; i < 5000 && errors < 5; i++) begin
      a = $random(rng);
      b = $random(rng);
      check(reference(a, b));
    end
    finish_test("dot_comb");
  end
endmodule
