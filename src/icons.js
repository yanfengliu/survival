// Draw at 64 units. Only silhouettes need a dark keyline at toolbar size.
const ink = '#563728';
const light = '#fff3bc';
const outline = (width) => (width ? ` stroke="${ink}" stroke-width="${width}"` : '');
const fill = (color, d, width) => `<path fill="${color}" d="${d}"${outline(width)}/>`;
const line = (color, d, width) => `<path fill="none" stroke="${color}" stroke-width="${width}" d="${d}"/>`;
const dot = (color, x, y, r, width) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"${outline(width)}/>`;
const turn = (angle, x, y, body) => `<g transform="rotate(${angle} ${x} ${y})">${body}</g>`;
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');

const day = [
  dot('#75cadd', 32, 32, 30),
  fill('#b5e4e0', 'M2 30 Q31 17 62 30 Q62 48 47 57 H17 Q2 48 2 30'),
  repeat(7, (i) => turn((i - 3) * 29, 32, 30, line(light, 'M32 8 V12', 3.3))),
  dot('#ffab35', 32, 31, 14),
  dot('#ffda4c', 32, 29, 13),
  line('#fff7c4', 'M22 27 Q24 21 30 20', 2.6),
  fill('#639553', 'M2 31 Q21 28 39 41 L24 57 Q3 53 2 31'),
  fill('#b6cc55', 'M2 30 Q21 27 38 40 Q20 34 3 36Z'),
  fill('#43865a', 'M9 50 Q36 30 62 32 A30 30 0 0 1 9 50'),
  fill('#80b84c', 'M8 49 Q34 30 62 32 L60 40 Q33 37 12 53Z'),
  fill('#c7da59', 'M4 42 Q31 37 56 50 A30 30 0 0 1 4 42'),
  fill('#83b644', 'M8 49 Q27 41 55 51 A30 30 0 0 1 8 49'),
  fill('#205646', 'M41 43 L45 35 H43 L48 24 L53 35 H51 L55 43Z'),
  fill('#388050', 'M48 43 H41 L45 35 H43 L48 24Z'),
  dot('none', 32, 32, 30, 2.5),
].join('');

const food = [
  fill(
    '#b42f33',
    'M31 18 Q46 11 55 22 C64 32 54 56 44 60 Q39 62 32 59 Q23 63 16 57 C7 49 2 33 8 23 Q15 12 31 18Z',
    2.7,
  ),
  fill('#ef4535', 'M31 20 Q43 14 51 20 C57 29 52 46 43 51 Q37 54 31 52 Q21 56 14 48 C3 31 10 11 31 20'),
  fill('#ff7051', 'M11 35 C10 22 18 16 30 21 L25 25 Q17 27 11 35'),
  line('#ffefd2', 'M15 34 Q15 28 20 26', 4.2),
  dot('#ffd997', 16, 41, 2),
  line('#ae3332', 'M25 21 Q32 26 39 21', 3),
  line(ink, 'M32 22 Q32 11 25 6', 5),
  fill('#76ad39', 'M32 17 Q35 2 52 4 Q48 20 32 17Z', 2.5),
  fill('#bde654', 'M34 15 Q38 5 50 6 Q42 8 34 15'),
].join('');

function log(x, y) {
  return `<g transform="translate(${x} ${y})">
    ${fill('#925337', 'M-5 -10 L15 -21 C29 -27 36 -8 25 -1 L5 10Z', 2.5)}
    ${fill('#c4773e', 'M-3 -10 L16 -20 Q24 -23 28 -16 L7 -5Z')}
    ${line('#6c3c29', 'M10 3 L21 -3 M23 -10 L29 -13', 2)}
    ${line('#e9a158', 'M8 -12 L18 -17', 2.5)}
    ${dot('#da914e', 0, 0, 11, 2.5)}
    ${dot('#ffcb77', -1, -1, 8.3)}
    ${dot('#bf723d', 0, 0, 4.7)}
    ${dot('#f7b863', 0.5, 0.5, 2.3)}
    ${line('#a95930', 'M-7 6 L-5 4', 2)}
  </g>`;
}
const wood = log(13, 45) + log(33, 49) + log(21, 26);

