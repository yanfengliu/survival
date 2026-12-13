# Make Willow Bay’s controls quieter and easier to read

Status: complete
Owner: Codex
Created: 2026-12-13
Updated: 2026-12-13

## Problem and outcome

The village should hold the player's attention. Give the interface a lighter footprint and make the current tool, speed and resource counts easy to recognize.

## Scope

Update the desktop controls, panels and feedback. Preserve the village artwork, gameplay, controls, camera, save format and local assets.

## Approach

Keep frequent actions visible along the edges. Group related tools, simplify their icons and give each panel a clear heading and primary action. Test against bright and dark scenes.

## Acceptance criteria

- Verify the speed, tool and menu controls, visible selection, resource counts and keyboard focus. Check for collisions at desktop sizes including 1024 × 640.
- Compare the village, panel and construction views with the previous version at full resolution. Inspect the village after rotating and zooming.
- Pass the Node suite and the Chromium playthrough, including both journal goals, interrupted construction, save recovery and restart.

## Implementation steps

- Refine the main overlay, build palette and side panels.
- Check screenshots, exercise the controls and review the changes before delivery.

## Outcome

The compact controls keep the village visible. The six building previews share a single row on desktop. The journal and settings open beside the village. A dark background behind the day label improves readability over snow. The speed highlight now shows automatic pauses and returns to the previous speed when play resumes.

The new browser check caught the previous Play highlight during Settings. It passed after the indicator and simulation began using the same speed. Both journal chapters, restart, the two-tab save check, keyboard focus, active controls, resource counts and panel spacing passed in Chromium. All 14 Node tests passed. I inspected the opening, construction, journal, evening, winter and rotated views. Comparisons are local in `output/interface/`.

[Round 0](reviews/0_implementation.md) records the unavailable command-line verdicts. The [local review](reviews/1_implementation.md) approved the seven interface and test files in this commit. Other browsers were outside this check.
