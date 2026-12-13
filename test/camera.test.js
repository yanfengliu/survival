import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Camera } from '../src/camera.js';

test('arbitrary camera angles and cursor-centered zoom preserve world hit points', () => {
  globalThis.devicePixelRatio = 2;
  const camera = new Camera({ clientWidth: 1440, clientHeight: 900 });
  camera.center(-3, 3);
  for (const yaw of [0, 0.594, Math.PI, 1.76, -6.4, 4.31]) {
    camera.yaw = yaw;
    const spot = camera.ground(526, 317);
    const projected = camera.project(spot);
    assert.ok(Math.hypot(projected.x - 526, projected.y - 317) < 1e-9);
    camera.magnify(1.14, 526, 317);
    const after = camera.ground(526, 317);
    assert.ok(Math.hypot(after.x - spot.x, after.z - spot.z) < 1e-9);
  }
  camera.pan(1e6, -1e6);
  assert.ok(Math.abs(camera.x) <= 25 && camera.z >= -30 && camera.z <= 13);
  camera.home();
  assert.equal(camera.x, 0);
  assert.equal(camera.zoom, 1);
});