const stone = [
  fill('#78869b', 'M21 20 L30 8 L43 6 L55 15 L60 33 L50 43 L26 40Z', 2.6),
  fill('#acbccc', 'M22 21 L31 9 L43 7 L53 15 L40 21 L34 37Z'),
  fill('#e1ebee', 'M24 21 L31 9 L43 7 L45 11 L32 13Z'),
  fill('#556076', 'M40 22 L54 16 L59 33 L46 35Z'),
  fill('#8f9bae', 'M3 43 L10 26 L23 19 L37 24 L46 43 L34 55 L12 55Z', 2.7),
  fill('#647085', 'M4 43 L23 47 L35 39 L44 43 L34 54 H13Z'),
  fill('#b4c7d7', 'M4 42 L11 27 L24 33 L23 47Z'),
  fill('#d9e4ec', 'M11 27 L23 20 L36 25 L24 33Z'),
  fill('#fdf6db', 'M12 27 L23 20 L29 22 L23 23 L16 29Z'),
  fill('#59667c', 'M32 49 L39 36 L51 31 L59 36 L62 50 L51 58 L37 57Z', 2.5),
  fill('#9eafbf', 'M33 49 L40 37 L51 32 L58 37 L50 48 L42 52Z'),
  fill('#d9e4ec', 'M34 48 L40 37 L51 32 L53 34 L44 40Z'),
].join('');

const people = [
  fill('#338b85', 'M27 46 Q26 34 43 33 Q59 33 61 47 L58 51 H29Z', 2.6),
  fill('#58beb0', 'M38 38 H51 L55 48 H35Z'),
  fill('#d78a54', 'M30 16 Q31 5 46 6 Q61 7 59 26 Q56 38 44 38 Q29 37 30 16Z', 2.6),
  fill('#f0a967', 'M34 20 L48 14 L55 20 V26 Q53 34 46 34 Q34 33 34 20'),
  fill(
    '#543027',
    'M29 25 Q25 17 31 12 Q28 3 42 5 Q54 0 57 10 Q64 12 59 26 L56 26 Q55 18 49 16 Q43 21 34 20Z',
    2.1,
  ),
  fill('#92513a', 'M33 14 Q30 7 42 8 Q51 4 55 11 Q47 8 42 12Z'),
  line('#472922', 'M43 24 V26 M52 24 V26', 3),
  fill('#904125', 'M5 41 Q-1 26 8 17 Q16 8 29 13 Q42 16 40 36 Q43 48 36 52 H12Z', 2.5),
  fill('#e69a32', 'M4 56 Q5 43 21 42 Q38 42 40 57 L36 60 H8Z', 2.6),
  fill('#ffcd56', 'M11 58 Q10 45 22 45 Q33 47 33 58Z'),
  fill('#f3ab6d', 'M8 33 Q7 18 22 18 Q36 18 36 34 Q35 45 22 46 Q10 45 8 33Z', 2.3),
  fill('#ffce8c', 'M9 30 L19 21 L32 27 L32 35 Q30 42 21 42 Q10 40 9 30'),
  fill('#ad4a23', 'M5 31 Q3 13 21 13 Q35 11 39 29 Q23 27 20 21 Q14 30 5 31Z'),
  fill('#e68039', 'M6 27 Q8 14 22 14 Q30 14 33 19 Q18 14 6 27'),
  line('#4b2a21', 'M16 32 V35 M28 32 V35', 3.2),
  line('#ed8c61', 'M12 37 H14 M30 37 H32', 2.7),
].join('');

