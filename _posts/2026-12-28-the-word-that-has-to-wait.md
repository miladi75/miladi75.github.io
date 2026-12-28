---
title: The word that has to wait
description: Two signals decide when data moves inside a chip. They look simple, and they are easy to get subtly wrong.
topic: FPGA design
icon: cpu
tone: amber
figure: handshake
date: 2026-12-28 10:50:00 +0100
---
Inside an FPGA, blocks pass data to each other all the time. The sender doesn't know if the receiver is busy, and the receiver doesn't know when the next word will come. So they agree on two signals.

The sender raises `valid` when it has a word. The receiver raises `ready` when it can take one. On a rising clock edge where both are high, the word moves. That's the whole deal.

Try it. Stall the receiver and watch the word wait.

{% include figures/handshake.html %}

## Three rules that keep it honest

**Don't wait for ready before you raise valid.** If the receiver is also waiting for `valid`, nobody ever starts. The design hangs, and it hangs quietly.

**Once valid is high, hold still.** Keep `valid` high and the data unchanged until the word has been taken. Changing your mind halfway means a word is lost or, worse, swapped for another.

**Count a transfer only when both are high.** Counting words on `valid` alone works in a test where the receiver is always ready. It breaks the first time someone stalls.

The second rule is easy to check in simulation with a single assertion:

```verilog
assert property (@(posedge clk) disable iff (rst)
  valid && !ready |=> valid && $stable(data));
```

## When ready gets too long

In a pipeline, the easy way to handle a stall is to pass `ready` straight back through every stage. It works, but it builds one long path of logic from the last block to the first, and all of it has to settle within one clock period.

A skid buffer cuts that path. `ready_o` depends only on a register, so the sender hears about a stall one cycle late. The buffer keeps one spare slot for the word that is already on its way.

```vhdl
ready_o <= not skid_valid;

process (clk_i) is
begin
  if rising_edge(clk_i) then
    if ready_i = '1' or valid_o = '0' then
      -- Output is free. A parked word goes first.
      if skid_valid = '1' then
        data_o     <= skid_data;
        valid_o    <= '1';
        skid_valid <= '0';
      else
        data_o  <= data_i;
        valid_o <= valid_i;
      end if;
    elsif valid_i = '1' and ready_o = '1' then
      -- Output is stuck, but we took this word. Park it.
      skid_data  <= data_i;
      skid_valid <= '1';
    end if;

    if rst_i = '1' then
      valid_o    <= '0';
      skid_valid <= '0';
    end if;
  end if;
end process;
```

It needs VHDL-2008, because it reads its own outputs. In a GHDL simulation with random stalls on both sides, more than 31,000 words came out in order with none missing. With no stalls, it moves one word every clock cycle.

The price is one extra register for the data and one cycle of latency. That is usually a good trade for a path that meets timing.
