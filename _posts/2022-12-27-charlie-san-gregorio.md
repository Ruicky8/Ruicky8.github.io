---
layout: post
title: Charlie - bigger rocket, faster telemetry, and a no-go landing
date: 2022-12-27 12:00:00
description: Launching Charlie with the Spanish Army at San Gregorio after a four-launch year, replacing Grafana on the ground station, and waiting for the rocket to come back from a no-go zone
categories: BiSKY-Team
thumbnail: assets/blog/charlie/charlie_launch_thumb.jpg
_styles: |
  .post-content {
    text-align: justify;
  }
  .post-content .charlie-launch {
    max-width: 220px;
    margin-left: auto;
    margin-right: auto;
  }
---

[Charlie](https://www.biskyteam.com/charlie/) was BiSKY Teamâ€™s biggest rocket, and the largest and heaviest launched by a national student rocketry team in Spain. It flew on 27 December 2022 from the San Gregorio training area in Zaragoza, our first launch with the Spanish Army. Getting there was a project on its own: making contact with the Army, securing the legal permits, and meeting every requirement they set for flying on that range. The [University of the Basque Country covered the flight](https://www.ehu.eus/es/web/campusa/-/bisky-team-nuevo-exito).

## Four launches in one year

2022 was four flights of three rockets: Ganimedes, Io, Io again in November with the dual-parachute rewrite, then Charlie in December with the Army. That doubled the teamâ€™s total launch count in twelve months. On paper it looks like a good year. In practice there was almost no gap: finish a flight, look at what broke, pack for the next one. Charlie was the biggest of them, on a range we had never used, while we were still ripping out the old ground stack.

## The rocket

<div class="row align-items-center mt-3 mb-3">
    <div class="col-md-3 col-lg-3 mb-3 mb-md-0">
        <div class="charlie-launch">
            {% include figure.liquid loading="eager" path="assets/blog/charlie/charlie_launch.jpeg" class="img-fluid rounded z-depth-1" zoomable=true %}
        </div>
        <div class="caption">
            Charlie on the launch rail at San Gregorio.
        </div>
    </div>
    <div class="col-md-9 col-lg-9">
        <p>
            Charlie is 3.2 m tall with a 50 kg liftoff mass, and it flew on one of the most powerful commercial solid motors on the market. It reached 3700 m, a new altitude record for the team, and went past 1000 km/h. After apogee it came down under the dual-parachute system we had proven on Io: a smaller chute first, then a larger one, and it landed in one piece a few minutes later.
        </p>
        <p>
            The nose cone was glass fiber, made by the team. Avionics commanded the flight and downlinked sensor data. Fins kept it stable on the way up. Recovery was not an experiment this time; it was the Io two-stage system, taken to a rocket that went almost an order of magnitude higher than that first Io flight. That was the point of the November rewrite: Charlie is what you do once you trust the chutes.
        </p>
    </div>
</div>

San Gregorio was a different pad from the ones we were used to. Hills, Army range, winter light, and a lot more people in uniform than students. The rocket on the rail looks almost modest against that sky. It did not feel modest from the table.

## Ground station work

My job was the visual interface and the visualization stack on the ground. The older path (custom ground-station PCB, into a PC, into a database, Grafana polling that database) had already shown its limits on Io: it worked, but it was not really live. For Charlie we wanted Grafana out of the loop so latency and reliability would be better. Less waiting on a dashboard cycle, more of a direct path from telemetry to the screens.

To hold that together we wired the ground-station pieces with ZeroMQ. The UI, the ingest, the logging, the bits that had to stay in sync: they talked to each other over ZMQ instead of hoping a shared database would be enough. That was the first time the ground station felt like a set of services instead of a pile of programs that happened to share a table.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/charlie/ground_station.jpeg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    At the ground station after we had mounted it, waiting on the flight.
</div>

We also tried a recovery protocol for a no-go landing: if the rocket came down somewhere we could not walk, pull the data off it with a drone. On a range like San Gregorio that was not a hypothetical. We did not finish it in time, and we never used it. The flight still happened. The protocol stayed as a lesson for the next campaign: the idea was right, the calendar was not. Years later that gap is exactly what [Vulture]({% post_url 2026-09-02-vulture-vtol-recovery %}) is built to close.

## After the flight

The rocket did land in a no-go zone. We could not recover it ourselves; we had to wait for the Army to bring it back. Dual chutes had done their job. The airframe was in one piece. Getting it home was someone elseâ€™s job that day, which is a strange feeling after a year of treating recovery as the whole point.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/charlie/post_launch.jpeg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    Talking through the landing zone with the military after the flight.
</div>

That conversation after the flight (coordinates, where it came down, what we were allowed to do) is the part of Charlie I remember as clearly as the apogee number. You spend months on the interface so you can see height, GPS, IMU, machine state. Then the rocket lands somewhere you cannot go, and the useful next step is talking to the people who can.

Charlie was still a lot of fun. I got to push the interface further, tighten the telemetry path, and put ZMQ under the ground station. The drone recovery idea stayed on the table for later. The year around it was the stressful part: four launches, a new range, a bigger vehicle, and a ground stack we were rewriting while packing the van. The team photo below is from after that â€œsuccessfulâ€ launch: the rocket had flown, the record was ours, and we were still waiting on the Army for the hardware.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/charlie/teampic.jpeg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    The team after the launch at San Gregorio.
</div>

More on the rocket: [biskyteam.com/charlie](https://www.biskyteam.com/charlie/).
