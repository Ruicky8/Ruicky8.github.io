---
layout: post
title: Atlas - a modular test platform and ground station v2
date: 2023-07-15 12:00:00
description: Flying Atlas as a high-cadence test rocket, and starting the next-generation ground station that we finished on Hermes
categories: BiSKY-Team
thumbnail: assets/blog/atlas/mounting_thumb.jpg
_styles: |
  .post-content {
    text-align: justify;
  }
  .post-content .atlas-launch {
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
  .post-content .atlas-figure-block {
    margin: 1.25rem 0;
  }
  .post-content .atlas-figure-block .caption {
    margin-top: 0.75rem;
    text-align: center;
  }
  /* Portrait slot for a 3:2 landscape photo rotated -90Â° */
  .post-content .atlas-figure-fix {
    position: relative;
    width: 100%;
    max-width: min(520px, 85vw);
    aspect-ratio: 2 / 3;
    margin: 0 auto;
  }
  .post-content .atlas-figure-fix figure {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 150%;
    margin: 0;
    transform: translate(-50%, -50%) rotate(-90deg);
    transform-origin: center center;
  }
  .post-content .atlas-figure-fix img {
    image-orientation: none;
    width: 100% !important;
    height: auto !important;
    max-width: none;
    max-height: none;
  }
---

[Atlas](https://www.biskyteam.com/atlas/) is BiSKY Teamâ€™s small-to-medium test platform: designed for a high cadence of flights, not a one-shot showcase. Design started in late 2022, and Atlas flew three times.

## A rocket built to fly again

<div class="row align-items-center mt-3 mb-3">
    <div class="col-md-3 col-lg-3 mb-3 mb-md-0">
        <div class="atlas-launch">
            {% include figure.liquid loading="eager" path="assets/blog/atlas/atlas_launch.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
        </div>
        <div class="caption">
            Atlas on the launch rail.
        </div>
    </div>
    <div class="col-md-9 col-lg-9">
        <p>
            Atlas is about 1.8 m tall and 10 cm in diameter. The important part is the modular construction: easy to handle, easy to transport, and simple to assemble on site. New modules can be added to a rocket that already exists, so the same airframe can carry new electronics, stabilization and guidance work, or small experiments. That is what makes it a test platform with a high flight rate.
        </p>
        <p>
            Size and power were kept inside limits so it tops out around 2 km. The nose cone and fins were made in composites by the team, the fuselage is carbon fiber, and the electronics were the same family we had already flown on earlier rockets.
        </p>
    </div>
</div>

In July 2023 Atlas reached 2197 m apogee, 760 km/h, and 12 G. The team later planned another flight with a new recovery system from Aerodynamics & Recovery, to check that it still worked after flying.

<div class="youtube-embed rounded z-depth-1">
<iframe src="https://www.youtube.com/embed/J5ENnMidtr0" title="Atlas launch" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
</div>
<div class="caption">
    Atlas launch (BiSKY Team on YouTube).
</div>

The third flight was Atlas V2, on 1 June 2024, with some fuselage changes. This is the live stream from that launch, starting at the T-0 window:

<div class="youtube-embed rounded z-depth-1">
<iframe src="https://www.youtube.com/embed/gOjqbah8oM4?start=9540" title="Atlas V2 live launch" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
</div>
<div class="caption">
    Atlas V2, 1 June 2024, from the live stream at 02:39:00.
</div>

## Ground station v2

My work on Atlas was the next ground system. We started a v2 station with a simple post-landing screen: a QR with the coordinates, max altitude, flight-machine state, detonator state, and the other numbers you actually want once the rocket is on the ground.

<div class="atlas-figure-block">
    <div class="atlas-figure-fix">
        {% include figure.liquid loading="eager" path="assets/blog/atlas/mounting.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
    <div class="caption">
        Mounting the electronics bay into Atlas, with a teammate.
    </div>
</div>

We were also working towards a proper ground station: a self-contained case with three monitors and everything needed to plug in and support a launch. We did not have enough time to finish the full setup for this launch, so it first flew on the next rocket, Hermes. That was the beginning of the ground-station stack that we would continue developing afterwards.

<div class="atlas-figure-block">
    <div class="atlas-figure-fix">
        {% include figure.liquid loading="eager" path="assets/blog/atlas/sponsors.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
    <div class="caption">
        The back of our polo, with the sponsor lineup from that campaign.
    </div>
</div>

More on the rocket: [biskyteam.com/atlas](https://www.biskyteam.com/atlas/).