const happy = [
  dot('#df8429', 32, 32, 28, 2.8),
  dot('#ffce40', 31, 30, 25),
  fill('#ffe47b', 'M9 33 A23 23 0 0 1 51 17 Q24 10 9 33'),
  line('#fff8cc', 'M14 21 Q17 15 24 13', 3.6),
  line(ink, 'M22 25 V30 M42 25 V30', 5),
  line('#fb9844', 'M14 35 H19 M45 35 H50', 4.5),
  line(ink, 'M21 39 Q32 53 43 39', 4),
].join('');

const journal = turn(
  -12,
  32,
  32,
  [
    fill('#9d4928', 'M10 16 Q10 9 16 8 H53 V56 Q53 59 50 59 H16 Q10 59 10 52Z', 2.6),
    fill('#ffdca0', 'M14 41 H50 V55 H16 Q10 53 14 41Z', 2),
    line('#bf895b', 'M18 51 H48', 1.8),
    fill('#dc4733', 'M31 46 H41 V63 L36 59 L31 62Z', 2),
    fill('#b45f35', 'M10 50 V12 Q10 5 17 5 H50 Q54 5 54 9 V42 Q54 46 49 46 H16 Q11 46 10 50Z', 2.6),
    fill('#d48141', 'M19 7 H50 Q53 7 52 13 L19 39Z'),
    fill('#883b25', 'M12 46 V12 Q12 7 18 7 V44 Q15 44 12 46'),
    line('#f2aa59', 'M15 10 V37', 2),
    fill('#f2ad46', 'M24 16 L35 11 L46 16 V33 L35 39 L24 33Z', 1.8),
    fill(light, 'M35 15 L38 23 L43 25 L38 27 L35 35 L32 27 L27 25 L32 23Z'),
    fill('#f9c653', 'M47 23 H55 V33 H47 Q40 28 47 23Z', 2),
    dot('#a95127', 48, 28, 1.8),
  ].join(''),
);

const gear =
  'M26 2 H38 L40 10 L42 11 L49 7 L56 14 L52 21 L53 23 L61 25 V37 L53 39 L52 41 L56 48 L49 55 L42 51 L40 52 L38 60 H26 L24 52 L22 51 L15 55 L8 48 L12 41 L11 39 L3 37 V25 L11 23 L12 21 L8 14 L15 7 L22 11 L24 10Z';
const bore = ' M43 31 A11 11 0 1 0 21 31 A11 11 0 1 0 43 31Z';
const settings = [
  `<g transform="translate(0 2)">${fill('#4d6275', gear + bore, 2.4)}</g>`,
  fill('#869ead', gear + bore, 2.4),
  fill(
    '#b4ced9',
    'M27 4 H37 L39 11 L43 13 L49 9 L54 14 L46 21 Q35 5 17 21 L5 31 V26 L13 24 L14 21 L10 14 L15 9 L22 13 L25 11Z',
  ),
  line('#dbe9e6', 'M29 5 H35 M13 15 L16 12 M47 13 L49 12', 3),
  line('#627787', 'M17 30 A15 15 0 0 1 47 30', 3.2),
  line('#bad3d8', 'M17 32 A15 15 0 0 0 47 32', 3.2),
].join('');

const build = [
  turn(
    25,
    32,
    39,
    [
      fill('#a95e30', 'M4 28 H59 L62 32 V48 H6 L4 45Z', 2.6),
      fill('#efa753', 'M4 28 H59 V44 H4Z', 2.2),
      line('#ffc978', 'M6 30 H57', 2.2),
      line('#cf7c3a', 'M10 41 H30 M40 33 H49', 2),
      dot('#79412c', 11, 36, 2.5),
      dot('#79412c', 52, 37, 2.5),
    ].join(''),
  ),
  turn(
    39,
    32,
    32,
    [
      fill('#ad562a', 'M26 18 H37 C37 39 39 44 39 60 Q33 66 25 61 L26 46Z', 3),
      fill('#f19d43', 'M28 22 H34 V61 L27 60Z'),
      line('#ffcc73', 'M29 28 V52', 2.4),
      fill(
        '#657687',
        'M9 9 L17 7 L20 10 H25 V7 H39 V10 Q51 12 56 26 Q48 20 39 20 V24 H25 V21 H20 L17 24 H9Z',
        2.7,
      ),
      fill('#9eb9c5', 'M11 10 L16 9 L19 12 H27 V8 H38 V11 Q47 12 51 20 Q46 17 38 16 V20 H27 V17 H19 L16 20 H11Z'),
      fill('#cee3ea', 'M28 8 H37 L28 20Z M10 11 L16 9 V13 L10 20Z'),
      line('#495973', 'M18 13 V18 M25 12 V18 M39 13 V17', 1.8),
      line(light, 'M29 9 H35', 2.1),
    ].join(''),
  ),
].join('');

