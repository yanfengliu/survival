# Build a playable island village

Status: blocked
Owner: Codex
Created: 2026-12-12
Updated: 2026-12-12

## Problem and outcome

The empty project needs an original game with the warmth and visual appeal of a low-poly village builder. Open directly on an inhabited settlement where the player can make consequential decisions.

## Scope

A desktop browser game with a handcrafted island, construction, worker assignments, resource gathering, time controls and a village objective. No external game assets, service or installation at runtime.

## Approach

Use a single WebGL canvas with small native JavaScript modules. Codex owns rendering, the world, controls, integration and acceptance. The village contributor owns simulation and its tests, and the illustrations contributor owns the SVG icon set. Both start from e09d1be04042dccd29119ec86f6b7f7c9d52e6f5e87c51f66b5b4d6147f49ca1 on main.

## Acceptance criteria

- Inspect the settlement and its HUD at full resolution, from multiple viewpoints and during play.
- Verify that villagers respond to building and harvesting, time controls change the simulation, and goals can be reached.
- Check the simulation with Node tests and the interface with Chromium.

## Implementation steps

- Define the island geometry and starting village.
- Render the scenery, inhabitants and controls. Connect them to the tested simulation.
- Play through the game, review the implementation and check the final revision.

## Outcome

The local game and tests are complete at `9450b05c4ca282cbc89bf3461a05252e10dbd8be95aec44a9eccf13c0d8ea056`. The player can build a settlement, staff workplaces, gather resources and take twelve residents through winter. All 14 Node tests passed. The Chromium playthrough verified both objectives, time and camera controls, new construction, staffing, roads, gathering, demolition, restart and save restoration. Inspected full-size images at fixed and random angles. Other browsers were not tested.

Both command-line readers were unavailable in [round 0](reviews/0_implementation.md). An independent review found two defects in [round 1](reviews/1_integration.md), and [round 2](reviews/2_integration.md) approved both repairs.

Only remote delivery is blocked. Automatic approval review denied the push to the default branch because the user had not explicitly authorized it. Changes remain on local main. The integration owner can push after explicit authorization and then check the remote revision and any CI results.
