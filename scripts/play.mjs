// Play a full settlement through the visible UI. Requires Playwright and a Chromium installation.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
// Headless Shell defaults to software graphics even on Metal-capable Macs.
const browser = await chromium.launch(
  process.platform === 'darwin' ? { channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu'] } : {},
);
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => {
  errors.push(e.message);
  console.error(e);
});
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
const advance = (ms) => page.evaluate((ms) => window.advanceTime(ms), ms);
const press = (k) => page.keyboard.press(k);
const button = (id) =>
  page
    .locator('[data-action="' + id + '"]')
    .last()
    .click({ timeout: 5000 });
const click = (x, y) => page.mouse.click(x, y);
const shot = async (name) => {
  // Settle finite CSS transitions before inspecting or capturing a panel.
  await page.screenshot({ path: 'output/play/' + name + '.png', animations: 'disabled' });
  await page.evaluate(() => {
    const visible = ['clock', 'stock', 'menu', 'speed', 'tools', 'camera', 'panel', 'instruction', 'toast']
      .map((id) => document.getElementById(id))
      .filter((el) => !el.hidden);
    for (const [i, el] of visible.entries()) {
      const a = el.getBoundingClientRect();
      if (a.width < 1 || a.height < 1 || a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) {
        throw new Error('Control outside viewport: ' + el.id);
      }
      for (const other of visible.slice(i + 1)) {
        const b = other.getBoundingClientRect();
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
          throw new Error('Controls overlap: ' + el.id + ' and ' + other.id);
        }
      }
    }
    const s = JSON.parse(window.render_game_to_text());
    for (const id of ['wood', 'stone', 'food']) {
      if (document.getElementById(id).textContent !== String(s[id])) throw new Error('Stale count: ' + id);
    }
    const selected = document.querySelectorAll('#speed [aria-pressed="true"]');
    if (selected.length !== 1 || selected[0].dataset.action !== 'speed' + [0, 1, 2, 4].indexOf(s.speed)) {
      throw new Error('Speed control disagrees with the running game');
    }
  });
  console.log(name, (await state()).mode);
};
async function drag(x, y, u, v, button = 'left') {
  await page.mouse.move(x, y);
  await page.mouse.down({ button });
  await page.mouse.move(u, v, { steps: 5 });
  await page.mouse.up({ button });
}
async function place(type, x, y) {
  await button('build');
  await button('place-' + type);
  assert.equal((await state()).placing, type);
  await click(x, y);
  assert.equal((await state()).placing, '');
}
async function ready() {
  await page.waitForFunction(() => !!window.render_game_to_text, null, { timeout: 8000 });
  await button('speed0');
}
async function checkHudIcons() {
  await page.evaluate(() => {
    // Zoom uses text. The remaining controls should each have a visible, unclipped drawing.
    const buttons = document.querySelectorAll('#hud button:not(#zoom button)');
    if (!buttons.length) throw new Error('Missing HUD');
    for (const button of buttons) {
      const svg = button.querySelector('svg');
      const shapes = svg?.querySelectorAll('path, circle');
      if (!shapes?.length || !svg.clientWidth || !svg.clientHeight) {
        throw new Error('Missing icon for ' + button.dataset.action);
      }
      const { width, height } = svg.viewBox.baseVal;
      for (const shape of shapes) {
        // A rotated tool can fit even when the corners of its bounding box do not.
        const local = svg.getScreenCTM().inverse().multiply(shape.getScreenCTM());
        const length = shape.getTotalLength();
        for (let i = 0; i <= Math.ceil(length); i++) {
          const { x, y } = shape.getPointAtLength(i).matrixTransform(local);
          if (x < -0.01 || y < -0.01 || x > width + 0.01 || y > height + 0.01) {
            throw new Error('Clipped icon for ' + button.dataset.action);
          }
        }
      }
    }
  });
}
const building = (s, t) => s.buildings.find((b) => b.type === t);
try {
  await mkdir('output/play', { recursive: true });
  await page.goto(process.argv[2] || 'http://127.0.0.1:5173/');
  await ready();
  const before = await state();
  assert.equal(before.speed, 0);
  await advance(2100);
  assert.equal((await state()).clock, before.clock);
  await checkHudIcons();
  await page.mouse.move(0, 0);
  await shot('opening');
  await button('food');
  assert.equal((await state()).mode, 'supplies');
  await shot('stores');
  await button('journal');
  await shot('goals');
  await button('build');
  await shot('catalog');
  assert.equal(await page.locator('#tools [aria-pressed="true"]').getAttribute('data-action'), 'build');
  assert.equal(await page.locator('#panel [data-action^="place-"]').count(), 6);
  await button('place-cottage');
  await click(1090, 565);
  assert.match((await state()).error, /inland/);
  assert.equal((await state()).wood, before.wood);
  await press('r');
  await page.mouse.move(179, 200);
  await advance(0);
  assert.equal((await state()).error, '');
  assert.equal(await page.locator('#toast').isVisible(), false);
  await shot('placement');
  await click(179, 200);
  assert.equal((await state()).buildings.length, 9);
  assert.equal((await state()).wood, before.wood - 10);
  await place('orchard', 913, 157);
  await press('Space');
  await advance(8400);
  await shot('building');
  const site = (await state()).buildings.find((b) => b.progress > 0 && b.progress < 1);
  assert.ok(site, 'a builder should be on site');
  await click(site.pixel.x, site.pixel.y);
  const cancel = await page.locator('[data-action="confirm"]').boundingBox();
  await page.mouse.move(cancel.x + cancel.width / 2, cancel.y + cancel.height / 2);
  await page.mouse.down();
  const percent = await page.locator('#completion').textContent();
  await advance(150);
  assert.notEqual(await page.locator('#completion').textContent(), percent);
  await page.waitForTimeout(100);
  await page.mouse.up();
  assert.equal((await state()).mode, 'confirm');
  await button('close');
  await advance(13000);
  await button('speed0');
  const built = await state();
  assert.equal(built.beds, 12);
  const orchard = building(built, 'orchard');
  assert.equal(orchard.progress, 1);
  await click(orchard.pixel.x, orchard.pixel.y);
  await button('more');
  assert.equal(building(await state(), 'orchard').workers, 1);
  await shot('staffing');
  await button('less');
  assert.equal((await state()).idle, 3);
  await button('close');
  await button('path');
  await drag(633, 463, 730, 484);
  const paved = (await state()).paths;
  assert.ok(paved > before.paths);
  await button('erase');
  await drag(633, 463, 730, 484);
  assert.ok((await state()).paths < paved);
  await button('close');
  await button('gather');
  await click(583, 502);
  const marked = (await state()).resources.find((n) => n[4]);
  assert.equal(marked?.[1], 'berry');
  await press('Escape');
  await button('speed2');
  assert.equal((await state()).speed, 2);
  await advance(14000);
  await button('speed0');
  assert.ok(!(await state()).resources.some((r) => r[0] === marked[0]));
  await shot('evening');
  await page.reload();
  await ready();
  assert.equal((await state()).beds, 12);
  assert.equal(building(await state(), 'orchard').progress, 1);
  await button('speed3');
  assert.equal((await state()).speed, 4);
  await advance(18500);
  await press('Space');
  assert.ok((await state()).won);
  await shot('won');
  await button('close');
  await button('speed3');
  await advance(60800);
  await button('speed0');
  assert.ok((await state()).winterWon);
  assert.equal((await state()).season, 'Winter');
  await button('close');
  await shot('snow');
  await button('speed3');
  await advance(15000);
  await button('speed0');
  assert.equal((await state()).season, 'Summer');
  await button('remove');
  await click(orchard.pixel.x, orchard.pixel.y);
  await button('demolish');
  assert.ok(!building(await state(), 'orchard'));
  await button('village');
  await button('select-v1');
  await shot('villager');
  await button('close');
  const cameraStart = (await state()).camera;
  await drag(620, 335, 930, 422);
  const moved = (await state()).camera;
  assert.ok(cameraStart.x - moved.x > 6);
  assert.ok(cameraStart.z - moved.z > 1);
  await drag(600, 384, 804, 384, 'right');
  assert.ok(Math.abs((await state()).camera.yaw) > 1);
  await button('in');
  assert.ok((await state()).camera.zoom > 1);
  await shot('rotated');
  await button('home');
  await button('settings');
  await button('sound');
  await button('restart');
  await button('reset');
  assert.equal(await page.locator('#toast').isVisible(), false);
  assert.equal((await state()).day, 1);
  assert.equal((await state()).buildings.length, 8);
  assert.equal((await state()).won, false);
  await press('f');
  await page.waitForFunction(() => !!document.fullscreenElement, null, { timeout: 3500 });
  await press('f');
  await page.waitForFunction(() => !document.fullscreenElement, null, { timeout: 3500 });
  await page.setViewportSize({ width: 1536, height: 960 });
  await page.mouse.move(0, 0);
  await shot('village');
  await page.setViewportSize({ width: 1024, height: 640 });
  await button('settings');
  await shot('settings');
  await press('Tab');
  assert.equal(await page.locator('#hud button:focus-visible').count(), 1);
  await press('Escape');
  await press('j');
  await shot('journal-small');
  await press('b');
  await shot('catalog-small');
  await press('Escape');
  await press('v');
  await shot('roster-small');
  await page.setViewportSize({ width: 1280, height: 720 });
  await button('close');
  await button('speed0');
  await advance(4000);
  const stale = await context.newPage();
  await stale.goto(page.url());
  await stale.locator('[data-action="speed0"]').click();
  await page.bringToFront();
  await place('cottage', 179, 200);
  await stale.bringToFront();
  await stale.locator('[data-action="reload"]').waitFor({ timeout: 3000 });
  await stale.evaluate(() => window.advanceTime(5000));
  await stale.reload();
  await stale.waitForFunction(() => !!window.render_game_to_text);
  assert.equal(await stale.evaluate(() => JSON.parse(window.render_game_to_text()).buildings.length), 9);
  await stale.close();
  await page.reload();
  await ready();
  assert.equal((await state()).buildings.length, 9);
  assert.deepEqual(errors, []);
  console.log('Playthrough complete');
} finally {
  await browser.close();
}
