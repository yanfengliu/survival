import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bush } from '../src/landscape.js';
import { createWorld } from '../src/world.js';

test('each berry rests against its own foliage even on an offset bush', () => {
  let count = 0;
  for (const n of createWorld().nodes.filter((n) => n.type === 'berry')) {
    let center;
    const watch = {
      gem(x, y, z, width, height, depth, color) {
        if (color !== 'e73922') {
          center = { x, y, z, width };
          return;
        }
        count++;
        const horizontal = Math.hypot(x - center.x, z - center.z);
        const surface = center.y + center.width - (0.47 / 0.87) * horizontal;
        assert.ok(Math.abs(surface - y) < height);
      },
    };
    bush(watch, n.x, n.z, n.size * 0.67, '4a923d', true);
  }
  assert.ok(count > 0);
});
