import { icon } from './icons.js';
import { DAY, stats, season } from './sim.js';
import { panelContent, hint } from './panels.js';
const $ = (id) => document.getElementById(id);
const actions = (name) => document.querySelector('[data-action="' + name + '"]');
const supplies = { people: 'Villagers and beds', food: 'Food', wood: 'Wood', stone: 'Stone', happy: 'Happiness' };
const tools = { build: 'Build', gather: 'Gather', path: 'Paths', remove: 'Remove', village: 'Village' };
const keys = { build: 'B', gather: 'G', path: 'P', village: 'V', speed0: 'Space', speed1: '1', speed2: '2', speed3: '3' };
function button(id, title, content) {
  const tip = keys[id] ? title + ' (' + keys[id] + ')' : title;
  return `<button data-action="${id}" aria-label="${title}" title="${tip}">${content}</button>`;
}
function highlight(name, selected) {
  const button = actions(name);
  if (button.getAttribute('aria-pressed') === String(selected)) return;
  button.classList.toggle('active', selected);
  button.setAttribute('aria-pressed', String(selected));
}

const speeds = ['Pause', 'Play', 'Double speed', 'Quadruple speed'];
function speedIcon(i) {
  const symbols = [
    'M9 4H14V20H9Z M18 4H23V20H18Z',
    'M11 3L25 12L11 21Z',
    'M5 4L15 12L5 20Z M17 4L27 12L17 20Z',
    'M1 4L10 12L1 20Z M11 4L20 12L11 20Z M21 4L30 12L21 20Z',
  ];
  return `<svg aria-hidden="true" viewBox="0 0 32 24"><path d="${symbols[i]}"/></svg>`;
}
export function hud() {
  $('day-art').innerHTML = icon('day');
  $('stock').innerHTML = Object.entries(supplies)
    .map(([k, title]) => button(k, title, icon(k) + '<span id="' + k + '"></span>'))
    .join('<i></i>');
  $('tools').innerHTML = Object.entries(tools)
    .map(([k, title]) => button(k, title, icon(k) + title))
    .join('');
  for (const item of ['journal', 'settings']) actions(item).innerHTML = icon(item);
  $('speed').innerHTML = speeds.map((name, i) => button('speed' + i, name, speedIcon(i))).join('');
  let old = {},
    lastPanel = '',
    lastHint = '',
    lastMarkers = '';
  return (s, camera, ui, speed) => {
    const { beds, happiness } = stats(s);
    const fields = {
      people: s.villagers.length + '<small>/' + beds + '</small>',
      happy: happiness + '%',
      day: 'Day ' + s.day + ' · ' + season(s.day),
      food: s.food,
      wood: s.wood,
      stone: s.stone,
    };
    for (const [key, value] of Object.entries(fields)) {
      if (old[key] === value) continue;
      const field = $(key);
      field.innerHTML = value;
      if (key in supplies) field.parentElement.setAttribute('aria-label', supplies[key] + ' ' + field.textContent);
    }
    old = fields;
    $('day-art').style.setProperty('--phase', (s.clock / DAY) * 100 + '%');
    $('needle').style.transform = 'rotate(' + -camera.yaw + 'rad)';
    speeds.forEach((_, i) => highlight('speed' + i, speed === [0, 1, 2, 4][i]));
    for (const k of Object.keys(tools)) {
      highlight(k, k === ui.tool || k === ui.panel || (k === 'path' && ui.tool === 'erase'));
    }
    highlight('settings', ui.panel === 'settings' || ui.panel === 'restart');
    highlight('journal', ui.panel === 'journal');
    const content = ui.panel ? panelContent(s, ui) : '';
    if (content !== lastPanel) {
      const scroll = $('panel').querySelector('.roster')?.scrollTop;
      $('panel').hidden = !content;
      $('panel').dataset.panel = ui.panel;
      $('panel').innerHTML = lastPanel = content;
      if (scroll && ui.panel === 'village') $('panel').querySelector('.roster').scrollTop = scroll;
    }
    if (ui.panel === 'detail' && ui.selected?.progress < 1) {
      // Keep the inspector buttons mounted throughout a click, even at 4× speed.
      const who = s.villagers.find((v) => v.target === ui.selected.id);
      const percent = Math.floor(100 * ui.selected.progress) + '%';
      $('builder').textContent = who ? 'Builder · ' + who.name : 'Waiting for a builder';
      $('completion').textContent = percent;
      $('progress').style.width = percent;
    }
    const help = hint(ui);
    if (help !== lastHint) {
      $('instruction').innerHTML = lastHint = help;
      $('instruction').hidden = !help;
    }
    const markers = s.buildings
      .filter((b) => b.progress < 1)
      .map((b) => {
        const p = camera.project(b, 1.71);
        return (
          '<span class="marker" style="left:' +
          p.x +
          'px;top:' +
          p.y +
          'px"><em style="--percent:' +
          b.progress * 100 +
          '%"></em></span>'
        );
      })
      .join('');
    if (lastMarkers !== markers) $('markers').innerHTML = lastMarkers = markers;
  };
}
