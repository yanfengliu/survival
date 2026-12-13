# Review 1: integration

## Target

The village simulation, controls and browser saves in survival at `356b0c57046a35aa83a79728a21b2b7cc2597e85a2e77641ae98f6e497c5808f`.

## Reviewers and coverage

An independent Codex reviewer read the implementation, checked the Node tests and reproduced two defects in isolated contexts. The integration owner handled the browser playthrough.

## Reports

### Independent reviewer

Reviewed 356b0c57046a35aa83a79728a21b2b7cc2597e85a2e77641ae98f6e497c5808f against README.md and docs/work/0_willow-bay/plan.md:22–24. All 13 Node tests passed. I inspected the implementation and the Chromium test source. I did not run a browser.

- F0 (P1) A stale tab can roll back the saved village. Every tab overwrites the same key on page exit and periodically even when paused (src/main.js:57–62, 422–424, 478–481). Running the actual save and restore functions in two Node contexts sharing a store verified that the second tab's ninth building disappeared when the first tab saved its older eight-building village. Compare the saved value with the last one read or written by this tab before committing a save, and notify the player of a conflict.
- F1 (P2) Active construction replaces the inspector's controls on every frame. The fractional progress width changes the generated HTML (src/panels.js:11–12, 90–94), and src/hud.js:62–68 assigns it to innerHTML. I measured six replacements in 100 ms for a cottage at 10% progress. The original Close and Cancel build buttons can disappear between mouse down and mouse up, preventing the delegated click at src/main.js:226–232. Keep the buttons mounted and update the meter and percentage independently.

Request changes for these two cases. Test with a stale tab and with a 100 ms click during active construction.

## Findings and disposition

| ID | Finding | Disposition and reason | Repair or follow-up |
| --- | --- | --- | --- |
| F0 | An older tab overwrote a newer save. | Accepted because closing a tab could discard progress. | Check for a different stored value before autosaving and pause on conflicting progress. |
| F1 | A construction update could break a click. | Accepted because a button was replaced while pressed. | Update builder and progress text in place. |

## Verification

The owner ran 14 Node tests and the full Chromium playthrough on `9450b05c4ca282cbc89bf3461a05252e10dbd8be95aec44a9eccf13c0d8ea056`. The browser test checks a click held across a progress update and a second tab that reloads and then closes after the first tab placed a new building.

## Round outcome

Both fixes passed their tests. Round 2 checks the repairs.
