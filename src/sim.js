import { createWorld, land } from './world.js';

export const DAY = 60;
const BUILD_TIME = 7;

export function season(day) {
  const date = (day - 1) % 7;
  return date < 3 ? 'Summer' : date < 5 ? 'Autumn' : 'Winter';
}
export const firewood = (s) => Math.ceil(s.villagers.length / 2);
export function winterGoals(s) {
  return [
    { label: 'Grow to 12 villagers', value: s.villagers.length, target: 12 },
    { label: 'Store 30 food', value: s.food, target: 30 },
    { label: 'Feed and heat both winter mornings', value: s.warmDays || 0, target: 2 },
  ];
}

function type(name, r, wood, stone, max, description, extra) {
  return { name, r, wood, stone, max, description, ...extra };
}

export const TYPES = {
  hall: type('Village hall', 2, 0, 0, 0, 'Villagers bring every harvest here. Everyone eats one food at dawn.', {
    fixed: true,
  }),
  cottage: type(
    'Cottage',
    1.45,
    10,
    3,
    0,
    'Four beds. A new villager arrives each dawn if everyone ate and a bed is free.',
  ),
  farm: type('Wheat field', 2, 6, 1, 3, 'Each farmer brings in 1 food per trip, or 2 with an active windmill.', {
    job: 'Farming',
    yield: 'food',
    amount: 1,
  }),
  orchard: type('Orchard', 1.9, 8, 2, 2, 'Each fruit picker brings in 2 food per trip.', {
    job: 'Picking fruit',
    yield: 'food',
    amount: 2,
  }),
  lumber: type('Lumber camp', 1.5, 5, 2, 3, 'Foresters grow their own trees and deliver 2 wood per trip.', {
    job: 'Forestry',
    yield: 'wood',
    amount: 2,
  }),
  quarry: type('Quarry', 1.5, 8, 0, 3, 'Each mason brings back 2 stone per trip.', {
    job: 'Quarrying',
    yield: 'stone',
    amount: 2,
  }),
  mill: type('Windmill', 1.4, 12, 6, 1, 'One working mill doubles the harvest from all wheat fields.', {
    job: 'Milling',
  }),
  well: type('Village well', 0.65, 0, 0, 0, 'A meeting place with fresh water for the whole village.', {
    fixed: true,
  }),
  dock: type('Fishing dock', 1, 0, 0, 2, 'Each fisher brings in 1 food per trip.', {
    fixed: true,
    job: 'Fishing',
    yield: 'food',
    amount: 1,
  }),
};

export const HARVEST = {
  tree: { resource: 'wood', amount: 6, job: 'Cutting wood' },
  rock: { resource: 'stone', amount: 5, job: 'Gathering stone' },
  berry: { resource: 'food', amount: 5, job: 'Picking berries' },
};

const names = [
  'Mara',
  'Pip',
  'Fern',
  'Ari',
  'Olive',
  'Rowan',
  'Basil',
  'Nell',
  'Jun',
  'Otis',
  'Hazel',
  'Remy',
  'Wren',
  'Finn',
  'Cora',
  'Lin',
  'Jasper',
  'Ida',
  'Theo',
  'Bea',
  'Milo',
  'Rose',
  'Ada',
  'Reed',
];

function addVillager(s, x, z, workplace = null) {
  const i = s.villagers.length;
  const name = names[i % names.length] + (i < names.length ? '' : ' ' + (1 + Math.floor(i / names.length)));
  s.villagers.push({
    id: 'v' + i,
    name,
    x,
    z,
    angle: 0,
    moving: false,
    job: 'Free',
    workplace,
    carry: null,
    amount: 0,
    task: null,
    target: null,
    route: [],
    wait: 0,
  });
  return name;
}