function berry(x, y, color, shine) {
  return dot(color, x, y, 7.7, 2) + dot(shine, x - 2, y - 2, 4.7) + dot('#ffe2b3', x - 3, y - 3, 1.8);
}
const gather = [
  line(ink, 'M10 34 C10 -3 54 -3 54 34', 7),
  line('#e5a655', 'M10 34 C10 -3 54 -3 54 34', 3.2),
  fill('#76af3d', 'M21 30 Q7 32 3 12 Q20 13 21 30Z M36 27 Q35 9 56 7 Q53 26 36 27Z', 2.3),
  fill('#c1da61', 'M5 14 Q19 16 19 28Z M38 24 Q40 11 53 9Z'),
  berry(26, 22, '#b63435', '#fa6452'),
  berry(43, 25, '#9e3150', '#e65765'),
  berry(14, 30, '#5d437e', '#9570b7'),
  berry(26, 33, '#d53e2b', '#ff7c38'),
  berry(35, 26, '#684488', '#a173bd'),
  berry(52, 31, '#cc392a', '#ff6e49'),
  fill('#558a36', 'M40 33 Q44 18 61 17 Q59 31 40 33Z', 2),
  fill('#a2d14d', 'M43 31 Q46 21 59 19Z'),
  fill('#a7582e', 'M6 35 H58 L52 56 Q34 65 12 56Z', 2.6),
  fill('#eda350', 'M8 36 H50 L46 56 Q29 60 14 55Z'),
  line('#a95a2b', 'M18 40 L21 57 M31 41 V59 M44 41 L41 58', 3.1),
  line(ink, 'M9 44 Q31 51 55 44 M11 51 Q31 58 53 51', 1.8),
  line('#ffd374', 'M11 42 Q28 47 45 44 M14 49 Q31 54 44 51', 2.6),
  fill('#da813c', 'M4 30 Q32 35 60 30 L59 38 Q32 44 5 38Z', 2.5),
  line('#ffcf6b', 'M7 33 Q30 37 55 33', 2.8),
].join('');

const path = [
  fill('#916037', 'M3 40 L10 24 L25 12 L46 12 L59 28 L62 45 L53 57 L35 61 L12 57 L3 51Z', 2.6),
  fill('#6d9d39', 'M3 37 L11 23 L24 11 L45 10 L58 26 L61 41 L55 50 L34 55 L13 52 L3 46Z', 2.4),
  fill('#adcc4d', 'M4 39 L12 24 L25 12 L45 12 L57 28 L58 39 Q35 30 4 39'),
  fill('#73a835', 'M14 31 L9 14 L18 20 L21 7 L25 21 M42 24 L50 14 L50 23 L59 20 L54 30', 2),
  fill(
    '#887567',
    'M28 12 L33 6 L43 6 L47 11 L43 15 H29Z M17 22 L20 17 L31 16 L36 22 L34 26 L19 27Z M22 35 L27 29 L44 27 L49 34 L43 40 L27 41Z M16 53 L23 44 L39 43 L46 50 V57 L37 60 L19 58Z',
    2.4,
  ),
  fill(
    '#d6c5a3',
    'M29 11 L34 7 H42 L45 10 L41 12Z M18 21 L21 18 L31 17 L34 21 L31 23 H20Z M24 34 L28 30 L43 28 L47 33 L42 36 L28 37Z M18 52 L24 45 L39 44 L45 50 L38 54 L22 55Z',
  ),
  fill('#fff0c5', 'M25 34 L28 30 L42 29 L30 32Z M19 52 L24 45 L37 45 L27 48Z'),
  fill('#a6cd46', 'M11 49 L6 32 L14 37 L17 32 L18 46 M46 44 L52 35 L53 41 L61 36 L57 47', 2),
].join('');

