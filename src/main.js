import { hud } from './hud.js';
import { createScene } from './scene.js';
import { Camera } from './camera.js';
import {
  start,
  step,
  stats,
  goals,
  winterGoals,
  season,
  build,
  checkBuild,
  remove,
  gather,
  staff,
  path,
  TYPES,
  DAY,
} from './sim.js';

const canvas = document.getElementById('scene');
const camera = new Camera(canvas);
const update = hud();
const ui = { panel: '', tool: '', type: '', speed: 1, angle: 0.52, sound: true, saveOK: true };
const key = 'willow-bay:v1';
let lastSave = null;
let s,
  lastSpeed = 1,
  toastTimer,
  audio;
let pointer = null,
  drag = null;
const keys = new Set();
const menu = document.getElementById('hud');
const journal = menu.querySelector('[data-action="journal"]');

function toast(message, time = 2350) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), time);
}

function restore() {
  try {
    lastSave = localStorage.getItem(key);
    const save = JSON.parse(lastSave);
    if (save?.state?.buildings?.length && save.state.villagers?.length) {
      s = save.state;
      ui.sound = save.sound;
      if (save.read) journal.classList.remove('unread');
    }
  } catch {
    ui.saveOK = false;
  }
  s ??= start();
}
function conflict() {
  if (ui.panel !== 'conflict') open('conflict');
  update(s, camera, ui, currentSpeed());
}
function save(replace = false) {
  if (ui.panel === 'conflict' && replace !== true) return;
  try {
    // A background tab can close before it receives the storage event.
    if (replace !== true && localStorage.getItem(key) !== lastSave) return conflict();
    const next = JSON.stringify({ state: s, sound: ui.sound, read: !journal.classList.contains('unread') });
    if (next !== lastSave || replace === true) localStorage.setItem(key, next);
    lastSave = next;
    ui.saveOK = true;
  } catch {
    if (ui.saveOK) toast('Could not save. Check your browser storage.');
    ui.saveOK = false;
  }
}
restore();
let draw;
try {
  draw = createScene(canvas);
} catch (error) {
  menu.textContent = error.message;
  menu.style.padding = '2rem';
  throw error;
}

function chime(frequency = 485, seconds = 0.097) {
  if (!ui.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const oscillator = audio.createOscillator(),
    gain = audio.createGain();
  oscillator.frequency.value = frequency;
  const now = audio.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.046, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + seconds);
}

const modal = () => ['settings', 'restart', 'confirm', 'conflict'].includes(ui.panel);
const currentSpeed = () => (modal() ? 0 : ui.speed);
function clear() {
  Object.assign(ui, { panel: '', tool: '', type: '', selected: null, hover: null, error: '', drawing: false });
  drag = null;
}
function open(panel) {
  clear();
  ui.panel = panel;
  if (panel === 'journal') journal.classList.remove('unread');
}
function select(item, confirm = false) {
  clear();
  if (item) {
    ui.selected = item;
    ui.panel = confirm ? 'confirm' : 'detail';
  }
}
function speed(value) {
  if (modal()) clear();
  ui.speed = value;
  if (value) lastSpeed = value;
}
function pause() {
  speed(ui.speed ? 0 : lastSpeed);
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast('Full screen is unavailable in this window.');
  }
}
function result(message, success) {
  if (message) {
    toast(message);
    chime(188, 0.16);
    return false;
  }
  if (success) toast(success);
  return true;
}

