---
title: Writing VHDL in Neovim
description: I moved my whole FPGA workflow into the terminal. One key compiles, another runs the testbench.
topic: Tools
icon: terminal-window
tone: lilac
cover: code
date: 2026-12-28 10:20:00 +0100
---
I used to do my RTL work in VSCode. Now it happens in the terminal, in a Neovim setup I call MiladChad. Yes, really.

<figure class="shot wide">
  <img src="/images/nvim-editor.webp" width="1530" height="1004" alt="Neovim with a file tree on the left and a VHDL state machine for a UART transmitter on the right">
</figure>

## The editor knows the language

A language server called `vhdl_ls` reads the whole project. I can jump to where a signal is defined, rename it everywhere, and see mistakes before I compile. A style checker, VSG, adds its own remarks next to the code.

<figure class="shot">
  <img src="/images/nvim-lint.webp" width="1170" height="584" loading="lazy" alt="VHDL code with style remarks shown at the end of four lines">
</figure>

Names get a colour from their prefix. States, constants, generics and types each look different, so the eye finds them without reading.

## One key for each step

The loop of editing, compiling and simulating runs hundreds of times, so it should cost nothing:

- `F5` compiles the file I'm in.
- `F6` opens its testbench in the simulator.
- `F7` runs the same testbench without the window.

Hold Shift and the same keys use Riviera-PRO instead of ModelSim. The testbench is found by name: `foo.vhd` belongs to `tb_foo.vhd`.

## Keep it quick

A slow editor is worse than a plain one. VSG takes about 3 seconds on a 2,600-line file, so it only runs when the text has changed. Plugins load when they are needed, and not before.

It's all [on GitHub](https://github.com/miladi75/nvim), with a built-in Vim course for anyone who wants to try. Back up your own config first, because it replaces it.
