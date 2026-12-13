import { Mesh, TAU } from './mesh.js';
import { renderer } from './renderer.js';
import { terrain, woodland, roads, meadow, understory } from './landscape.js';
import { buildings, animateBuilding, model } from './buildings.js';
import { person } from './people.js';
import { DAY, TYPES, season } from './sim.js';
import { catalog } from './panels.js';

function ring(m, { x, z }, r, color) {
  const pt = (i, d) => [x + d * Math.cos((i * TAU) / 48), 0.072, z + d * Math.sin((i * TAU) / 48)];
  const w = Math.min(0.066, r * 0.11);
  for (let j = 0; j < 48; j++) {
    m.quad(pt(j, r - w), pt(j + 1, r - w), pt(j + 1, r), pt(j, r), color);
  }
}

function light(hour) {
  const keys = [
    [0, 1.025, 0.993, 0.964],
    [0.34, 1.014, 1.028, 1.016],
    [0.61, 1.06, 0.98, 0.901],
    [0.718, 1.092, 0.808, 0.716],
    [0.803, 0.49, 0.544, 0.773],
    [0.902, 0.39, 0.475, 0.735],
    [0.969, 0.934, 0.775, 0.796],
    [1, 1.025, 0.993, 0.964],
  ];
  const i = keys.findIndex((k) => k[0] > hour);
  const a = keys[i - 1],
    b = keys[i],
    f = (hour - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * f);
}

function chimney(m, b, t, night) {
  const hall = b.type === 'hall';
  const x = hall ? -0.873 : -0.571,
    z = hall ? -0.691 : -0.502,
    h = hall ? 3.67 : 2.857;
  m.group(b.x, 0, b.z, b.angle, () => {
    if (night > 0) m.disk(0, 0.042, hall ? 1.78 : 1.23, hall ? 3 : 2.1, 1.94, 'ffb337', night * 0.56, 0, 18);
    for (let i = 0; i < 6; i++) {
      const u = (((t * 0.28 + i / 6 + b.x * 3) % 1) + 1) % 1;
      const d = 0.109 + u * 0.18;
      const start = m.count;
      m.gem(
        x + u * u * 0.858 + 0.051 * Math.sin(6 * u + t),
        h + 1.525 * u,
        z - 0.228 * u,
        d,
        d * 1.033,
        d,
        'fff5df',
        5,
        i,
      );
      for (let j = start; j < m.count; j++) m.data[8 * j + 6] = (0.44 - 0.38 * night) * (1 - u);
    }
  });
}