function action(id) {
  if (ui.panel === 'conflict') {
    if (id === 'reload') location.reload();
    if (id === 'replace') {
      save(true);
      if (ui.saveOK) clear();
    }
    return;
  }
  const b = ui.selected;
  if (id.startsWith('speed')) speed([0, 1, 2, 4][Number(id.slice(-1))]);
  else if (id.startsWith('place-')) {
    clear();
    ui.tool = 'build';
    ui.type = id.slice(6);
    ui.angle = 0.52;
  } else if (id.startsWith('select-')) {
    const item = [...s.buildings, ...s.villagers].find((v) => v.id === id.slice(7));
    select(item);
    if (item) camera.center(item.x, item.z);
  } else
    switch (id) {
      case 'close':
        clear();
        break;
      case 'home':
      case 'north':
        camera.home();
        clear();
        break;
      case 'in':
      case 'out':
        camera.magnify(id === 'in' ? 1.21 : 1 / 1.21);
        break;
      case 'fullscreen':
        fullscreen();
        break;
      case 'sound':
        ui.sound = !ui.sound;
        break;
      case 'reset':
        clearTimeout(toastTimer);
        document.getElementById('toast').hidden = true;
        s = start();
        clear();
        camera.home();
        speed(1);
        journal.classList.add('unread');
        save();
        break;
      case 'rotate':
        ui.angle += Math.PI / 4;
        break;
      case 'build':
      case 'village':
      case 'journal':
      case 'settings':
      case 'restart':
        if (id === ui.panel) clear();
        else open(id);
        break;
      case 'people':
      case 'happy':
        open('village');
        break;
      case 'food':
      case 'wood':
      case 'stone':
        open('supplies');
        break;
      case 'path':
      case 'erase':
      case 'gather':
      case 'remove': {
        const tool = id === ui.tool ? '' : id;
        clear();
        ui.tool = tool;
        break;
      }
      case 'less':
      case 'more':
        if (b) result(staff(s, b.id, id === 'less' ? -1 : 1));
        break;
      case 'harvest':
        if (b && result(gather(s, b.id))) clear();
        break;
      case 'confirm':
        if (b) ui.panel = 'confirm';
        break;
      case 'demolish':
        if (b && result(remove(s, b.id), 'Supplies returned')) clear();
        break;
      case 'locate':
        if (b) camera.center(b.x, b.z);
        break;
    }
  refresh();
}
menu.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  action(btn.dataset.action);
  chime();
  btn.blur();
});

