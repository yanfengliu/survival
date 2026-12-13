import { icon } from './icons.js';
import { TYPES, stats, goals, winterGoals, firewood, HARVEST } from './sim.js';

const command = (action, label, kind = '') =>
  '<button class="btn ' + kind + '" data-action="' + action + '">' + label + '</button>';
const line = (a, b, cls = '') =>
  '<div class="line ' + cls + '"><span>' + a + '</span><span>' + b + '</span></div>';
const heading = (name) =>
  '<header><h2 id="panel-title">' + name + '</h2><button class="close" data-action="close" aria-label="Close">×</button></header>';
const p = (text) => '<p>' + text + '</p>';
export const catalog = ['cottage', 'farm', 'orchard', 'lumber', 'quarry', 'mill'];
const names = { tree: 'Tree', berry: 'Berry bush', rock: 'Boulder' };
export const cost = (t) =>
  '<span class="price">' +
  icon('wood') +
  '<span>' +
  t.wood +
  '</span>' +
  (t.stone ? icon('stone') + '<span>' + t.stone + '</span>' : '') +
  '</span>';

function shortcut(label, ...keys) {
  const caps = keys.map((k) => '<kbd>' + k + '</kbd>').join(' ');
  return `<div class="shortcut">${label}<span>${caps}</span></div>`;
}

function buildMenu(s) {
  const cards = catalog
    .map((type, i) => {
      const t = TYPES[type],
        enough = s.wood >= t.wood && s.stone >= t.stone;
      const art =
        '<span class="thumb" style="background-position:' +
        (i % 3) * 50 +
        '% ' +
        Math.floor(i / 3) * 100 +
        '%"></span>';
      const info = (enough ? '' : 'More supplies needed. ') + t.description;
      return (
        '<button class="card" title="' +
        info +
        '" data-action="place-' +
        type +
        '" ' +
        (enough ? '' : 'disabled') +
        '>' +
        art +
        t.name +
        cost(t) +
        '</button>'
      );
    })
    .join('');
  return heading('Build') + '<div class="grid">' + cards + '</div>';
}
function inspect(s, ui) {
  const b = ui.selected;
  if (!b) return '';
  if (b.name) {
    const job = s.buildings.find((x) => x.id === b.workplace);
    return (
      heading(b.name) +
      line('Activity', b.job) +
      line('Workplace', job ? TYPES[job.type].name : 'Unassigned') +
      (b.carry ? line('Carrying', icon(b.carry)) : '') +
      (job
        ? command('select-' + job.id, 'Manage workplace', 'primary')
        : p('Free villagers help with construction and gathering.')) +
      command('locate', 'Find ' + b.name)
    );
  }
  if (names[b.type]) {
    const pick = HARVEST[b.type];
    return (
      heading(names[b.type]) +
      line('Harvest', icon(pick.resource) + ' +' + pick.amount) +
      command('harvest', b.marked ? 'Cancel gathering' : 'Gather ' + pick.resource, 'primary')
    );
  }
  const t = TYPES[b.type];
  if (ui.panel === 'confirm') {
    const k = b.progress < 1 ? 1 : 0.5;
    return (
      heading((b.progress < 1 ? 'Cancel ' : 'Remove ') + t.name.toLowerCase() + '?') +
      line('Returned supplies', cost({ wood: Math.floor(k * t.wood), stone: Math.floor(k * t.stone) })) +
      '<footer>' +
      command('close', 'Keep') +
      command('demolish', b.progress < 1 ? 'Cancel build' : 'Remove', 'danger') +
      '</footer>'
    );
  }
  let html = heading(t.name) + p(t.description);
  if (b.progress < 1) {
    html +=
      '<div class="line"><span id="builder"></span><span id="completion"></span></div>' +
      '<div class="ticks"><span id="progress"></span></div>';
  } else if (t.max) {
    const team = s.villagers.filter((v) => v.workplace === b.id);
    html +=
      '<div class="line">Workers <button data-action="less" aria-label="Release worker">−</button>' +
      '<strong>' +
      b.workers +
      ' / ' +
      t.max +
      '</strong><button data-action="more" aria-label="Assign worker">+</button></div>' +
      line('Assigned', team.map((v) => v.name).join(', ') || 'None') +
      line('Free villagers', stats(s).idle);
  } else if (b.type === 'cottage') html += line('Village beds', s.villagers.length + ' / ' + stats(s).beds);
  if (b.type === 'hall') html += command('village', 'Village overview', 'primary');
  if (!t.fixed) html += command('confirm', b.progress < 1 ? 'Cancel build' : 'Remove building');
  return html;
}