export function createScene(canvas) {
  const gpu = renderer(canvas);
  // Render the building picker with the same models, angles and materials as the island.
  const sheet = new Mesh(),
    w = canvas.width,
    h = canvas.height;
  canvas.width = 750;
  canvas.height = 400;
  catalog.forEach((type, i) => {
    const b = { x: 5 * ((i % 3) - 1), z: i >= 3 ? 4 : 0, angle: 0.55, type, progress: 1 };
    const factor = [0.893, 0.797, 0.713, 1.03, 1.01, 0.682][i];
    sheet.group(
      b.x,
      0,
      i >= 3 ? 3.785 : -2.2,
      0,
      () => {
        b.x = b.z = 0;
        sheet.group(0, 0, 0, b.angle, () => model(sheet, b));
        animateBuilding(sheet, b, 0);
      },
      factor,
    );
  });
  gpu.upload('sheet', sheet);
  gpu.render({ x: 0, z: -0.21, width: 15, height: 8, yaw: 0, pitch: 0.79 }, 0);
  document.documentElement.style.setProperty('--gallery', 'url(' + canvas.toDataURL() + ')');
  sheet.count = 0;
  gpu.upload('sheet', sheet);
  canvas.width = w;
  canvas.height = h;

  const motion = new Mesh(),
    fx = new Mesh(),
    ghost = new Mesh();
  let lastState, lastClimate, lastNodes, lastPaths, lastHouses, lastMeadow;
  function refresh(s, dragging) {
    const climate = season(s.day);
    if (climate !== lastClimate) {
      gpu.upload('ground', terrain(climate));
      lastClimate = climate;
      lastState = null;
    }
    if (lastState !== s) {
      lastState = s;
      lastPaths = lastHouses = lastNodes = lastMeadow = null;
    }
    if (lastPaths !== s.paths.length) {
      gpu.upload('roads', roads(s.paths));
      lastPaths = s.paths.length;
      lastMeadow = null;
    }
    if (!dragging && lastMeadow !== s.paths.length) {
      gpu.upload('meadow', meadow(s.paths, climate));
      lastMeadow = s.paths.length;
    }
    if (lastNodes !== s.nodes.length) {
      const wild = woodland(s.nodes, climate);
      gpu.upload('trees', wild.m, true);
      gpu.upload('undergrowth', understory(s.nodes, climate), true);
      gpu.upload('treeShade', wild.soft, false, true);
      lastNodes = s.nodes.length;
    }
    const houses = s.buildings.map((b) => b.id + (b.progress === 1 ? '!' : '')).join(',');
    if (lastHouses !== houses) {
      const town = buildings(s.buildings, climate);
      gpu.upload('town', town.m, true);
      gpu.upload('buildingShade', town.soft, false, true);
      lastHouses = houses;
    }
  }

  return function draw(s, camera, ui) {
    refresh(s, ui.drawing);
    motion.count = fx.count = ghost.count = 0;
    fx.mode = 3;
    const t = (s.day - 1) * DAY + s.clock;
    const tone = light(s.clock / DAY),
      night = Math.min(1, Math.max(0, (0.91 - tone[1]) * 2.4));
    if (lastClimate === 'Autumn') {
      tone[0] *= 1.053;
      tone[2] *= 0.922;
    }
    if (lastClimate === 'Winter') {
      tone[0] *= 0.933;
      tone[2] *= 1.044;
    }
    for (const b of s.buildings) {
      animateBuilding(motion, b, t);
      if (b.progress === 1 && (b.type === 'hall' || b.type === 'cottage')) chimney(fx, b, t, night);
    }
    s.villagers.forEach((v, i) => person(motion, fx, v, t, i));
    for (const n of s.nodes) if (n.marked) ring(fx, n, n.size * 0.82, 'ffbc39');
    const selected = ui.selected || ui.hover;
    if (selected)
      ring(fx, selected, selected.r || selected.size * 0.842 || 0.432, ui.tool === 'remove' ? 'ff8161' : 'fff7ce');
    if (ui.cursor && ui.type) {
      const { x, z } = ui.cursor,
        type = ui.type,
        r = TYPES[type].r;
      const valid = !ui.error;
      const color = valid ? 'cdff83' : 'ff624d';
      ring(fx, ui.cursor, r, color);
      fx.disk(x, 0.054, z, r, r, color, 0.36, 0.27, 48);
      ghost.group(x, 0.06, z, ui.angle, () => model(ghost, { type, z }));
      for (let j = 0; j < ghost.count; j++) {
        const k = j * 8;
        if (!valid) {
          ghost.data[k + 3] = 0.994;
          ghost.data[k + 4] *= 0.58;
          ghost.data[k + 5] *= 0.58;
        }
        ghost.data[k + 6] = 0.451;
      }
    } else if (ui.cursor && ['path', 'erase'].includes(ui.tool)) {
      ring(fx, ui.cursor, 0.52, ui.tool === 'path' ? 'fffddb' : 'ff7661');
    }
    if (lastClimate !== 'Summer') weather(fx, camera, t, lastClimate === 'Winter', night);
    gpu.upload('moving', motion);
    gpu.upload('fx', fx, false, true);
    gpu.upload('plan', ghost, false, true);
    gpu.render(camera, t, tone);
  };
}

// Wind carries leaves and snow through the volume above the village.
function weather(m, camera, t, snow, night) {
  const count = snow ? 1200 : 115;
  const wrap = (n) => ((((n + 36) % 72) + 72) % 72) - 36;
  for (let i = 0; i < count; i++) {
    const x = wrap(i * 37.331 + t * 0.63 + 0.249 * Math.sin(i + t));
    const z = wrap(i * 82.591 + 12) - 7;
    const y = 8 - ((t * (snow ? 1.19 : 0.879) + i * 0.926) % 8);
    const pos = camera.project({ x, z }, y);
    if (pos.x < 0 || pos.y < 0 || pos.x > camera.w || pos.y > camera.h) continue;
    const r = snow ? 0.026 + (i % 4) * 0.007 : 0.092;
    const col = snow ? 'fffefd' : i % 2 ? 'ef9028' : 'd65227';
    const k = m.count;
    m.gem(x, y, z, r, r * 0.75, r * 0.68, col, 4, t + i);
    for (let j = k; j < m.count; j++) m.data[j * 8 + 6] = (1 - night * 0.55) * Math.min(0.72, 8 - y, y);
  }
}
