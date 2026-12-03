---
layout: post
title: Hermes - supersonic flight and the ground station we finally shipped
date: 2023-12-26 12:00:00
description: BiSKY Team's first supersonic rocket at San Gregorio, wireless launch from the rail, and the ground station that Atlas only started
categories: BiSKY-Team
thumbnail: assets/blog/hermes/control_zone.jpg
_styles: |
  .post-content {
    text-align: justify;
  }
  .post-content .hermes-launch-block {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
  }
  .post-content .hermes-launch-block .caption {
    margin-top: 0.75rem;
    text-align: center;
    width: 100%;
  }
  /* Portrait slot for a 3:2 landscape photo rotated 90Â° */
  .post-content .hermes-launch {
    position: relative;
    width: 100%;
    max-width: 320px;
    aspect-ratio: 2 / 3;
    margin: 0 auto;
  }
  .post-content .hermes-launch figure {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 150%;
    margin: 0;
    transform: translate(-50%, -50%) rotate(90deg);
    transform-origin: center center;
  }
  .post-content .hermes-launch img {
    image-orientation: none;
    width: 100% !important;
    height: auto !important;
    max-width: none;
    max-height: none;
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
---

[Hermes](https://www.biskyteam.com/hermes/) was BiSKY Teamâ€™s first supersonic rocket: the flight where we finally crossed Mach 1 and checked that new team-built subsystems still behaved once subsonic assumptions where left. Design started in August 2023, after studying that regime and what can go wrong there. We flew it on 26 December from San Gregorio in Zaragoza, from the same place Charlie was launched a year before.

## The rocket

<div class="row align-items-center mt-3 mb-3">
    <div class="col-md-3 col-lg-3 mb-3 mb-md-0">
        <div class="hermes-launch-block">
            <div class="hermes-launch">
                {% include figure.liquid loading="eager" path="assets/blog/hermes/hermes_launch_rail.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
            </div>
            <div class="caption">
                Hermes on the launch rail, ready to go.
            </div>
        </div>
    </div>
    <div class="col-md-9 col-lg-9">
        <p>
            Hermes was aimed at about 4.5 km. It is 1.8 m tall and 10 cm in diameter, modular like Atlas, with a carbon-fiber fuselage. Supersonic flight changes the aerodynamics in ways subsonic tests do not show; the point was to learn that regime and fly new team-built subsystems there.
        </p>
        <p>
            Operations on the day went smoothly: three hours from arrival to ready, launch at 12:30. Navigation and data logging worked and gave us the flight profile we needed. The rocket hit the expected peak speed and went supersonic on telemetry. From the control zone we never heard a boom that day: Hermes is not a large vehicle, and we were too far from the pad. We had not really thought about how quiet Mach 1 can feel at that distance. The flight ended early because of a failure, but most of the objectives were still met, and after a big analysis of the outcome, the next vehicles fixed the problems Hermes had.
        </p>
    </div>
</div>

On recovery, we had been deploying parachutes through a lateral hatch on the airframe. After Hermes we did not have enough confidence in that design; we treated it as a likely part of what went wrong and dropped it. From then on we separated modules instead of opening a hatch.

<div class="youtube-embed rounded z-depth-1">
<iframe src="https://www.youtube.com/embed/4ZCtepE7PCg" title="Hermes launch" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
</div>
<div class="caption">
    Hermes launch (BiSKY Team on YouTube).
</div>

## Ground station

For me, Hermes was about proving the stack could handle a supersonic campaign and finishing the ground station we had been building since Atlas. That station finally arrived: an interface, the networks between services, and a new way to launch without running wires to the rail.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/hermes/antenna.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    Setting up the wireless link to the launch rail for telemetry and launch command.
</div>

We could arm and fly from the control zone with the case and screens in one place instead of a tangle of cables at the pad.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/hermes/control_zone.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    The control zone at San Gregorio, with the ground station we had been working toward.
</div>

Hermes opened the door for what comes next on supersonic rockets. The ground side is the piece I care about most from this flight: wireless launch, the station in the field, and a path that started on Atlas and landed here.

More on the rocket: [biskyteam.com/hermes](https://www.biskyteam.com/hermes/).
