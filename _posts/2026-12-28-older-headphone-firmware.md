---
title: Giving my headphones their old firmware back
description: An update made the noise cancelling worse at low frequencies. Going back took a laptop, a phone and a small detour.
topic: Taking things apart
icon: headphones
tone: coral
cover: headphones
date: 2026-12-28 10:10:00 +0100
---
My Sony WH-1000XM6 headphones were on firmware 3.1.5. That version cancels low rumble, below about 150 Hz, [less well than 3.0.0 did](https://www.loudnwireless.com/blog/even-better-now-sony-wh-1000xm6-firmware-315-gmap-update). The app only goes forwards. I wanted to go back.

## Who tells the headphones what to install?

The headphones never talk to the internet themselves. The app on the phone asks Sony's server if there is an update, downloads the file, and sends it over Bluetooth.

So the place to step in is between the app and the server:

1. The phone sends its web traffic through my computer.
2. When the app asks for updates, a small program called [MDR Proxy](https://github.com/lzghzr/MDR_Proxy) answers in Sony's place. It offers Sony's own 3.0.0 file.
3. The app normally rejects an answer that isn't from Sony. A patched copy of the app also accepts the one from my computer.
4. The headphones receive the file like any other update.

The firmware itself is never changed. It is Sony's original file, and the headphones check its signature before installing it.

## Did it work?

Yes, on 18 October 2026, with Ubuntu and a Galaxy S24 Ultra. The app may say that the update failed even when it worked, so check the version number instead.

## Before you try it

This can break your headphones. The risky moment is the installation itself: don't press anything, and don't let the battery run out. It worked for me, and I can't promise more than that.

You also lose what 3.1.5 added, such as the low-latency mode for games. The patched app trusts a key made on your computer, so go back to the official app when you're done.

The [full guide and the scripts](https://github.com/miladi75/Sony-WH-1000XM6-Firmware-Downgrade) are on GitHub.
