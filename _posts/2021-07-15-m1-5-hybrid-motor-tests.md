---
layout: post
title: Controlling M1.5 - hybrid motor test campaign at BiSKY Team
date: 2021-07-15 12:00:00
description: Building the ground control UI and running N2Oâ€“paraffin hot-fire trials for BiSKY Team's M1.5 hybrid motor
categories: BiSKY-Team
thumbnail: assets/blog/m1_5/KSC08092.jpg
_styles: |
  .post-content {
    text-align: justify;
  }
---

In the summer of 2021, as a member of BiSKY Team, we conducted an exhaustive hot-fire campaing for [M1.5](https://www.biskyteam.com/m1-5/), our lastest motor at the time and the next iteration of M1.

## From M1 to M1.5

[M1](https://www.biskyteam.com/m1/) was first fired in September 2019, making it the first hybrid motor designed by BiSKY Team, and the first ever fired by a student team in Spain. That campaign taught us how to design and build a rocket motor, and how paraffin combustion behaves once you leave the simulation spreadsheet and hit the test stand. M1 was reused across many runs because each firing gave us data we could not get any other way.

M1.5 took those lessons and pushed efficiency for the places the earlier tests had exposed. It also moved toward spark plug ignition instead of relying only on pyrotechnics, with the longer-term goal of re-ignition in flight. In practice, during our campaign we still needed help from an ematch for reliable ignition; the spark plug was in the loop, but getting a clean light without pyrotechnic assist was harder than expected. After the prep work, M1.5 was fired multiple times over the summer.

## The experiment setup

M1.5 is an Nâ‚‚Oâ€“paraffin hybrid. During ground operations, we controlled the hardware using relays: oxidizer paths, ignition, and related actuators. One of the things we spent time on was ignition sequencing, trying to light with gas and sparks, then opening further oxidizer valves. I remember a main and a secondary Nâ‚‚O path, although the exact plumbing details are fuzzy years later. What mattered in the end was commanding each action at the right time and in the correct sequence.

The campaign was an iterative process: we would configure the system, run a sequence, analyse the results, make adjustments, and test again. With each iteration, we refined the sequence until the motor performed as intended.

## Ground control software

The part of M1.5 I was responsible for was the ground-control software: the application an operator (myself) used to communicate with the test stand and turn a firing procedure into a reproducible sequence of commands.

Looking back, the interesting part was the small software stack behind it. The system was split across two machines and several layers. A Python/Tkinter application on a laptop provided the operator interface, while a Raspberry Pi near the motor acted as the bridge between the software and the physical electronics. The laptop communicated with the Pi over TCP rather than directly accessing the GPIO hardware, leaving the Pi responsible for interacting with the test stand.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.liquid loading="eager" path="assets/blog/m1_5/KSC08092.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
</div>
<div class="caption">
    The control table during the M1.5 campaign, operator station.
</div>

The desktop application used Tkinter for the GUI and ZeroMQ for communication. The Raspberry Pi exposed a ZeroMQ endpoint, and the application connected to it using a REQ socket. Every hardware action followed the same basic request/reply pattern: the GUI sent a command to the Pi, the Pi processed the command and interacted with the hardware, and the application waited for a response to verify everything was working as intended. This was particularly useful for the sequence runner, because the software could treat communication with the test stand as a series of discrete transactions reather than simply firing messages into the network and hoping everything worked. The stack had to be agnostic to the controller, in this case the Raspberry Pi, and also the network. Apart from that, we needed security so the connection state was always propagated, preventing communications when the application was considered itself disconnected.

I structured the application into separate components using a small object-oriented hierarchy. The GUI handled operator input, while a command layer handled how actions were represented and communicated to the Raspberry Pi. On top of this, the application supported manual control and automated sequences using the same underlying communication mechanism. This separation made the system easier to extend and, for me, was an important step in learning how to structure a larger software project.

The most interesting part was the sequence system. Instead of implementing a firing procedure as hard-coded Python instructions, I represented it as an ordered list of actions. Each entry was either a command or a timeout, allowing a sequence to describe both hardware operations and the delays between them. Sequences could be assembled, reordered and modified directly from the GUI without changing the source code. During execution, commands were sent through the same request/reply layer used for manual control, while timeout entries paused execution for the specified duration. In effect, the firing procedure became a small, editable description of the test rather than something embedded directly in the program.

I also added persistence so sequences could be named, saved locally and loaded again later. Every executed sequence was recorded in a history file with a timestamp, commands and delays. This became useful during the campaign: when timings or ignition procedures changed, we had a basic record of what the software had actually been instructed to execute.

The sequence data was also connected to the analysis workflow through the Google Sheets API. Completed sequences could be uploaded to a shared spreadsheet, where the software converted the commands and timeout values into a simple timing representation for the different channels. By accumulating the delays between commands, it could determine when the main, secondary, propellant and ignition channels changed state and represent those intervals as a visual timeline. This effectively connected the procedure used to control the test with its experimental record.

There were plenty of imperfections. This was my first substantial project, built for a student rocket test campaign rather than as production software. ZeroMQ's synchronous request/reply model meant the program could block while waiting for responses or during timeouts. The sequence format was also deliberately simple, using text rather than a structured database, which was sufficient at the time. The Google Sheets integration was added as the campaign evolved, and the time constraints inevitably resulted in some spaghetti code.

Despite those limitations, the architecture was enough to turn what could have been a collection of ad-hoc button presses into a repeatable control workflow. The laptop provided the interface, Python the application logic, ZeroMQ the communication layer, the Raspberry Pi the hardware boundary, and the electronics the final translation into physical actions.

The biggest lesson for me was that the difficult part was not making a button send a command. It was keeping several layers of software and hardware coordinated while the system was being used for a real experimental campaign.

## What a trial looked like

A typical run was not glamorous. We armed the system, stepped through the commanded cycle, watched pressures and flame (and whatever else we could see from the table), then shut down and compared notes. Failures and partial lights were part of the process; they were how we learned which valve timing or ignition approach actually worked on this hardware. The video below is one of the firings from that summer, the payoff of a lot of quiet debugging.

<div class="row mt-3">
    <div class="col-12">
        {% include video.liquid path="/assets/blog/m1_5/C0012_1.mp4" class="img-fluid rounded z-depth-1 w-100" controls=true %}
    </div>
</div>
<div class="caption">
    M1.5 firing during the summer 2021 test campaign.
</div>

## Looking back

M1.5 was my first big project on the team. UI, remote actuation, messy interlocks, and the discipline of iterating on a live test stand. Even though it was not a perfect program, it taught me a lot about working effectively as part of a team.

More on the motor itself (from the teamâ€™s project page): [biskyteam.com/m1-5](https://www.biskyteam.com/m1-5/).
