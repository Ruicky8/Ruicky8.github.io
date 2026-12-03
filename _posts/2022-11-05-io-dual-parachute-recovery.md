---
layout: post
title: IO - dual parachutes and a rewrite under pressure
date: 2022-11-05 12:00:00
description: "Rewriting IO's dual-stage recovery FSM on ATSAME5x: drogue/main detonators, barometric altitude, and telemetry rate control"
categories: BiSKY-Team
thumbnail: assets/blog/IO/sponsors_thumb.jpg
_styles: |
  .post-content {
    text-align: justify;
  }
  .post-content .io-fuselage {
    max-width: 220px;
    margin-left: auto;
    margin-right: auto;
  }
  .post-content .youtube-embed {
    position: relative;
    display: block;
    width: 100%;
    max-width: 100%;
    aspect-ratio: 16 / 9;
    margin: 1.25rem auto;
  }
  .post-content .youtube-embed iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
  .post-content .instagram-media {
    margin-left: auto !important;
    margin-right: auto !important;
  }
---

[IO](https://www.biskyteam.com/io/) was one of BiSKY Teamâ€™s recovery testbeds: a rocket that taught us how to bring vehicles home in one piece. The flight that mattered most for me was the second one, on 5 November 2022: two parachutes, a rewritten flight state machine, and a landing close enough to the pad that the whole dual-stage idea suddenly felt real. From then on, going higher looked possible: fall fast and controlled under a small chute, then open the big one near the ground.

## What IO is

<div class="row align-items-center mt-3 mb-3">
    <div class="col-md-3 col-lg-3 mb-3 mb-md-0">
        <div class="io-fuselage">
            {% include figure.liquid loading="eager" path="assets/blog/IO/sponsors.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
        </div>
        <div class="caption">
            IOâ€™s fuselage covered in sponsor logos.
        </div>
    </div>
    <div class="col-md-9 col-lg-9">
        <p>
            IO was designed entirely by the team in the second half of 2021, except for a commercial solid motor. It is roughly 170 cm tall and 16 cm in diameter, with a threaded-bar internal structure and floors at different heights, an aluminum fuselage, and a glass-fiber nose cone made by team members. It shared that era and goal with GanÃ­medes (proving parachute recovery), but this post is about IO; GanÃ­medes deserves its own write-up.
        </p>
    </div>
</div>

## First flight: ground stack, not glory

IO flew about two weeks after GanÃ­medes, on 12 March 2022. It reached roughly 460 m, deployed a single parachute, and came back in one piece in good shape. That confirmed the recovery system worked. My role on that flight was lighter: I was testing the ground interface we already had (Grafana, a database, and some Java) and making small visual changes rather than reinventing the stack.

I did add a datalogger outside Grafana so we could drop a CSV right after the launch and open a simple visualizer without fighting the live dashboard. Also, to make that possible, I wrote new firmware for the ground station so we could reliably recover the telemetry stream. Grafana itself showed flight telemetry: barometer altitude, GPS, IMU, subsystem states, and the onboard state machine. The catch, which we fixed properly later, was that the path was never really â€œliveâ€: a custom ground-station PCB, into a PC, into a database, then Grafana polling that database in a loop.

<div class="youtube-embed rounded z-depth-1">
<iframe src="https://www.youtube.com/embed/8qC2PClkw7Q" title="IO launch compilation" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
</div>
<div class="caption">
    Launch compilation from the IO campaign (BiSKY Team on YouTube).
</div>

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/IO/back_logo.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    The back of our BiSKY Team sweater. With IO in the back.
</div>

## IO V2: Why two parachutes

After those first flights, we needed a different recovery profile: a smaller parachute at apogee, then a larger one closer to the ground. The point was to shrink the landing footprint, essential if you want to fly higher without walking kilometers to find the rocket. That dual-stage approach is what IOâ€™s second flight was built to prove.

## Rewriting the flight software

For the November flight I owned a full rewrite of the onboard flight state machine, bare-metal on the **ATSAME5x**. The previous machine was built for a single parachute and a lot of unnecessary intermediate steps logic. Dual-stage recovery needed a different structure, so I tore that out and rebuilt the flight path around two detonator events instead of one.

### From one chute to two

The old codebase separated â€œstate checksâ€ from â€œactionâ€ handlers, which made the code harder to maintain and more error-prone. This approach created too much overhead and made it inflexible to add or evolve recovery logic. For the dual-parachute upgrade, we restructured everything around a single, central state machine dispatcher, with every state represented as its own function. This not only made state transitions direct and clear, crucial when debugging under pressure or making late changes, but also simplified future modifications.

Just as importantly, the old flight sequence only considered a single recovery event. Adding a second parachute forced us to rethink the entire process. Now, we needed distinct events: a drogue chute to slow descent at apogee, and then (much lower) the main chute for final landing. To do this, we had to track flight with more sophistication, especially by using different sensors to continually estimate altitude throughout descent. Only after the rocket had dropped below a target heightâ€”calculated live from pressure dataâ€”would the main parachute deploy. So, the new sequence became:

This new approach let each stage fire when truly needed, with the state machine evolving responsively based on live velocity and altitude estimates, rather than simple timers or single-trigger events. The result: a clean, maintainable architecture and a dual-stage recovery timeline that worked reliably during the actual flight.

### Sensing, thresholds, and when things fire

Takeoff detection remained IMU-based. Once takeoff was detected, I increased the telemetry transmission rate to provide more frequent updates during flight, while keeping a lower rate before launch to reduce battery consumption.

Apogee was no longer â€œfire everything.â€ In `flight`, we watched vertical velocity until it crossed near zero, then triggered the `apogee` state, logged altitude, and only then entered drogue deploy. Then, only after our altitude prediction fell below a deploy height (which was set after many simulations at 250 meters), the main parachute was deployed.

Altitude itself had to become a continuous input, not a one-shot estimate at the end. When the electronics where turned on we averaged reference pressure and temperature over multiple samples. During flight a repeating timer recomputed altitude from the international barometric formula. That stream is what gated the main parachute.

Landing detection required low absolute velocity on all three axes. After that, a delayed timer dropped telemetry back to low rate, stopped the altitude timer, and handed off to the post-flight buzzer path. We the rocket landed our electronics beeped digit-by-digit the reached altitude, which was a funny thing to implement.

### Launch day

And with that, launch day was arriving. It was stressful, thinking something could be wrong. And it was; I literally dreamt about the failure, came in the next day, found a bad check on a state change, and fixed it. After that, the campaign clicked.

On 5 November the flight went as planned. Both stages did their job, and IO landed less than 50 meters from the launch point, exactly the footprint reduction we were chasing. After all the nights in the state machine, that felt glorious.

<div class="d-flex justify-content-center my-3">
    <blockquote
        class="instagram-media"
        data-instgrm-permalink="https://www.instagram.com/reel/ClHWtWAo6lf/?utm_source=ig_embed&amp;utm_campaign=loading"
        data-instgrm-version="14"
        style="background:#FFF; border:0; border-radius:3px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin: 1px; max-width:540px; min-width:326px; padding:0; width:99.375%;"
    >
        <a href="https://www.instagram.com/reel/ClHWtWAo6lf/" target="_blank" rel="noopener noreferrer">View this post on Instagram</a>
    </blockquote>
</div>
<script async src="https://www.instagram.com/embed.js"></script>
<div class="caption">
    Second IO launch (5 November 2022), dual-stage recovery, from BiSKY Teamâ€™s Instagram.
</div>

IOâ€™s first flight was me learning the ground stack: Grafana, the database path, Ground Station firmware, CSV. The second was me owning the flight computerâ€™s brain: rip a single-chute FSM, ship a dual-stage machine with barometric main deploy, detonator channeling, and telemetry rate control, then watch it work in the field. That is the step that made higher flights feel reachable for the team.

More on the rocket: [biskyteam.com/io](https://www.biskyteam.com/io/).