// Project each silhouette as a vertical capsule. Prefer people in front of buildings.
function pick(x, y) {
  let found = null,
    best = Infinity;
  const test = (entity, r, h, priority = 0) => {
    const foot = camera.project(entity),
      head = camera.project(entity, h);
    const dx = x - foot.x,
      dy = Math.max(head.y - y, y - foot.y, 0);
    const dist = Math.hypot(dx, dy) / Math.max(10, r * camera.scale);
    if (dist <= 1 && dist + priority < best) {
      best = dist + priority;
      found = entity;
    }
  };
  if (!ui.tool) for (const v of s.villagers) test(v, 0.291, 0.998, -0.71);
  if (ui.tool !== 'gather') {
    for (const b of s.buildings) {
      const heights = { mill: 3.9, hall: 2.94, cottage: 2.39, farm: 0.59, dock: 0.2, well: 1.58 };
      test(b, b.r * 0.863, b.progress < 1 ? 0.814 : (heights[b.type] ?? 1.25));
      if (b.type === 'dock') {
        const tip = camera.project({ x: b.x + Math.sin(b.angle) * 2.41, z: b.z + Math.cos(b.angle) * 2.41 });
        if (Math.hypot(x - tip.x, y - tip.y) < 1.19 * camera.scale && best > 0.4) {
          best = 0.4;
          found = b;
        }
      }
    }
  }
  if (ui.tool !== 'remove') {
    for (const n of s.nodes) {
      const h = n.type === 'tree' ? 2.64 : 0.59;
      test(n, n.size * (n.type === 'tree' ? 0.811 : 0.66), h * n.size, 0.044);
    }
  }
  return found;
}
function refresh() {
  const p = pointer;
  ui.cursor = p ? camera.ground(p.x, p.y) : null;
  ui.error = ui.cursor && ui.type ? checkBuild(s, ui.type, ui.cursor.x, ui.cursor.z) : '';
  const canPick = p && !ui.type && !['path', 'erase'].includes(ui.tool) && !modal() && !drag;
  ui.hover = canPick ? pick(p.x, p.y) : null;
  canvas.style.cursor = drag ? 'grabbing' : ui.hover ? 'pointer' : ui.tool ? 'crosshair' : 'grab';
  update(s, camera, ui, currentSpeed());
}
function click(p) {
  const { x, z } = camera.ground(p.x, p.y);
  if (modal()) {
    clear();
    return;
  }
  if (ui.type) {
    const name = TYPES[ui.type].name;
    // The placement ribbon follows the pointer and always describes the current site.
    if (!build(s, ui.type, x, z, ui.angle)) {
      toast(name + ' construction queued');
      clear();
      chime(329, 0.23);
      save();
    }
    return;
  }
  const hit = pick(p.x, p.y);
  if (ui.tool === 'gather') {
    if (result(gather(s, hit?.id))) chime(627);
  } else if (ui.tool === 'remove') {
    if (!hit) toast('Select a building');
    else if (TYPES[hit.type].fixed) toast('This building must stay');
    else select(hit, true);
  } else {
    select(hit);
    if (hit) chime();
  }
}
function paint(p) {
  const end = camera.ground(p.x, p.y),
    from = drag.from || end;
  const n = Math.max(1, Math.ceil(Math.hypot(end.x - from.x, end.z - from.z) / 0.281));
  for (let i = 1; i <= n; i++) {
    const message = path(
      s,
      from.x + ((end.x - from.x) * i) / n,
      from.z + ((end.z - from.z) * i) / n,
      ui.tool === 'erase',
    );
    if (message && !drag.warned) {
      toast(message);
      drag.warned = true;
    }
  }
  drag.from = end;
}
const point = (e) => ({ x: e.clientX, y: e.clientY });
canvas.addEventListener('pointerdown', (e) => {
  if (drag || ui.panel === 'conflict') return;
  canvas.setPointerCapture(e.pointerId);
  pointer = point(e);
  drag = { ...pointer, button: e.button, id: e.pointerId, first: pointer };
  if (e.button === 0 && ['path', 'erase'].includes(ui.tool)) {
    ui.drawing = true;
    paint(pointer);
  }
});
canvas.addEventListener('pointermove', (e) => {
  pointer = point(e);
  if (!drag || drag.id !== e.pointerId) return;
  if (ui.drawing) {
    paint(pointer);
    return;
  }
  if (Math.hypot(pointer.x - drag.first.x, pointer.y - drag.first.y) > 4) drag.moved = true;
  if (!drag.moved) return;
  const dx = drag.x - pointer.x,
    dy = drag.y - pointer.y;
  if (drag.button === 2) camera.yaw -= dx * 0.008;
  else camera.pan(dx, dy);
  Object.assign(drag, pointer);
});
canvas.addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  pointer = point(e);
  if (ui.drawing) paint(pointer);
  else if (!drag.moved) {
    if (drag.button === 2) clear();
    else if (drag.button === 0) click(pointer);
  }
  drag = null;
  ui.drawing = false;
  refresh();
});
canvas.addEventListener('pointercancel', () => {
  drag = null;
  ui.drawing = false;
  pointer = null;
});
canvas.addEventListener('pointerleave', () => {
  if (!drag) pointer = null;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    camera.magnify(Math.exp(-Math.max(-260, Math.min(260, e.deltaY)) * 0.00155), e.clientX, e.clientY);
  },
  { passive: false },
);

const commands = {
  b: 'build',
  g: 'gather',
  p: 'path',
  v: 'village',
  j: 'journal',
  r: 'rotate',
  f: 'fullscreen',
  home: 'home',
  '=': 'in',
  '+': 'in',
  '-': 'out',
  escape: 'close',
  1: 'speed1',
  2: 'speed2',
  3: 'speed3',
};
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey || ui.panel === 'conflict') return;
  if (e.key === ' ' && e.target.tagName === 'BUTTON') return;
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's', 'q', 'e'].includes(k)) {
    e.preventDefault();
    keys.add(k);
  } else if (commands[k] || k === ' ') {
    e.preventDefault();
    if (!e.repeat) {
      if (k === ' ') pause();
      else action(commands[k]);
    }
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => {
  keys.clear();
  drag = null;
  ui.drawing = false;
});
window.addEventListener('resize', () => camera.resize());
window.addEventListener('storage', (event) => {
  if (
    event.storageArea === localStorage &&
    (event.key === key || event.key === null) &&
    localStorage.getItem(key) !== lastSave
  )
    conflict();
});
window.addEventListener('pagehide', () => save());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
  last = performance.now();
});

