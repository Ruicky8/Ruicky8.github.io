---
layout: post
title: BMO - a desk console from a 3.5 inch screen
date: 2026-09-18 12:00:00
description: "Building a small Game Boy like BMO for the desk"
categories: Robotics
thumbnail: assets/blog/bmo/thumbnail.jpg
_styles: |
  .post-content {
    text-align: justify;
  }
  .post-content .bmo-portrait-video {
    max-width: 360px;
    margin: 1.25rem auto;
  }
---

I found a [DIY BMO from Adventure Time](https://www.youtube.com/watch?v=l5ggH-YhuAw) that runs an LLM on a Raspberry Pi, with a hardware accelerator, a microphone, and a speaker. The concept was great, but I did not want that AI desktop companion. I wanted a small, cute BMO on my office desk: satisfying buttons, a few simple games, and the feel of a good old Game Boy. 

The chosen size followed a cheap 3.5 inch TFT. Everything else folded around that panel. Inside is an STM32F411 Black Pill, seven buttons, and a USB-C on the backplate that feeds the board directly. No battery, no mic, no speaker. It sits on the desk as decoration most of the time. When it is on, it shows a face, a menu, Flappy Bird, Snake, Breakout, Space Invaders, and a small uptime dashboard.

## Time, and what was actually hard

I barely knew CAD and still rushed the shell in a couple of weeks, mostly because I was motivated. Soldering and fitting the hardware took about the same, but those weeks overlapped a lot: print, mount, tweak, print again. Then the fun part for me was over, and the project stalled. Coding after an eight-hour shift is a hard sell on a random afternoon. Six months later I finally sat down anyway, and the firmware was done before dinner.

## Fusion, one file at a time (of one file)

I modeled the shell in Fusion 360 as a single multi-body project. I had seen that approach online and wanted to avoid a folder of part files plus an assembly. On this build it was a bad call. The file froze the machine when I added geometry. Parametric rebuilds broke often enough that going back was not a clean undo. 

From then on, one file per part, then an assembly, is what I do. This BMO never got that rewrite. The slow multi-body file is what remains up till today.

## Printing the click

BMO's shell was successfully printed, and did not need any more rounds. The buttons, instead, took about five to ten iterations per button. Four PLA parts cover seven switches, and each of the seven zones had to be tuned on its own. These four parts where button caps that where placed between each tactile switch and the front plate, making sure they were loose enough so that the click still belonged to the switch.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/bmo/painting.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    BMO prints being painted, before final assembly.
</div>

Fitting the electronics was a separate problem. I pulled the TFT and MCU meshes from GrabCAD and designed around them: screwed mounts for the screen and the Black Pill. The button boards were the headache. I mounted bays for those boards to the sides of the shell with heat inserts, so the back could stay open and I could still reach the wiring. That choice made the structure soft in the wrong place. When you press a button, the force is perpendicular to the screws. The bay bends, the cap moves back, and the switch either never clicks or clicks with a dead feel.

The fix was not clever. I fine-tuned each button cap until that zone clicked. When every button finally felt right, those caps were done for me. There is plenty of room for a better layout next time. For this BMO, that was enough.

Apart from that, the shell halves themselves, and have sleeve-type press fits, so I can open the unit without breaking anything. These design fitted the room I had, I would prefer not having to use that geometry again, because the tongues where quite weak, and could be broken if not manipulated carefully. Nowadays, for other designs I try to use other types of press fits, or twist locks whenever possible.

## Wiring the Black Pill

The TFT is an LI9486 on an 8-bit parallel bus to the Black Pill. Each of the seven buttons is a single GPIO with the internal pull-up enabled. Power is USB-C on the backplate straight into the MCU; there is no battery path in between.

Everything is joined with hand-crimped Dupont jumpers. That is fine on the workbench and annoying in a case you keep opening... Plugs work loose, and I spent an afternoon on a â€œdeadâ€ screen before I found one bad crimp on a display data wire. After that, a white screen always meant bad wiring, not bad firmware.

A custom PCB would clean up the mess, but mistakes are easier to fix on perfboard than on a fabricated board, where you wait for another order. Next time I would skip one big board and use a small breakout for each partâ€”the display, the buttons, the MCUâ€”with JST between them, and only use loose jumpers where the shell shape leaves no other option.

## Firmware: touch only the pixels that move

The firmware is baremetal C on the STM32F4, no RTOS. The main loop is a mode switch: home, menu, dashboard, four games. To move to the games menu, you have to click the big circle button, and the triangle returns home from anywhere. Small circle backs out of a game. 

The redraw rule is the same everywhere: do not send pixels that did not change. On the home face, "Press" is drawn once. The red circle pulses between smaller and bigger radius. The image patch under it is restored only when the new radius is smaller than the last one. When the circle grows, the new fill covers the old one.

Flappy Bird was the tight case. A full pipe sprite was too much for the bus, so a pipe is two 3 px lines, not a filled column. To optimize the moving bird, we only restore the sky behind it, and we blit one PNG frame on top of it (flapping up, mid or down). Same approach with the rest of the updates, the "pipes" and the score. For the rest of the games, this approach was reused, even though the animations where much simpler, and they run much smoother.

<div class="bmo-portrait-video">
    {% include video.liquid path="/assets/blog/bmo/bmo_final.mp4" class="img-fluid rounded z-depth-1 w-100" controls=true cache_bust=true %}
</div>
<div class="caption">
    A little view of the CAD and then a showcase of the final version of BMO.
</div>
