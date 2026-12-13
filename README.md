# Willow Bay

Run `npm start` with Node 24 and open [Willow Bay](http://127.0.0.1:5173/) in a desktop browser with WebGL 2. The game has no runtime dependencies or build step. It saves one village in local browser storage, separately for each origin.

Eight people live on the bay. Open the journal at the upper right for the village goals. Start with a cottage in the clearing west of the hall and an orchard beyond the windmill. Select a finished orchard and use **+** to assign a picker. Villagers without a permanent job take construction and gathering orders automatically.

Everyone eats at dawn. New neighbors can join if there are beds, food and warmth. The last two days of each seven-day cycle are winter, when the village burns one wood for every two residents, rounded up. Both journal chapters allow continued play.

| Action | Control |
| --- | --- |
| Move the view | Drag, arrow keys or WASD |
| Orbit | Right-drag or Q and E |
| Zoom | Scroll or use + and − |
| Return to the village | Home or the compass |
| Inspect | Click a building, villager or resource |
| Build and turn a preview | B, then R |
| Gather or cancel an order | G, then click a resource |
| Draw roads | P, then drag. Use Eraser to remove them |
| Open the roster or journal | V or J |
| Pause or resume | Space |
| Change speed | 1, 2 or 3 for normal, double or quadruple speed |
| Close a tool | Escape or right-click |
| Full screen | F |

## Verification

Run `npm test` to check the simulation and camera. The browser playthrough in [scripts/play.mjs](scripts/play.mjs) uses Playwright and Chromium. With the server running, these commands install the test tools in the ignored output folder and exercise the interface.

```sh
npm install --prefix output --no-save playwright
output/node_modules/.bin/playwright install chromium
NODE_PATH=./output/node_modules node scripts/play.mjs
```

The browser test uses a fresh profile and writes captures to `output/play/`. The game exposes `window.render_game_to_text()` for inspecting state and `window.advanceTime(milliseconds)` for advancing the simulation at the selected speed.
