// Cut silhouettes and flat facets keep the smallest cost icons legible.
const shape = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
const group = (transform, ...parts) => `<g transform="${transform}">${parts.join('')}</g>`;
const pine = '#314c45';
const sage = '#688064';
const iron = '#3c4a50';
const slate = '#64777c';
const bark = '#63422e';
const cedar = '#97603a';
const ochre = '#c08734';
const clay = '#ad503b';

const people = [
  shape(
    sage,
    'M36 11Q39 6 46 7Q56 8 55 21L58 26L55 27L54 32L49 33V38L59 44L61 53H46L44 44L33 38L39 35V30L41 28L38 21Q38 15 36 11Z',
  ),
  shape(pine, 'M3 55L5 46L17 39L17 34L12 26Q8 11 22 10Q34 9 34 22L37 28L34 29L33 35L27 36V40L39 47L41 55Z'),
  shape('#517064', 'M5 46L17 39L23 45L16 55H3Z'),
].join('');

const food = group(
  'translate(2 0) rotate(34 32 32)',
  shape('#8c5726', 'M30 41H34V66H30Z'),
  shape(ochre, 'M32 -2Q43 9 32 18Q21 9 32 -2Z'),
  ...[0, 11, 22].map((y) =>
    group(
      `translate(0 ${y})`,
      shape('#a46128', 'M30 29Q17 27 17 14Q30 16 30 29Z'),
      shape(ochre, 'M34 29Q47 27 47 14Q34 16 34 29Z'),
    ),
  ),
  shape('#a46128', 'M30 57Q17 43 6 42Q12 56 30 57Z'),
);

function log(x, y) {
  return group(
    `translate(${x} ${y})`,
    shape(bark, 'M-5 -8L17 -19L25 -19L31 -13L30 -5L24 0L5 8Z'),
    shape(cedar, 'M-5 -8L17 -19H25L29 -15L8 -4Z'),
    shape('#d09858', 'M-9 -4L-4 -9L4 -9L9 -4V4L4 9H-4L-9 4Z'),
    shape('#884f2b', 'M-4 -3L1 -5L5 -1L4 4L-1 5L-5 1Z'),
  );
}
const wood = log(11, 43) + log(31, 46) + log(21, 27);

const stone = [
  shape(iron, 'M2 42L12 21L33 9L49 14L57 33L44 48L16 52Z'),
  shape(slate, 'M2 42L12 21L34 25L25 43L16 52Z'),
  shape('#93a19d', 'M12 21L33 9L49 14L34 25Z'),
  shape('#52606a', 'M34 25L49 14L51 29L25 43Z'),
  shape(iron, 'M27 54L36 40L51 34L59 38L63 51L54 56Z'),
  shape('#879594', 'M36 40L51 34L59 38L49 44Z'),
  shape(slate, 'M27 54L36 40L49 44L46 55Z'),
].join('');

const branch = shape(
  sage,
  'M32 57C16 55 6 43 7 25L9 24C10 39 19 52 32 54Z M8 33Q0 25 7 14Q14 25 8 33 M13 43Q1 39 1 30Q11 32 13 43 M22 52Q9 54 6 44Q17 43 22 52 M13 43Q9 35 16 30Q20 37 13 43 M22 52Q16 44 21 39Q27 44 22 52',
);
const happy = [
  branch,
  group('translate(64 0) scale(-1 1)', branch),
  shape(clay, 'M32 42L16 25L15 17L21 11H27L32 16L37 11H43L49 17L48 25Z'),
  shape('#883c33', 'M32 42V22L43 11L49 17L48 25Z'),
].join('');

const build = group(
  'rotate(42 32 32) translate(2.6 7.5)',
  shape(bark, 'M28 19H36L38 56L35 59H27L26 56Z'),
  shape(cedar, 'M28 19H32L31 59H27L26 56Z'),
  shape(iron, 'M7 4H16L19 8H23L25 4H39Q53 7 59 23L46 16L40 17L39 22H25L23 17H19L16 21H7Z'),
  shape(slate, 'M7 4H16L19 8H23L25 4H39Q48 6 53 13L41 10L38 12H7Z'),
  shape('#8fa09c', 'M7 4H14V12H7Z'),
);

const gather = [
  shape(bark, 'M11 34V25A21 21 0 0 1 53 25V34H49V25A17 17 0 0 0 15 25V34Z'),
  shape(pine, 'M31 32Q10 32 4 14Q26 15 31 32Z M32 29Q24 12 38 3Q43 17 32 29Z'),
  shape(sage, 'M31 32L4 14Q26 15 31 32Z M32 29Q24 12 38 3Z M34 32Q41 14 60 15Q55 34 34 32Z'),
  shape(bark, 'M4 32H60V38H4Z M8 41H56L49 58H15Z'),
  shape(cedar, 'M4 32H36V38H4Z M8 41H34L33 58H15Z'),
  shape('#d5a46a', 'M17 41H20L24 58H21Z M30 41H33V58H30Z M43 41H46L42 58H39Z'),
].join('');

