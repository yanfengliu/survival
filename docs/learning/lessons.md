# Lessons

Keep each lesson short and link to the check or observation behind it.

- A neighboring tab can save the village before the current tab receives the storage event. [The save handler](../../src/main.js) compares the stored value again immediately before writing. [The Chromium playthrough](../../scripts/play.mjs) exercises the conflict with two tabs.
