import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAY,
  HARVEST,
  TYPES,
  build,
  checkBuild,
  gather,
  goals,
  path,
  remove,
  staff,
  start,
  stats,
  step,
} from '../src/sim.js';
import { land } from '../src/world.js';

const get = (s, type) => s.buildings.find((b) => b.type === type);
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const stock = (s) => [s.wood, s.stone, s.food];

function advance(s, seconds) {
  for (let i = 0; i < Math.round(seconds * 20); i++) step(s, 0.05);
}

function until(s, condition) {
  for (let i = 0; i < 20 * DAY && !condition(); i++) step(s, 0.05);
  assert.ok(condition(), 'expected the task to finish within a day');
}

// Isolate single jobs without special test modes or extra resources.
function unstaffed() {
  const s = start();
  for (const b of s.buildings) {
    while (b.workers) assert.equal(staff(s, b.id, -1), '');
  }
  return s;
}

test('people walk on land around occupied buildings and work at distinct stations', () => {
  const s = start();
  const initial = structuredClone(s.villagers);
  for (let i = 0; i < 1200; i++) {
    step(s, 0.05);
    for (const v of s.villagers) {
      assert.ok(land(v.x, v.z) > 0);
      assert.ok(s.buildings.every((b) => distance(b, v) > b.r * 0.8));
      assert.ok(Number.isFinite(v.angle));
    }
    if (i === 120) {
      assert.ok(s.villagers.every((v, index) => distance(v, initial[index]) > 0.5));
      const farmers = s.villagers.filter((v) => v.workplace === get(s, 'farm').id);
      assert.equal(farmers.length, 2);
      assert.ok(distance(...farmers) > 0.6);
    }
  }
  assert.equal(s.day, 2);
  assert.equal(s.villagers.length, 8);
  assert.ok(s.food > 18 && s.wood > 32);
});

test('invalid placements leave supplies and the settlement untouched', () => {
  const s = start();
  const { x, z } = get(s, 'hall');
  const before = structuredClone(s);
  for (const [type, a, b] of [
    ['well', 6, -8],
    ['unknown', 6, -8],
    ['farm', 0, 30],
    ['farm', x, z],
  ]) {
    assert.ok(checkBuild(s, type, a, b));
    assert.ok(build(s, type, a, b));
  }
  const tree = s.nodes.find((n) => n.type === 'tree' && n.z < -12 && land(n.x, n.z) > 4);
  assert.match(build(s, 'quarry', tree.x, tree.z), /Gather/);
  assert.deepEqual(s, before);
  s.wood = 0;
  assert.match(build(s, 'cottage', -11.5, -5), /wood/);
  assert.equal(s.stone, before.stone);
});

test('incomplete pointer positions and paused frames cannot corrupt pending orders or roads', () => {
  const s = start();
  assert.equal(gather(s, s.nodes[0].id), '');
  const before = structuredClone(s);
  assert.ok(path(s, NaN, 1, true));
  assert.ok(path(s, 1, undefined));
  assert.ok(build(s, 'cottage', -11.5, -5, NaN));
  step(s, 0);
  assert.deepEqual(s, before);
});

test('construction requires a builder to reach the site and cancellation refunds the full cost', () => {
  const s = unstaffed();
  const before = stock(s);
  assert.equal(build(s, 'quarry', 6, -8, Math.PI), '');
  const site = get(s, 'quarry');
  assert.equal(site.angle, Math.PI);
  assert.equal(s.wood, before[0] - TYPES.quarry.wood);
  assert.ok(staff(s, site.id, 1));
  advance(s, 0.2);
  assert.equal(s.villagers.filter((v) => v.target === site.id).length, 1);
  assert.equal(site.progress, 0);
  until(s, () => site.progress > 0);
  const builder = s.villagers.find((v) => v.target === site.id);
  assert.ok(distance(builder, site) < site.r + 0.5);
  assert.equal(remove(s, site.id), '');
  assert.ok(remove(s, site.id));
  advance(s, 15);
  assert.deepEqual(stock(s), before);
  assert.equal(get(s, 'quarry'), undefined);
});

test('finished workplaces release workers on demolition and a load in transit is delivered once', () => {
  const s = unstaffed();
  const before = stock(s);
  assert.equal(build(s, 'quarry', 6, -8), '');
  const quarry = get(s, 'quarry');
  until(s, () => quarry.progress === 1);
  assert.equal(staff(s, quarry.id, 1), '');
  until(s, () => s.villagers.some((v) => v.carry === 'stone'));
  assert.equal(s.stone, before[1]);
  assert.equal(remove(s, quarry.id), '');
  assert.equal(stats(s).idle, s.villagers.length);
  advance(s, 15);
  assert.equal(s.wood, before[0] - Math.ceil(TYPES.quarry.wood / 2));
  assert.equal(s.stone, before[1] + 2);
});