export function start() {
  const s = {
    ...createWorld(),
    day: 1,
    clock: 0,
    food: 18,
    wood: 32,
    stone: 14,
    hungry: 0,
    villagers: [],
    cold: false,
    warmDays: 0,
    winterWon: false,
    won: false,
    events: [],
    nextId: 0,
    seed: 42,
  };
  const jobs = s.buildings.flatMap((b) => Array(b.workers).fill(b.id));
  const positions = [
    [1.7, -1],
    [3.6, 2.9],
    [-0.8, 0.85],
    [-6.4, 0.7],
    [2.2, 2.85],
    [-2.7, 2.6],
    [-8.5, 2.8],
    [2.95, -1.3],
  ];
  positions.forEach(([x, z], i) => addVillager(s, x, z, jobs[i]));
  for (const v of s.villagers) plan(s, v);
  return s;
}

export function stats(s) {
  const idle = s.villagers.filter((v) => !v.workplace).length;
  const beds = 4 * s.buildings.filter((b) => b.type === 'cottage' && b.progress === 1).length;
  const count = s.villagers.length;
  const happiness = Math.round(
    60 +
      35 * Math.min(1, s.food / (2 * count)) +
      (beds > count ? 5 : 0) -
      (40 * s.hungry) / count -
      (s.cold ? 18 : 0),
  );
  return { idle, beds, happiness };
}

export function goals(s) {
  return [
    {
      label: 'Plant an orchard',
      value: s.buildings.filter((b) => b.type === 'orchard' && b.progress === 1).length,
      target: 1,
    },
    { label: 'Store 24 food', value: s.food, target: 24 },
    { label: 'Grow to 10 villagers', value: s.villagers.length, target: 10 },
  ];
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const building = (s, id) => s.buildings.find((b) => b.id === id);
const hall = (s) => s.buildings.find((b) => b.type === 'hall');

export function checkBuild(s, key, x, z) {
  const t = TYPES[key];
  if (!Object.hasOwn(TYPES, key) || t.fixed) return 'Choose a building first';
  if (!Number.isFinite(x) || !Number.isFinite(z) || land(x, z) < t.r + 0.15) return 'Move farther inland';
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
    if (land(x + t.r * Math.sin(angle), z + t.r * Math.cos(angle)) < 0.12) return 'Move farther inland';
  }
  const p = { x, z };
  if (s.buildings.some((b) => distance(b, p) < b.r + t.r + 0.25)) return 'Too close to another building';
  const n = s.nodes.find((n) => distance(n, p) < t.r + n.size * 0.42);
  if (n)
    return 'Gather the ' + (n.type === 'tree' ? 'trees' : n.type === 'rock' ? 'stone' : 'berries') + ' here first';
  if (s.wood < t.wood || s.stone < t.stone) return 'Need more ' + (s.wood < t.wood ? 'wood' : 'stone');
  return '';
}

export function build(s, key, x, z, angle = 0) {
  const error = checkBuild(s, key, x, z);
  if (error) return error;
  if (!Number.isFinite(angle)) return 'Choose a rotation';
  const t = TYPES[key];
  s.wood -= t.wood;
  s.stone -= t.stone;
  s.buildings.push({ id: 'b' + s.nextId++, type: key, x, z, angle, r: t.r, workers: 0, progress: 0 });
  // Reroute around the new footprint, even for villagers already carrying a harvest.
  maps.delete(s);
  for (const v of s.villagers) {
    if (v.moving || v.task === 'roam') stop(v);
  }
  return '';
}

export function remove(s, id) {
  const b = building(s, id);
  if (!b || TYPES[b.type].fixed) return 'This building must stay';
  if (b.type === 'cottage' && b.progress === 1 && stats(s).beds - 4 < s.villagers.length)
    return 'These beds are still needed';
  for (const v of s.villagers) {
    if (v.workplace === id) v.workplace = null;
    if (v.target === id) stop(v);
  }
  const refund = b.progress === 1 ? 0.5 : 1;
  s.wood += Math.floor(TYPES[b.type].wood * refund);
  s.stone += Math.floor(TYPES[b.type].stone * refund);
  s.buildings.splice(s.buildings.indexOf(b), 1);
  maps.delete(s);
  return '';
}

