---
title: Nineteen ways to catch a broken controller
description: How SystemVerilog assertions watch over an HDLC controller, bit by bit, while the tests do their thing.
topic: Verification
icon: shield-check
tone: mint
cover: bits
date: 2026-12-28 10:40:00 +0100
---
HDLC is an old and tidy way to send data over a single wire. A frame starts and ends with a flag, `01111110`. Everything between the flags is data.

That raises a question. What if the data contains six ones in a row? The receiver would think the frame was over.

The answer is lovely. After five ones, the sender always slips in an extra zero, and the receiver throws it away. A flag can then never appear by accident. Seven ones in a row mean something else: the sender gave up, and the frame is aborted.

I worked on a controller like this, in SystemVerilog, for a course project. The [code is on GitHub](https://github.com/miladi75/HDLC). The part I want to show is how it is checked.

## Say what must be true

A normal test sends a frame and compares what comes out. An assertion is different. It states a rule, and the simulator checks that rule on every clock cycle of every test.

This is the flag, written as a sequence:

```verilog
sequence sq_start_end_flag(signal);
  !signal ##1 signal[*6] ##1 !signal;
endsequence
```

A zero, then six ones, then a zero. And this is the rule that uses it:

```verilog
property pr_Rx_FlagDetect;
  @(posedge Clk) disable iff (!Rst)
    sq_start_end_flag(Rx) |-> ##2 Rx_FlagDetect;
endproperty
```

Whenever a flag has come in on `Rx`, the controller must report it two cycles later. Not one, not three.

## Counting without a counter

My favourite is the overflow rule. The receive buffer holds 128 bytes, so byte 129 has to raise the overflow signal:

```verilog
property pr_Rx_overflow;
  @(posedge Clk) disable iff (!Rst || !Rx_ValidFrame)
    $rose(Rx_ValidFrame) ##0 $rose(Rx_NewByte)[->129]
      |=> $rose(Rx_Overflow);
endproperty
```

`[->129]` means "wait until this has happened 129 times", however many cycles that takes. There is no counter to write, and so no counter to get wrong.

There are 19 of these rules in total. They cover flags, the extra zeros, idle, aborts, frame size and the error bits.

## Did the tests go anywhere interesting?

An assertion that never gets triggered never fails either. So the testbench also measures coverage: a list of situations that the tests must have reached. Here the list has 63 entries, and the tests hit all 63.

That number feels good, but it is worth reading carefully. It says that everything on the list happened. It says nothing about what I forgot to put on the list.