export function panelContent(s, ui) {
  const { idle, beds, happiness } = stats(s);
  switch (ui.panel) {
    case 'build':
      return buildMenu(s);
    case 'confirm':
    case 'detail':
      return inspect(s, ui);
    case 'journal': {
      const items = s.won ? winterGoals(s) : goals(s);
      const title = s.winterWon ? 'Safe through winter' : s.won ? 'A thriving village' : 'A home by the bay';
      const note = s.winterWon
        ? 'Your neighbors are warm and fed. Keep growing the village at your own pace.'
        : s.won
          ? 'The orchard is growing. Next, help twelve neighbors through a full winter.'
          : 'Make room for new neighbors. Build a cottage for four more beds, then plant an orchard in a clearing.';
      return (
        heading(title) +
        p(note) +
        items
          .map((g) => {
            const met = s.winterWon || g.value >= g.target;
            return line(
              g.label,
              met ? 'Done' : g.value + ' / ' + g.target,
              met ? 'goal complete' : 'goal',
            );
          })
          .join('') +
        '<hr>' +
        p(
          s.won
            ? 'Days 6 and 7 of each week are winter. Store one food per villager and one wood per pair for each dawn.'
            : 'Each dawn, everyone eats one food. A new villager joins if everyone ate and there’s a free bed.',
        ) +
        command('build', 'Build', 'primary')
      );
    }
    case 'supplies':
      return (
        heading('Village stores') +
        line(icon('food') + 'Food', s.food) +
        line(icon('wood') + 'Wood', s.wood) +
        line(icon('stone') + 'Stone', s.stone) +
        '<hr>' +
        p('Meals needed at dawn · ' + s.villagers.length) +
        p('Winter firewood per morning · ' + firewood(s)) +
        p(
          'Mark trees, boulders and berry bushes for gathering. Free villagers deliver the supplies to the hall.',
        ) +
        command('gather', 'Gather resources', 'primary')
      );
    case 'village':
      return (
        heading('Willow Bay') +
        line(icon('people') + 'Villagers', s.villagers.length + ' / ' + beds + ' beds') +
        line(icon('happy') + 'Happiness', happiness + '%') +
        line('Free to build and gather', idle) +
        '<hr>' +
        p(
          s.hungry
            ? s.hungry + ' went hungry this morning. Staff the field or dock to grow your food supply.'
            : 'Select a workplace to assign villagers. Keep one free for building and gathering.',
        ) +
        '<div class="roster">' +
        s.villagers
          .map(
            (v) =>
              '<button data-action="select-' +
              v.id +
              '">' +
              v.name +
              '<span class="muted">' +
              v.job +
              '</span></button>',
          )
          .join('') +
        '</div>'
      );
    case 'conflict':
      return (
        '<h2 id="panel-title">Two villages open</h2>' +
        p('Another tab saved a different village. This game is paused. Choose which progress to keep.') +
        command('reload', 'Load the other save', 'primary') +
        command('replace', 'Overwrite with this village')
      );
    case 'settings':
      return (
        heading('Settings') +
        p(
          ui.saveOK
            ? 'Progress saves in this browser.'
            : 'Browser storage unavailable. This game will last until you close the page.',
        ) +
        line('Sound effects', '<button data-action="sound" aria-label="Sound effects" aria-pressed="' + ui.sound + '">' + (ui.sound ? 'On' : 'Off') + '</button>') +
        line(
          'Full screen <kbd>F</kbd>',
          '<button data-action="fullscreen" aria-label="Toggle full screen">' + (document.fullscreenElement ? 'Exit' : 'Enter') + '</button>',
        ) +
        '<hr>' +
        shortcut('Pan and zoom', 'Drag', 'Scroll') +
        shortcut('Orbit and recenter', 'Q', 'E', 'Home') +
        shortcut('Pause and speed', 'Space', '1', '2', '3') +
        shortcut('Build and rotate', 'B', 'R') +
        shortcut('Close tool', 'Esc') +
        command('restart', 'Start a new village')
      );
    case 'restart':
      return (
        heading('Start over?') +
        p('This replaces your village and all its progress.') +
        '<footer>' +
        command('settings', 'Keep playing') +
        command('reset', 'Start over', 'danger') +
        '</footer>'
      );
    default:
      return '';
  }
}

export function hint(ui) {
  const btn = (id, text) => '<button data-action="' + id + '">' + text + '</button>';
  const cancel = btn('close', 'Done');
  if (ui.type)
    return (
      '<strong>' +
      TYPES[ui.type].name +
      '</strong>' +
      (ui.error || 'Click to place') +
      btn('rotate', 'Turn · R') +
      btn('close', 'Cancel')
    );
  if (ui.tool === 'gather') return 'Select trees, rocks or berries. Click again to unmark.' + cancel;
  if (ui.tool === 'remove') return 'Select a building to remove' + cancel;
  if (ui.tool === 'path' || ui.tool === 'erase')
    return (
      (ui.tool === 'path' ? 'Drag to draw a path' : 'Drag to erase paths') +
      (ui.tool === 'path' ? btn('erase', 'Eraser') : btn('path', 'Draw')) +
      cancel
    );
  return '';
}