export function gather(s, id) {
  const n = s.nodes.find((n) => n.id === id);
  if (!n) return 'Select a tree, rock or berry bush';
  n.marked = !n.marked;
  for (const v of s.villagers) {
    if (v.target === id || (n.marked && v.task === 'roam')) stop(v);
  }
  return '';
}

export function staff(s, id, delta) {
  const b = building(s, id);
  if (!b || b.progress !== 1 || !TYPES[b.type].max) return 'Select a finished workplace';
  if (delta !== 1 && delta !== -1) return 'Adjust one worker at a time';
  if (b.workers + delta < 0) return 'No workers to release';
  if (b.workers + delta > TYPES[b.type].max) return 'Workplace is full';
  if (delta > 0 && stats(s).idle <= 1) return 'Keep one villager free to build and gather';
  const available = s.villagers.filter((v) => v.workplace === (delta > 0 ? null : id));
  const v = available.find((v) => v.task === 'roam') || available[0];
  v.workplace = delta > 0 ? id : null;
  b.workers += delta;
  stop(v);
  plan(s, v);
  return '';
}

export function path(s, x, z, erase = false) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return 'Choose a spot on land';
  const p = { x, z };
  if (erase) {
    const count = s.paths.length;
    s.paths = s.paths.filter((q) => distance(p, q) > 0.66);
    if (s.paths.length !== count) maps.delete(s);
  } else {
    if (land(x, z) < 0.42) return 'Draw paths on land';
    if (s.buildings.some((b) => distance(b, p) < b.r * 0.85)) return 'Draw around buildings';
    if (s.paths.some((q) => distance(p, q) < 0.18)) return '';
    s.paths.push(p);
    if (maps.has(s)) markRoad(maps.get(s), p);
  }
  return '';
}

// Derived walking grid. Routes themselves live in the save so reloading mid-trip preserves deliveries.
const maps = new WeakMap();
const SIDE = 133;
const center = (SIDE - 1) / 2;
const index = (x, z) => (center + Math.round(2 * z)) * SIDE + center + Math.round(2 * x);
const point = (i) => ({ x: ((i % SIDE) - center) / 2, z: (Math.floor(i / SIDE) - center) / 2 });

// The coastline never changes. Keep road edits local instead of sampling the island again.
const island = new Uint8Array(SIDE * SIDE);
for (let i = 0; i < island.length; i++) {
  const p = point(i);
  if (land(p.x, p.z) > 0.22) island[i] = 1;
}

function markRoad(grid, p) {
  const i = index(p.x, p.z);
  for (let y = -SIDE; y <= SIDE; y += SIDE) {
    for (let j = i + y - 1; j <= i + y + 1; j++) {
      if (grid[j] && distance(point(j), p) < 0.56) grid[j] = 2;
    }
  }
}

function gridFor(s) {
  if (maps.has(s)) return maps.get(s);
  const grid = island.slice();
  for (const b of s.buildings) {
    const i = index(b.x, b.z),
      span = Math.ceil(2 * b.r);
    for (let dz = -span; dz <= span; dz++) {
      for (let dx = -span; dx <= span; dx++) {
        const cell = i + dz * SIDE + dx;
        if (distance(point(cell), b) < b.r * 0.93) grid[cell] = 0;
      }
    }
  }
  for (const n of s.nodes) {
    const cell = index(n.x, n.z);
    if (distance(point(cell), n) < 0.29 * n.size) grid[cell] = 0;
  }
  for (const p of s.paths) markRoad(grid, p);
  maps.set(s, grid);
  return grid;
}

const neighbors = [1, -1, SIDE, -SIDE, SIDE + 1, SIDE - 1, 1 - SIDE, -1 - SIDE];

