---
layout: post
title: Vulture - a VTOL recovery drone for BiSKY Team
date: 2026-09-02 12:00:00
description: "Project managing and building Vulture, a fixed-wing VTOL to chase rockets after apogee, film the descent, and help recover airframes and data"
categories: BiSKY-Team
thumbnail: assets/blog/vulture/vulture_thumb.jpg
_styles: |
  .post-content {
    text-align: justify;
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
  .post-content .vulture-wiring-row figure {
    margin-bottom: 0;
  }
  .post-content .vulture-wiring-row .caption {
    margin-top: 0.5rem;
  }
---

Vulture is my last project as a BiSKY Team member, and one where I acted as project manager apart from wiring and writing the flight firmware. The goal was simple to say and hard to build: a drone that can leave the pad when the rocket reports apogee, fly to the GPS position from telemetry, loiter while the airframe comes down, film the descent, and help us find both the rocket and its data.

The platform is a fixed-wing glider with VTOL conversion: vertical takeoff and landing where we have no runway, efficient winged flight for endurance once we are chasing the rocket.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/vulture/vulture_overview.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    Vulture airframe after printing and priming: Stallion VTOL geometry, 1340 mm span.
</div>

## Why we needed it

Finding rockets after landing has been a recurring failure mode for the team, even when GPS coordinates exist.

At Dima the terrain is mountainous and full of trees. Atlas once ended in a canopy; knowing roughly where it was did not mean you could walk to it. At San Gregorio, [Charlie]({% post_url 2022-12-27-charlie-san-gregorio %}) landed inside a no-go zone used for explosive tests. We waited months for the Army to bring the airframe back. On that campaign we already wanted a drone recovery protocol for exactly this case, and we did not finish it in time. Vulture is the project that comes back to fix that gap: a recovery UAV with live video and a path to pull data when you cannot walk to the airframe.

<div class="row mt-3 mb-3">
    <div class="col-md-6 mb-3 mb-md-0">
        {% include figure.liquid loading="eager" path="assets/blog/vulture/atlas_canopy.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
        <div class="caption">Tree canopies where Atlas landed at Dima.</div>
    </div>
    <div class="col-md-6">
        {% include figure.liquid loading="eager" path="assets/blog/vulture/atlas_tree.jpg" class="img-fluid rounded z-depth-1" zoomable=true %}
        <div class="caption">Atlas stuck in the tree. GPS helps. A camera over the site helps more.</div>
    </div>
</div>

## Mission profile

What Vulture has to do, in order:

1. Detect or receive the rocket apogee event from the ground stack.
2. Fly toward the last GPS fix reported by rocket telemetry.
3. Loiter at a holding altitude while the rocket descends.
4. Film the fall once the rocket crosses a height threshold (ideally near main parachute deploy).
5. Keep sending video to the launch table and, later, support data recovery from the airframe.

Ideal holding height is around main deploy. If airspace or permits do not allow that, the legal ceiling we design against is 120 m AGL. Autonomy is the long-term goal. Right now the baseline is manual control from the pad, with room for a hybrid mode later. Winged loiter exists for battery life: orbit the landing zone instead of hovering the whole descent.

That is why the airframe is a VTOL fixed-wing, not a pure multirotor. Multirotors are easy to operate. They burn energy sitting still. A glider transitions, then uses the wing.

## Platform: Stallion VTOL

We looked at designing a plane ourselves. BiSKY is a rocketry team, not an aircraft design office, and a clean-sheet fixed-wing would have burned months of learning and hours that belonged to the rocket projects. That was not the point of Vulture. We compared commercial options and stuck to the [Flightory Stallion](https://flightory.com/product/stallion/) with the [VTOL pack](https://flightory.com/product/stallion-vtol/): a known airframe, vertical takeoff where we have no runway, then winged cruise once we are chasing the rocket.

<div class="youtube-embed rounded z-depth-1">
<iframe src="https://www.youtube.com/embed/wAYwlVW0USQ?start=1180" title="Flightory Stallion VTOL assembly" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
</div>
<div class="caption">
    Official Stallion VTOL assembly reference (Flightory).
</div>

Buying the airframe did not mean buying their mission stack. Flightoryâ€™s BOM is aimed at â€œget a plane flying.â€ We needed an autonomous platform for recovery missions, with room for payloads later: rocket avionics tests, a companion computer for AI, extra receivers, whatever the next experiment asks for. So the structure is Stallion. The brains and radios are not.

Print quality was still a fight. We used a Bambu Lab X1C with PLA Aero on the airframe and PA-CF / PETG on mounts and booms. Stringing filled internal channels and made harness routing worse than it should have been.

## Hardware decisions

### Propulsion: thrust first, cruise later

Vulture was never meant to be an empty demo airframe. It has to lift itself plus changing payloads. For that we cared about a smooth liftoff and a clean transition punch into wing-borne flight. Cruise efficiency mattered less. That is why we went for the higher-Kv option (T-Motor F90 1500 Kv with 7Ã—5 props) instead of the milder 1300 Kv path Flightory also cites.

We did not obsess over ESC heat in tricopter hover. The plan is not to hang in VTOL mode for long: get up, transition, then use the wing.

### Flight computer: Pixhawk now, PX4 next

The stock Stallion-style path (something like a SpeedyBee F405 and a â€œfly the planeâ€ firmware) was not enough. We needed a controller that could grow into custom mission logic and more onboard computing. We put a Pixhawk 6C (+ PM07) in the bay for that.

Firmware strategy was staged: flash ArduPilot first to bring the airframe up and exercise VTOL Q modes, then move to PX4 for the mission software we actually wanted. When I left the project, ArduPilot was on the board and we were ready to start motor tests. GPS is there so the aircraft can navigate on its own and fly toward the rocket coordinates coming from telemetry, not only to â€œhave a GPS.â€

### Radio: ELRS, with room to expand

ELRS was the default for me: I already trust it, and it is what most of the people around us already use. For the pad we expect roughly 2 km to the working area, which we treat as manageable with high-power transmitters.

### Video: analog first, gimbal for the useful footage

Live video to the launch table is half the mission. We started analog (Foxeer Predator Nano on a CADDX GM3 gimbal, watched on EV200D goggles) knowing we would likely move to digital later. Analog unblocked the build: cheaper, simpler, enough to prove the loop. The gimbal was non-negotiable for the recording itself. If you are filming a rocket under chute, a fixed camera will shake the useful part of the frame away.

### Power: still an open call

The cells were on the bench (12Ã— Li-ion) and the pack was not soldered yet. The trade was the usual one for this motor choice: more voltage for punch versus more capacity for loiter around the landing zone. A separate high-voltage UBEC was planned so Pixhawk, radios, servos, and FPV sit on a clean rail instead of hoping the power module alone covers everything.

## Assembly and avionics integration

Mechanical build follows Flightoryâ€™s sequence: fuselage sections, wings and control surfaces, tail and rear motor, VTOL booms with tilt bearings, then power harness and avionics.

Power wiring uses color-coded Bullet connectors for the three motors. Servo harnesses are numbered so the channel map stays readable after the airframe is closed.

<div class="row mt-3 mb-3 vulture-wiring-row">
    <div class="col-md-6 mb-3 mb-md-0 d-flex flex-column">
        {% include figure.liquid loading="eager" path="assets/blog/vulture/motor_connectors.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
        <div class="caption">Motor Bullet leads with heat-shrink color coding.</div>
    </div>
    <div class="col-md-6 d-flex flex-column">
        {% include figure.liquid loading="eager" path="assets/blog/vulture/servo_wiring.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
        <div class="caption">Servo leads numbered for the FC channel map.</div>
    </div>
</div>

Avionics need to sit in their bay so the flight controller stays fixed and level relative to the airframeâ€”otherwise attitude estimates and VTOL transition suffer. The bay was being designed for 3D print and was ready to go on the printer; the wiring in the photo is integration work ahead of that install.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/vulture/pixhawk_wiring.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    Pixhawk 6C, power module, GPS, and PWM bus during integration.
</div>

## What still blocked a useful flight

When I left the project we still had a long way to go. Vulture still needed the electronics installed in its bay, the VTX and camera properly mounted and brought upâ€”they were not tied into the main stack and had not been tested yetâ€”and the Li-ion pack still had to be soldered and fitted. Motor testing under ArduPilot was next on the bench once those pieces were in place.

## What we already learned the hard way

Print quality and material choice matter as much as the mission software.

PLA Aero absorbs humidity and deforms. After priming we still saw warping. Storage needs a dry box, not a shelf. Primer choice may also affect moisture uptake; we used Vallejo grey plastic/metal primer and it is not proven for this filament.

<div class="my-3">
    {% include figure.liquid loading="eager" path="assets/blog/vulture/humidity_deform.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    Airframe deformation after humidity absorption in PLA Aero.
</div>

Impacts during handling left cracks, holes, and internal damage. Glued module joints are hard to repair after a hit. Bolted section joints would be smarter for a field airframe that will be packed, flown, and packed again. Extending PETG beyond mounts into more structure may help toughness, but servo torque on heavier surfaces has to be checked before reprinting the whole aircraft.

<div class="my-3">
    {% include figure.liquid loading="eager" cache_bust=true path="assets/blog/vulture/structural_damage.jpg" class="img-fluid rounded z-depth-1 w-100" zoomable=true %}
</div>
<div class="caption">
    Structural cracks from impacts during assembly and handling.
</div>

## Looking back

Vulture is not a finished recovery system. It is the platform we needed to start that line of work: mission defined from Charlie and Atlas recovery pain, airframe printed, harness and avionics started, open items written down so someone else can continue.

For me it closes the BiSKY arc differently than Delta on the sidelines. Here I owned the project shape: why the drone exists, what it must do at apogee, which hardware we buy, how we assemble it, and what still blocks first flight. The rockets taught us we need better recovery. Vulture is the first hardware answer from the UAV side.

More on the team: [biskyteam.com](https://www.biskyteam.com/).