let last = performance.now(),
  sinceSave = 0,
  previousFrame;
function advance(ms) {
  const down = (a, b) => Number(keys.has(a) || keys.has(b));
  const dx = down('d', 'arrowright') - down('a', 'arrowleft'),
    dy = down('s', 'arrowdown') - down('w', 'arrowup');
  camera.pan(dx * ms * 0.502, dy * ms * 0.502);
  camera.yaw += (down('e') - down('q')) * 0.00152 * ms;
  let seconds = (ms * currentSpeed()) / 1000;
  const won = s.won,
    winterWon = s.winterWon;
  while (seconds > 1e-9) {
    const dt = Math.min(seconds, 0.05);
    step(s, dt);
    seconds -= dt;
  }
  if (ui.selected?.size && !s.nodes.includes(ui.selected)) clear();
  while (s.events.length) toast(s.events.shift());
  if ((!won && s.won) || (!winterWon && s.winterWon)) {
    open('journal');
    chime(784, 0.52);
  }
  refresh();
  // Avoid continuously redrawing a motionless village when paused or reading settings.
  const frame = [
    s.day,
    s.clock,
    s.paths.length,
    s.buildings.length,
    camera.x,
    camera.z,
    camera.zoom,
    camera.yaw,
    camera.w,
    camera.h,
    ui.type,
    ui.angle,
    ui.tool,
    ui.selected?.id,
    ui.hover?.id,
    ui.cursor?.x,
    ui.cursor?.z,
    ui.drawing,
    ...s.nodes.filter((n) => n.marked).map((n) => n.id),
  ].join('|');
  if (previousFrame !== frame) {
    draw(s, camera, ui);
    previousFrame = frame;
  }
  sinceSave += ms;
  if (sinceSave >= 4000) {
    save();
    sinceSave = 0;
  }
}
function tick(now) {
  if (!document.hidden) advance(Math.max(0, Math.min(250, now - last)));
  last = now;
  requestAnimationFrame(tick);
}
window.advanceTime = (ms) => {
  if (Number.isFinite(ms) && ms >= 0) {
    advance(ms);
    last = performance.now();
  }
};
window.render_game_to_text = () =>
  JSON.stringify(
    {
      mode: ui.panel || ui.tool || 'village',
      tool: ui.tool,
      placing: ui.type,
      selection: ui.selected?.id,
      day: s.day,
      clock: s.clock,
      dayLength: DAY,
      speed: currentSpeed(),
      food: s.food,
      wood: s.wood,
      stone: s.stone,
      ...stats(s),
      season: season(s.day),
      cold: s.cold,
      won: s.won,
      winterWon: s.winterWon,
      goals: s.won ? winterGoals(s) : goals(s),
      error: ui.error,
      paths: s.paths.length,
      coordinates: 'World +x east, +z south. Pixel centers from top left. Drag to pan, wheel zoom, Q/E orbit.',
      camera: { x: camera.x, z: camera.z, zoom: camera.zoom, yaw: camera.yaw },
      buildings: s.buildings.map((b) => ({ ...b, pixel: camera.project(b, 0.44) })),
      villagers: s.villagers.map(({ id, name, x, z, moving, carry, job, workplace }) => ({
        id,
        name,
        x,
        z,
        moving,
        carry,
        job,
        workplace,
        pixel: camera.project({ x, z }, 0.54),
      })),
      resources: s.nodes
        .filter((n) => n.marked || Math.hypot(n.x - camera.x, n.z - camera.z) < camera.width * 0.5)
        .map((n) => [n.id, n.type, n.x, n.z, !!n.marked]),
    },
    (_, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v),
  );
advance(0);
requestAnimationFrame(tick);
