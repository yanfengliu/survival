import { icon } from './icons.js';
import { DAY, stats, season } from './sim.js';
import { panelContent, hint } from './panels.js';
const $ = (id) => document.getElementById(id);
const actions = (name) => document.querySelector('[data-action="' + name + '"]');
const supplies = { people: 'Villagers and beds', food: 'Food', wood: 'Wood', stone: 'Stone', happy: 'Happiness' };
const tools = { build: 'Build', gather: 'Gather', path: 'Paths', remove: 'Remove', village: 'Village' };
const button = (id, title, content) =>
  '<button data-action="' + id + '" aria-label="' + title + '" title="' + title + '">' + content + '</button>';
const speeds = ['Pause', 'Play', 'Double speed', 'Quadruple speed'];
function speedIcon(i) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 32 24">' +
    (i === 0
      ? '<rect x="8" y="3" width="6" height="18" rx="1.7"/><rect x="18" y="3" width="6" height="18" rx="1.7"/>'
      : Array.from(
          { length: i },
          (_, j) =>
            '<path transform="translate(' +
            (16 - (i * 9) / 2 + 9 * j) +
            ' 0) scale(' +
            (i === 1 ? 1.3 : 1) +
            ' 1)" d="M0 4Q0 1 2 3L11 11Q12 12 11 13L2 21Q0 23 0 20Z"/>',
        ).join('')) +
    '</svg>'
  );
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
  return (s, camera, ui) => {
    const { beds, happiness } = stats(s);
    const fields = {
      people: s.villagers.length + '<small>/' + beds + '</small>',
      happy: happiness + '%',
      day: 'Day ' + s.day + ' · ' + season(s.day),
      food: s.food,
      wood: s.wood,
      stone: s.stone,
    };
    for (const [key, value] of Object.entries(fields)) if (old[key] !== value) $(key).innerHTML = value;
    old = fields;
    $('day-art').style.setProperty('--phase', (s.clock / DAY) * 100 + '%');
    $('needle').style.transform = 'rotate(' + -camera.yaw + 'rad)';
    speeds.forEach((_, i) => actions('speed' + i).classList.toggle('active', ui.speed === [0, 1, 2, 4][i]));
    for (const k of Object.keys(tools))
      actions(k).classList.toggle(
        'active',
        k === ui.tool || k === ui.panel || (k === 'path' && ui.tool === 'erase'),
      );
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