test('one working windmill doubles farm deliveries, and the last builder cannot be staffed', () => {
  const firstHarvest = (milling) => {
    const s = unstaffed();
    const food = s.food;
    if (milling) assert.equal(staff(s, get(s, 'mill').id, 1), '');
    assert.equal(staff(s, get(s, 'farm').id, 1), '');
    until(s, () => s.food !== food);
    return s.food - food;
  };
  assert.equal(firstHarvest(true), 2 * firstHarvest(false));
  const s = start();
  const farm = get(s, 'farm');
  assert.equal(staff(s, farm.id, 1), '');
  assert.ok(staff(s, farm.id, 1));
  assert.equal(staff(s, get(s, 'dock').id, 1), '');
  assert.ok(staff(s, get(s, 'lumber').id, 1));
  assert.equal(stats(s).idle, 1);
  assert.equal(staff(s, farm.id, -1), '');
  for (const b of s.buildings) assert.equal(b.workers, s.villagers.filter((v) => v.workplace === b.id).length);
});

test('gather orders can be cancelled, then each node pays exactly once on return to the hall', () => {
  const s = unstaffed();
  for (const [type, { resource, amount }] of Object.entries(HARVEST)) {
    const node = s.nodes.find((n) => n.type === type);
    const inventory = s[resource];
    assert.equal(gather(s, node.id), '');
    advance(s, 0.2);
    assert.equal(s.villagers.filter((v) => v.target === node.id).length, 1);
    assert.equal(gather(s, node.id), '');
    assert.ok(!node.marked && s.nodes.includes(node));
    assert.equal(gather(s, node.id), '');
    until(s, () => !s.nodes.includes(node));
    assert.equal(s[resource], inventory);
    assert.ok(gather(s, node.id));
    until(s, () => s[resource] > inventory);
    assert.equal(s[resource], inventory + amount);
  }
});

test('player paths speed deliveries, ignore duplicate stamps and can be erased', () => {
  const trip = (roads) => {
    const s = unstaffed();
    const wood = s.wood;
    const original = s.paths;
    for (const p of original) assert.equal(path(s, p.x, p.z, true), '');
    assert.equal(s.paths.length, 0);
    assert.ok(path(s, 0, 30));
    assert.ok(path(s, get(s, 'hall').x, get(s, 'hall').z));
    if (roads) {
      for (const p of original) path(s, p.x, p.z);
      const count = s.paths.length;
      assert.ok(count > 0);
      for (const p of original) path(s, p.x, p.z);
      assert.equal(s.paths.length, count);
    }
    assert.equal(staff(s, get(s, 'lumber').id, 1), '');
    until(s, () => s.wood > wood);
    return s.clock;
  };
  assert.ok(trip(true) < trip(false));
});

test('hunger delays arrivals, then sufficient food and beds restore growth', () => {
  const s = unstaffed();
  for (const type of ['dock', 'hall', 'well', 'cottage']) assert.ok(remove(s, get(s, type).id));
  assert.equal(build(s, 'cottage', -11.5, -5), '');
  s.food = 0;
  advance(s, DAY);
  assert.equal(s.villagers.length, 8);
  assert.equal(s.hungry, 8);
  assert.equal(s.food, 0);
  const low = stats(s).happiness;
  for (const n of s.nodes.filter((n) => n.type === 'berry').slice(0, 2)) assert.equal(gather(s, n.id), '');
  advance(s, DAY);
  assert.equal(s.hungry, 0);
  assert.equal(s.food, 2);
  assert.equal(s.villagers.length, 9);
  assert.ok(stats(s).happiness > low);
  assert.ok(remove(s, get(s, 'cottage').id));
});

test('a JSON round trip preserves ongoing work, and the village keeps growing after victory', () => {
  const s = start();
  assert.equal(build(s, 'cottage', -11.5, -5), '');
  assert.equal(build(s, 'orchard', 6, -8), '');
  advance(s, 10);
  assert.ok(s.buildings.some((b) => b.progress > 0 && b.progress < 1));
  const restored = JSON.parse(JSON.stringify(s));
  for (const village of [s, restored]) {
    advance(village, DAY - 10);
    assert.equal(village.won, false);
    advance(village, DAY);
    assert.equal(village.day, 3);
    assert.equal(village.won, true);
    assert.ok(goals(village).every((g) => g.value >= g.target));
    advance(village, DAY);
    assert.equal(village.villagers.length, 11);
  }
  assert.deepEqual(restored, s);
});

test('a stocked settlement can finish both journal chapters during its first week', () => {
  const s = start();
  assert.equal(build(s, 'cottage', -11.5, -5), '');
  assert.equal(build(s, 'orchard', 6, -8), '');
  advance(s, DAY * 5);
  assert.equal(s.warmDays, 1);
  assert.equal(s.winterWon, false);
  advance(s, DAY);
  assert.equal(s.won, true);
  assert.equal(s.winterWon, true);
  assert.equal(s.warmDays, 2);
  assert.equal(s.villagers.length, 12);
});

test('a firewood shortage delays arrivals and a later warm dawn restores them', () => {
  const s = unstaffed();
  assert.equal(build(s, 'cottage', -11.5, -5), '');
  advance(s, 30);
  s.day = 5;
  s.food = 60;
  s.wood = 3;
  advance(s, DAY - 30);
  assert.equal(s.wood, 0);
  assert.equal(s.cold, true);
  assert.equal(s.villagers.length, 8);
  s.wood = 6;
  advance(s, DAY);
  assert.equal(s.wood, 2);
  assert.equal(s.cold, false);
  assert.equal(s.warmDays, 1);
  assert.equal(s.villagers.length, 9);
});