// Dijkstra with integer travel times. A road is faster even if it takes a few extra steps.
function route(s, v, target, radius) {
  const grid = gridFor(s);
  const prev = new Int32Array(grid.length);
  const times = new Uint16Array(grid.length);
  let start = index(v.x, v.z);
  // A new building may have been placed under a walker.
  if (!grid[start]) {
    let best = Infinity;
    for (let i = 0; i < grid.length; i++) {
      if (!grid[i]) continue;
      const d = distance(point(i), v);
      if (d < best) {
        start = i;
        best = d;
      }
    }
    Object.assign(v, point(start));
  }
  const queue = [[start]];
  prev[start] = start;
  let end = start,
    best = Infinity;
  search: for (let i = 0; i < queue.length; i++) {
    if (!queue[i]) continue;
    for (const cell of queue[i]) {
      if (times[cell] < i) continue;
      const d = distance(point(cell), target);
      if (d < best) {
        best = d;
        end = cell;
      }
      if (d <= radius + 0.39) break search;
      for (const offset of neighbors) {
        const next = cell + offset;
        if (!grid[next]) continue;
        const diagonal = Math.abs(offset) !== 1 && Math.abs(offset) !== SIDE;
        const time = i + (grid[next] === 2 ? (diagonal ? 10 : 7) : diagonal ? 14 : 10);
        if (prev[next] && times[next] <= time) continue;
        times[next] = time;
        prev[next] = cell;
        (queue[time] ??= []).push(next);
      }
    }
  }
  const steps = [];
  for (let cell = end; cell !== start; cell = prev[cell]) steps.push(cell);
  return steps;
}

function stop(v) {
  v.task = v.target = null;
  v.route = [];
  v.moving = false;
  if (!v.amount) v.carry = null;
  if (!v.amount && !v.workplace) v.job = 'Free';
}

function send(s, v, task, target, wait, job) {
  v.task = task;
  v.target = target.id ?? null;
  v.wait = wait;
  v.job = job;
  if (task === 'work') {
    // Give each worker a distinct station on the side facing the village.
    const slot = s.villagers.filter((other) => other.workplace === target.id).indexOf(v);
    const h = hall(s);
    const angle = Math.atan2(h.x - target.x, h.z - target.z) + [0, 0.7, -0.7][slot];
    const station = {
      x: target.x + Math.sin(angle) * (target.r + 0.25),
      z: target.z + Math.cos(angle) * (target.r + 0.25),
    };
    v.route = route(s, v, station, 0);
  } else {
    v.route = route(s, v, target, target.r ?? (target.size ? 0.42 * target.size : 0));
  }
  v.moving = v.route.length > 0;
  const to = v.moving ? point(v.route.at(-1)) : target;
  v.angle = Math.atan2(to.x - v.x, to.z - v.z);
}

function random(s) {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}

function plan(s, v) {
  if (v.amount) return send(s, v, 'return', hall(s), 0, 'Bringing ' + v.carry);
  if (v.workplace) {
    const b = building(s, v.workplace);
    return send(s, v, 'work', b, 7, TYPES[b.type].job);
  }
  const unclaimed = (item) => !s.villagers.some((other) => other.target === item.id);
  const site = s.buildings.find((b) => b.progress < 1 && unclaimed(b));
  if (site) {
    v.carry = 'wood';
    return send(s, v, 'build', site, 0, 'Building ' + TYPES[site.type].name.toLowerCase());
  }
  const n = s.nodes.find((n) => n.marked && unclaimed(n));
  if (n) return send(s, v, 'gather', n, 3, HARVEST[n.type].job);
  const dest = s.paths[Math.floor(random(s) * s.paths.length)] || hall(s);
  send(s, v, 'roam', dest, 0.8 + 1.6 * random(s), 'Free');
}