const remove = [
  turn(
    37,
    32,
    32,
    [
      fill('#9e542d', 'M27 16 H37 V51 H27Z', 2.7),
      fill('#e79042', 'M29 16 H34 V46 H29Z'),
      line('#ffc96d', 'M30 21 V35', 2.2),
      fill('#ca6632', 'M19 3 Q32 0 45 3 V11 L37 22 H27 L19 11Z M25 8 V10 L30 16 H34 L39 10 V8Z', 2.6),
      line('#ffb459', 'M23 5 H41', 2.5),
      fill('#687a8d', 'M17 44 L26 42 V35 H38 V42 L47 44 V54 Q43 61 32 65 Q21 61 17 55Z', 2.7),
      fill('#a8c2cc', 'M19 45 L27 44 L31 63 L21 57Z M36 44 H45 L41 54 L33 63Z'),
      fill('#e4eff0', 'M19 45 L26 44 L20 54Z M36 44 L43 45 L35 50Z'),
      line('#475471', 'M32 44 V55', 3),
    ].join(''),
  ),
  fill('#aa673a', 'M2 59 L5 51 L13 48 L22 54 L30 49 L35 52 L44 49 L54 54 L57 60 L26 62Z', 2.7),
  fill('#dc9249', 'M4 57 L7 52 L13 50 L18 54 L12 53Z M24 55 L30 50 L35 54 L29 53Z M36 55 L44 51 L52 55 L43 54Z'),
  dot('#a95c31', 47, 42, 3.2, 2.2),
  dot('#c27b41', 55, 36, 2.3, 1.9),
].join('');

const village = [
  fill('#a46b48', 'M45 24 V5 H54 V26Z', 2.4),
  fill('#d08351', 'M43 4 H56 V10 H43Z', 2.4),
  fill('#d09362', 'M8 30 L34 20 L56 30 V51 L37 58 L8 53Z', 2.6),
  fill('#ffe7ad', 'M9 30 L23 13 L37 32 V57 L9 53Z'),
  line('#894728', 'M10 51 L36 55 M36 34 V56 M53 31 V50', 3),
  fill('#833f25', 'M16 53 V40 Q21 33 27 40 V55Z', 2.3),
  fill('#bc6937', 'M18 52 V41 L22 39 V53Z'),
  dot('#ffce61', 24, 46, 1.6),
  fill('#466573', 'M42 38 L49 36 V45 L42 47Z', 2.1),
  line(light, 'M42 47 L50 45', 1.7),
  dot('#436269', 23, 28, 4.5, 2.2),
  fill('#b13b23', 'M2 31 L19 8 L42 5 L62 27 L61 31 L37 36 L22 16 L7 35Z', 2.8),
  fill('#e45529', 'M22 9 L42 6 L60 27 L39 31Z'),
  fill('#ff8541', 'M3 31 L20 9 L42 6 L46 10 L21 13 L6 33Z'),
  line('#b43a22', 'M32 20 L49 17 M37 26 L53 23', 2),
  line('#ffc064', 'M20 10 L37 8', 2.5),
  fill('#5f983e', 'M35 58 Q32 49 42 49 Q45 40 53 44 Q60 40 60 50 Q64 53 59 58Z', 2.4),
  fill('#a0c740', 'M35 56 Q34 49 43 50 Q47 41 53 47 Q47 46 46 53 Q39 51 35 56'),
].join('');

const artwork = { day, food, wood, stone, people, happy, journal, settings, build, gather, path, remove, village };

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 64 64" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${artwork[name]}</svg>`;
}
