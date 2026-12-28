---
title: Aiming a beam without moving anything
description: Line up a row of small sound sources, delay each one a little, and the sound turns. Drag the slider to see it.
topic: Signals
icon: broadcast
tone: sky
date: 2026-12-28 10:30:00 +0100
cover: beam
---
A sonar has to look in different directions. You could put it on a motor. Or you could leave it still and use time instead.

Take a row of small sound sources. If they all fire together, the waves line up and travel straight ahead. If each one fires slightly after its neighbour, the waves line up at an angle. The beam has turned, and nothing moved.

{% include figures/beam.html %}

The yellow bars show how long each element waits. When the elements sit half a wavelength apart, the delay from one to the next is half the sine of the angle, measured in wave periods.

This was the subject of my master's thesis: a multi-channel ultrasound pulser with beamforming in an FPGA.

## Why an FPGA fits so well

Every channel needs its own delay, and all of them have to run off the same clock. That is what an FPGA does naturally: many small things in parallel, in step.

Here is an example. At 200 kHz, one period lasts 5 microseconds. Steering 10 degrees takes a delay of about 434 nanoseconds between neighbours. With a 100 MHz clock you can place each edge to the nearest 10 nanoseconds, so it is never more than 5 nanoseconds off. That is a thousandth of a period.

## The sound that goes the wrong way

A real beam is never perfectly clean. Some of the sound leaks out to the sides, in what are called side lobes. A strong echo from the side can then look like a weak one from straight ahead.

You can calm the side lobes by driving the outer elements more softly than the middle ones. It isn't free:

{% include figures/pattern.html %}

With 16 elements and equal weights, the beam is 6.4 degrees wide and the strongest side lobe is 13 dB below the peak. With Hamming weights the side lobes drop to 39 dB below, but the beam grows to 9.7 degrees.

So you choose. Do you want to see sharply, or do you want to be sure of what you see? The model I used to compare the options is [on GitHub](https://github.com/miladi75/TFE4580_Tx_Ultrasound_Pulser).