function walk(s, v, dt) {
  const grid = gridFor(s);
  const cell = v.route.at(-1);
  const p = point(cell),
    d = distance(p, v);
  const step = dt * (grid[cell] === 2 ? 1.96 : 1.4);
  v.angle = Math.atan2(p.x - v.x, p.z - v.z);
  if (step >= d) {
    Object.assign(v, p);
    v.route.pop();
    v.moving = v.route.length > 0;
    if (!v.moving && (v.task === 'work' || v.task === 'build')) {
      const b = building(s, v.target);
      v.angle = Math.atan2(b.x - v.x, b.z - v.z);
    }
  } else {
    v.x += ((p.x - v.x) * step) / d;
    v.z += ((p.z - v.z) * step) / d;
  }
}

function updateVillager(s, v, dt) {
  if (!v.task) plan(s, v);
  if (v.moving) return walk(s, v, dt);
  v.wait = Math.max(0, v.wait - dt);
  if (v.wait > 0) return;
  if (v.task === 'return') {
    s[v.carry] += v.amount;
    if (v.gathered) {
      s.events.push('+' + v.amount + ' ' + v.carry + ' delivered');
      v.gathered = false;
    }
    v.amount = 0;
  } else if (v.task === 'build') {
    const b = building(s, v.target);
    b.progress = Math.min(1, b.progress + dt / BUILD_TIME);
    if (b.progress < 1) return;
    s.events.push(TYPES[b.type].name + ' completed');
  } else if (v.task === 'gather') {
    const n = s.nodes.find((n) => n.id === v.target);
    const pick = HARVEST[n.type];
    v.carry = pick.resource;
    v.amount = pick.amount;
    v.gathered = true;
    s.nodes.splice(s.nodes.indexOf(n), 1);
    maps.delete(s);
  } else if (v.task === 'work') {
    const b = building(s, v.target),
      t = TYPES[b.type];
    if (!t.yield) return;
    v.carry = t.yield;
    v.amount = t.amount;
    if (b.type === 'farm' && s.buildings.some((m) => m.type === 'mill' && m.workers)) v.amount++;
  }
  stop(v);
  plan(s, v);
}

function dawn(s) {
  s.day++;
  const count = s.villagers.length;
  s.hungry = Math.max(0, count - s.food);
  s.food = Math.max(0, s.food - count);
  const climate = season(s.day);
  const fuel = climate === 'Winter' ? firewood(s) : 0;
  s.cold = s.wood < fuel;
  s.wood = Math.max(0, s.wood - fuel);
  if (climate === 'Winter') {
    if (season(s.day - 1) !== 'Winter') s.warmDays = 0;
    if (!s.cold && !s.hungry) s.warmDays = (s.warmDays || 0) + 1;
  }
  if (s.hungry) {
    s.events.push('Short on food. Assign fishers or pick berries.');
  } else if (s.cold) {
    s.events.push('Short on firewood. Gather trees or staff the lumber camp.');
  } else if (stats(s).beds > count) {
    const h = hall(s);
    const name = addVillager(s, h.x + h.r * Math.sin(h.angle), h.z + h.r * Math.cos(h.angle));
    s.events.push(name + ' joined the village');
  }
  if (climate === 'Autumn' && season(s.day - 1) === 'Summer')
    s.events.push('Autumn · Store wood for two winter mornings');
  if (climate === 'Winter' && !s.cold && !s.hungry) s.events.push('Winter · Used ' + fuel + ' wood for warmth');
}

export function step(s, dt) {
  if (!(dt > 0)) return;
  s.clock += dt;
  for (const v of s.villagers) updateVillager(s, v, dt);
  if (s.clock >= DAY - 1e-9) {
    s.clock = Math.max(0, s.clock - DAY);
    dawn(s);
  }
  if (!s.won && goals(s).every((g) => g.value >= g.target)) {
    s.won = true;
    s.events.push('Your village is thriving!');
  }
  if (s.won && !s.winterWon && winterGoals(s).every((g) => g.value >= g.target)) {
    s.winterWon = true;
    s.events.push('The village weathered winter!');
  }
}