const path = [
  shape(sage, 'M2 40L13 30L27 24L46 23L59 29L63 40L55 49L26 56L7 50Z'),
  shape(pine, 'M2 40L17 48L33 51L38 56L26 56L7 50Z M52 43L63 40L55 49L48 51Z'),
  shape('#d59d59', 'M8 55Q11 43 32 37C52 31 51 26 32 23Q58 23 54 33C51 41 28 47 39 57Z'),
  shape('#88502e', 'M8 55Q11 43 32 37C52 31 51 26 32 23Q48 23 49 30C51 39 22 39 20 56Z'),
  shape(pine, 'M8 36L15 24H11L17 14H14L20 3L27 14H24L30 24H26L32 36H22V41H18V36Z'),
  shape('#456052', 'M8 36L15 24H11L17 14H14L20 3V36Z'),
].join('');

const remove = group(
  'rotate(39 32 32) translate(0 7)',
  shape(bark, 'M29 13H35V46H29Z'),
  shape(cedar, 'M29 13H32V42H29Z'),
  shape(
    iron,
    'M19 -4H45V6L36 17H28L19 6Z M24 1V5L30 12H34L40 5V1Z M17 35H28V30H36V35H47V47L44 54L32 61L20 54L17 47Z',
  ),
  shape(slate, 'M17 35H28L32 61L20 54L17 47Z M36 35H47L32 61Z'),
  shape('#82908b', 'M17 35H23L20 54L17 47Z'),
);

const village = [
  shape(pine, 'M36 48L43 35H39L46 21H43L50 8L57 21H54L60 35H56L63 48Z'),
  shape(bark, 'M10 48V23H27V48Z M17 13V2H19V13Z'),
  shape('#be9465', 'M10 48V23H20V48Z'),
  shape(iron, 'M6 24L18 9L31 24Z M13 28H17V34H13Z'),
  shape(clay, 'M19 3H32L29 6L32 10H19Z'),
  shape('#d5ae76', 'M6 56V44L16 35L26 44V56Z M22 56V40L34 26L47 40V56Z'),
  shape(bark, 'M45 41H58V56H45Z M18 56V44H26V56Z M11 48H15V56H11Z M31 46H37V56H31Z M32 37H36V41H32Z'),
  shape('#843f2f', 'M2 45L14 32H27L29 45H22L14 37L7 45Z M18 42L32 24H47L62 42H45L33 30L23 42Z'),
  shape(clay, 'M32 24H47L62 42H47Z M14 32H24L20 39Z'),
].join('');

const day = [
  '<circle fill="#f2e7ca" cx="32" cy="32" r="32"/>',
  '<circle fill="#cd8235" cx="40" cy="20" r="11"/>',
  shape('#96a495', 'M0 32L12 27L19 29L30 20L43 32L58 24L64 32A32 32 0 0 1 0 32Z'),
  shape(sage, 'M0 32L12 31L25 35L41 31L46 32L63 25A32 32 0 0 1 0 32Z'),
  shape('#d3cf9c', 'M20 38L50 34L59 36L31 43L24 48H47L28 54H17L9 46L24 41Z'),
  shape(pine, 'M2 43L12 40L26 42L48 51L51 57.74A32 32 0 0 1 2 43Z'),
  shape('#496654', 'M20 61.66L36 50L62.98 40A32 32 0 0 1 20 61.66Z'),
  shape(pine, 'M4 42L10 32H7L12 23H10L16 11L22 23H20L25 32H22L28 42Z M21 43L26 35H24L30 24L36 35H34L39 43Z'),
].join('');

const journal = [
  shape(bark, 'M11 12L16 7H54V57H16L11 52Z'),
  shape('#e6cb92', 'M15 50L18 47H50V53H18Z'),
  shape(clay, 'M22 7H54V45H22Z'),
  shape('#8a432e', 'M22 45L54 24V45Z'),
  shape('#cf9951', 'M16 7H18V45H16Z M29 18H47V21H29Z M29 25H40V28H29Z'),
  shape(pine, 'M33 48H44V62L38 58L33 62Z'),
].join('');

const settings = [
  shape(
    iron,
    'M27 4H37L39 11L43 13L50 9L55 14L51 21L53 25L60 27V37L53 39L51 43L55 50L50 55L43 51L39 53L37 60H27L25 53L21 51L14 55L9 50L13 43L11 39L4 37V27L11 25L13 21L9 14L14 9L21 13L25 11Z M42 32A10 10 0 1 0 22 32A10 10 0 1 0 42 32Z',
  ),
  shape(
    slate,
    'M27 4H37L39 11L43 13L50 9L55 14L51 21L53 25L60 27V32H46A14 14 0 0 0 18 32H4V27L11 25L13 21L9 14L14 9L21 13L25 11Z',
  ),
].join('');

const artwork = {
  day,
  journal,
  settings,
  build,
  gather,
  path,
  remove,
  village,
  people,
  food,
  wood,
  stone,
  happy,
};
export function icon(name) {
  return `<svg class="icon" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${artwork[name]}</svg>`;
}
