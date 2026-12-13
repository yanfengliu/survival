import { Mesh, tint, TAU } from './mesh.js';
import { random } from './world.js';
import { bush } from './landscape.js';

const beam = '905134',
  dark = '6d3726',
  oak = 'c78746',
  warm = 'dda35c',
  stone = 'a59986',
  cream = 'ffebbb',
  ivory = 'ffefca';
const reds = ['c94d37', 'cd4730', 'dd5f41', 'c24133', 'ce4b37'];
const blue = ['4282a7', '46779f', '509cc2', '39759c', '518bb0'];

// The pitched roofs use separate courses of overlapping clay tiles.
function roof(m, w, d, y, h, red = reds) {
  const rows = Math.ceil(h * 4),
    cols = Math.ceil(d * 2.1);
  const rng = random(317);
  for (const sign of [-1, 1]) {
    const x = (sign * w) / 2;
    m.quad([0, y + h, -d / 2], [x, y, -d / 2], [x, y, d / 2], [0, y + h, d / 2], dark);
    for (let j = 0; j < rows; j++) {
      const a = j / rows,
        b = (j + 1.09) / rows;
      for (let i = 0; i < cols; i++) {
        const z = -d / 2 + (i * d) / cols,
          end = z + d / cols + 0.006;
        const lift = 0.025 * rng(),
          apron = b + rng() * 0.031;
        const p = [x * a, y + h * (1 - a) + 0.041 + lift, z],
          q = [x * apron, y + h * (1 - apron) + 0.076 + lift, z];
        const r = [q[0], q[1], end],
          s = [p[0], p[1], end];
        const tile =
          m.snow && j < rows - (0.21 + 0.34 * Math.cos(i + sign) + rng())
            ? 'd9e4eb'
            : red[Math.floor(rng() * red.length)];
        if (sign === 1) m.quad(s, r, q, p, tile);
        else m.quad(p, q, r, s, tile);
        m.quad(q, r, [r[0], r[1] - 0.068, end], [q[0], q[1] - 0.068, z], tint(tile, 0.84));
      }
    }
    for (const z of [-d / 2, d / 2]) {
      m.beam([0, y + h - 0.032, z], [x * 1.02, y - 0.06, z], 0.16, dark, 0.127);
      m.beam([0, y + h - 0.052, z * 1.012], [x, y - 0.079, z * 1.012], 0.074, warm, 0.139);
    }
    m.box(x, y - 0.061, 0, 0.12, 0.13, d + 0.12, dark);
  }
  m.box(0, y + h + 0.06, 0, 0.155, 0.117, d + 0.12, m.snow ? 'edf5ff' : red[2]);
}
function windowPane(m, x, y, z, w, shutters = true) {
  m.box(x, y, z, w + 0.13, w + 0.15, 0.075, dark);
  m.mode = 4;
  m.box(x, y, z + 0.046, w, w, 0.032, '2c454d');
  m.mode = 0;
  m.box(x, y, z + 0.082, 0.05, w, 0.04, cream);
  m.box(x, y, z + 0.082, w, 0.052, 0.04, cream);
  m.box(x, y - w * 0.5 - 0.067, z, w + 0.21, 0.077, 0.31, oak);
  if (shutters)
    for (const d of [-1, 1]) {
      const u = x + d * (w * 0.673 + 0.076);
      m.box(u, y, z + 0.055, w * 0.34, w + 0.079, 0.057, '296c67');
      for (const a of [-1, 1]) m.box(u, y + w * 0.26 * a, z + 0.088, w * 0.34, 0.058, 0.03, '67b6a0');
    }
}
function doorway(m, x, z, col) {
  m.box(x, 0.58, z, 0.76, 1.17, 0.11, dark);
  m.box(x, 0.544, z + 0.07, 0.592, 1.045, 0.098, col);
  for (const y of [0.22, 0.87]) m.box(x, y, z + 0.135, 0.588, 0.085, 0.06, tint(col, 0.75));
  m.gem(x + 0.174, 0.54, z + 0.19, 0.058, 0.058, 0.058, 'ffb637', 5);
  m.box(x, 0.07, z + 0.24, 0.99, 0.14, 0.476, 'c7b28e');
}
function cottage(m, hall, variant) {
  const w = hall ? 3.32 : 2.17,
    d = hall ? 2.89 : 2.09,
    y = hall ? 1.95 : 1.47,
    h = hall ? 1.38 : 1.08;
  const wall = hall ? 'cb8450' : variant ? 'ab6343' : 'a55c44';
  m.box(0, y / 2, 0, w, y, d, wall);
  for (let j = 0; j < 6; j++) {
    const h = (y - 0.25) / 6;
    m.box(
      0,
      0.25 + h * (j + 0.5),
      0,
      w + 0.046,
      h - 0.009,
      d + 0.046,
      tint(wall, [1.034, 0.932, 1.084, 1, 0.936, 1.02][j]),
    );
  }
  m.box(0, 0.13, 0, w + 0.105, 0.26, d + 0.105, stone);
  m.box(0, 0.28, 0, w + 0.07, 0.076, d + 0.09, beam);
  for (const sign of [-1, 1]) {
    const z = d * 0.5 * sign;
    m.tri([-w * 0.5, y, z], [w * 0.5, y, z], [0, y + h, z], wall);
    m.box(0, y - 0.076, z, w + 0.08, 0.117, 0.11, beam);
    for (const x of [-w * 0.5, w * 0.5]) m.box(x, y * 0.5, z, 0.126, y, 0.13, beam);
    m.group(sign * w * 0.5, 0, 0, (sign * Math.PI) / 2, () => {
      if (hall) for (const x of [-0.69, 0.69]) windowPane(m, x, 0.999, 0, 0.553);
      else windowPane(m, 0, 0.856, 0, 0.53);
    });
  }
  const z = d * 0.5;
  doorway(m, hall ? -0.626 : 0, z, hall ? '307d78' : variant ? 'ad5b2d' : '428f87');
  if (hall) {
    windowPane(m, 0.74, 0.97, z, 0.62);
    m.box(0, 1.781, z + 0.34, w + 0.28, 0.104, 0.91, beam);
    for (let i = 0; i < 10; i++)
      m.box((i - 4.5) * 0.362, 1.864, z + 0.33, 0.363, 0.079, 0.952, i % 2 ? 'ffdb94' : 'd5512d');
    for (const x of [-1.56, 1.56]) m.box(x, 0.9, z + 0.65, 0.106, 1.8, 0.106, beam);
    m.box(0.75, 0.477, z + 0.523, 1.21, 0.554, 0.45, oak);
    for (let i = 0; i < 5; i++)
      m.gem(0.29 + i * 0.23, 0.8, z + 0.54, 0.138, 0.133, 0.139, i % 2 ? 'a8b72e' : 'ec622c');
  }
  windowPane(m, 0, y + 0.33, z, hall ? 0.53 : 0.32, false);
  for (const s of [-1, 1])
    m.beam([s * w * 0.414, y - 0.053, z + 0.062], [s * w * 0.209, y + h * 0.46, z + 0.062], 0.086, beam);
  roof(m, w + 0.6, d + 0.64, y - 0.047, h + 0.12, hall ? reds : blue);
  const cx = w * -0.263,
    cz = -d * 0.24;
  m.box(cx, y + h - 0.36, cz, 0.421, 1.09, 0.433, 'dcc5a5');
  m.box(cx, y + h + 0.198, cz, 0.55, 0.162, 0.551, 'ac5640');
  m.box(cx, y + h + 0.284, cz, 0.324, 0.017, 0.333, dark);
  for (const side of [-1, 1]) bush(m, side * (w / 2 - 0.22), z + 0.295, hall ? 0.36 : 0.419, '66a03d');
  if (hall) {
    m.cylinder(0, y + h, 0, 0.041, 0.034, 1.252, oak, 6);
    m.gem(0, y + h + 1.25, 0, 0.091, 0.091, 0.091, 'ffba31', 6);
  }
}

function mill(m) {
  m.cylinder(0, 0, 0, 1.18, 0.71, 3.52, 'ffebc0', 12, Math.PI / 12);
  m.cylinder(0, 0, 0, 1.21, 1.16, 0.427, stone, 12, Math.PI / 12);
  m.cylinder(0, 2.47, 0, 0.947, 0.94, 0.115, beam, 12, Math.PI / 12);
  for (let i = 0; i < 4; i++)
    m.group(0, 0, 0, i * 1.571, () => {
      if (i === 0) doorway(m, 0, 1.116, '8c5133');
      else windowPane(m, 0, 0.973, 1.033, 0.427, false);
      windowPane(m, 0, 2.058, 0.87, 0.351, false);
    });
  m.cylinder(0, 3.32, 0, 0.896, 0.896, 0.201, dark, 12);
  for (let i = 0; i < 4; i++)
    m.cylinder(
      0,
      3.5 + i * 0.212,
      0,
      1.053 - i * 0.212,
      0.804 - i * 0.213,
      0.27,
      m.snow && i ? 'e3ecf1' : reds[i],
      12,
    );
  m.cylinder(0, 4.31, 0, 0.272, 0.063, 0.35, 'a03d28', 12);
  m.gem(0, 4.718, 0, 0.13, 0.129, 0.13, warm);
  m.beam([0, 3.033, 0.5], [0, 3.033, 1.501], 0.247, dark);
}
function sails(m, a) {
  for (let i = 0; i < 4; i++)
    m.group(
      0,
      3.033,
      1.42,
      0,
      () => {
        m.box(0, 1.2, 0, 0.111, 2.525, 0.111, beam);
        m.quad([0.045, 0.61, 0], [0.327, 0.608, 0], [0.52, 2.5, 0], [0.045, 2.5, 0], ivory);
        m.beam([0.322, 0.61, 0], [0.518, 2.5, 0], 0.048, oak);
        for (let j = 0; j < 5; j++) {
          const w = 0.346 + j * 0.049;
          m.box(w / 2, 0.623 + 0.465 * j, 0.039, w, 0.046, 0.043, oak);
        }
        m.box(0.271, 2.298, 0.027, 0.443, 0.108, 0.02, 'ce492b');
      },
      1,
      a + (i * TAU) / 4,
    );
  m.gem(0, 3.033, 1.55, 0.292, 0.283, 0.197, dark, 8);
  m.gem(0, 3.033, 1.69, 0.175, 0.172, 0.11, warm, 8);
}
function well(m) {
  m.cylinder(0, 0, 0, 0.648, 0.568, 0.546, 'ab9c83', 10);
  m.cylinder(0, 0.516, 0, 0.636, 0.66, 0.123, 'd1b693', 10);
  m.cylinder(0, 0.638, 0, 0.488, 0.493, 0.024, '305459', 10);
  for (const x of [-0.49, 0.49]) m.box(x, 1.08, 0, 0.111, 1.33, 0.131, beam);
  m.box(0, 1.198, 0, 1.356, 0.112, 0.116, dark);
  m.box(0.024, 0.962, 0, 0.036, 0.49, 0.038, oak);
  roof(m, 1.492, 1.104, 1.49, 0.512);
}
export function buildings(list, climate) {
  const m = new Mesh(),
    soft = new Mesh();
  m.snow = climate === 'Winter';
  for (const b of list) {
    if (b.progress !== 1) continue;
    m.group(b.x, 0, b.z, b.angle, () => model(m, b));
    soft.disk(b.x, 0.024, b.z, b.r * 1.571, b.r * 1.4, '513016', 0.56, 0);
  }
  return { m, soft };
}
export function model(m, b) {
  switch (b.type) {
    case 'hall':
    case 'cottage':
      cottage(m, b.type === 'hall', b.z < 0);
      break;
    case 'mill':
      mill(m);
      break;
    case 'well':
      well(m);
      break;
    case 'farm':
    case 'orchard':
      field(m, b.type === 'orchard');
      break;
    case 'dock':
      dock(m);
      break;
    case 'quarry':
      quarry(m);
      break;
    case 'lumber':
      lumber(m);
      break;
  }
}
export function animateBuilding(m, b, t) {
  m.group(b.x, 0, b.z, b.angle, () => {
    if (b.progress < 1) {
      const w = b.r * 0.67;
      m.box(0, 0.062, 0, 2 * w, 0.101, 2 * w, 'bc8758');
      const h = 0.48 + 1.17 * b.progress;
      for (const x of [-w, w]) for (const z of [-w, w]) m.box(x, h * 0.5, z, 0.106, h, 0.119, oak);
      for (const x of [-w, w]) {
        m.box(0, h - 0.092, x, 2 * w, 0.098, 0.106, warm);
        m.box(x, h - 0.092, 0, 0.098, 0.098, 2 * w, warm);
        m.beam([-w, 0.13, x], [w, h - 0.13, x], 0.085, beam);
      }
      for (let i = 0; i < 5 * b.progress + 1; i++)
        m.box(-0.22, 0.157 + i * 0.119, 0.24, 1.424, 0.099, 0.385, i % 2 ? oak : warm);
      return;
    }
    if (b.type === 'dock') boat(m, t);
    if (b.type === 'mill') sails(m, 0.598 + t * 0.32);
    if (b.type === 'hall') {
      const y = 4.53;
      m.tri([0, y, 0], [0, y - 0.552, 0], [1.02, y - 0.35, 0.19 * Math.sin(t * 3)], 'e83d20');
    }
  });
}

function barrel(m, x, y, z, scale = 1) {
  m.group(
    x,
    y,
    z,
    0,
    () => {
      m.cylinder(0, 0, 0, 0.24, 0.284, 0.337, oak, 10);
      m.cylinder(0, 0.333, 0, 0.284, 0.24, 0.336, oak, 10);
      for (const dy of [0.089, 0.517]) m.cylinder(0, dy, 0, 0.265, 0.27, 0.058, '695447', 10);
      m.cylinder(0, 0.665, 0, 0.207, 0.207, 0.011, warm, 10);
    },
    scale,
  );
}
function fence(m, x, z, yaw, count, span = 0.88) {
  m.group(x, 0, z, yaw, () => {
    for (let j = 0; j <= count; j++) {
      m.box(j * span, 0.322, 0, 0.104, 0.644, 0.116, oak);
      m.cylinder(j * span, 0.644, 0, 0.078, 0.05, 0.074, warm, 4, 0.785);
      if (j > 0) for (const y of [0.211, 0.474]) m.box((j - 0.5) * span, y, 0, span, 0.077, 0.058, warm);
    }
  });
}
function field(m, orchard) {
  const rng = random(74);
  m.box(0, 0.024, 0, 3.34, 0.076, 3.37, 'a26033');
  for (let j = 0; j < 7; j++) m.box(-1.42 + j * 0.473, 0.072, 0, 0.321, 0.084, 3.312, 'ba743c');
  fence(m, -1.74, -1.71, 0, 4);
  fence(m, 1.734, -1.692, -Math.PI * 0.5, 4);
  fence(m, -1.74, 0.804, -Math.PI * 0.5, 1);
  fence(m, -1.74, 1.71, 0, 2);
  fence(m, 0.886, 1.71, 0, 1);
  if (orchard) {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        m.group(
          (i - 1) * 1.101,
          0,
          (j - 1) * 1.105,
          i + j,
          () => {
            m.cylinder(0, 0.061, 0, 0.107, 0.069, 1.144, beam, 7);
            m.gem(0, 1.249, 0, 0.676, 0.753, 0.649, i % 2 ? '6eab43' : '88b63e', 7, i + j);
            for (let a = 0; a < 7; a++)
              m.gem(
                0.589 * Math.cos((a * TAU) / 7),
                1.14 + rng() * 0.431,
                0.59 * Math.sin((a * TAU) / 7),
                0.117,
                0.132,
                0.111,
                'ed4020',
                6,
              );
          },
          0.89 + rng() * 0.141,
        );
    return;
  }
  const gold = ['e9a443', 'ffcf61', 'f0b74d', 'eaae43', 'ffcf71'];
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 14; j++) {
      const x = (i - 3) * 0.476 + rng() * 0.09 - 0.045,
        z = (j - 6.5) * 0.218 + rng() * 0.078;
      const h = 0.469 + rng() * 0.362;
      m.box(x, h * 0.5, z, 0.254, h, 0.194, gold[(i + j) % 3]);
      for (const side of [-1, 1]) {
        const k = h + rng() * 0.181;
        m.tri([x - 0.141, 0.087, z], [x + 0.144, 0.087, z], [x + side * 0.237, k, z - 0.079], 'ffe058');
        for (let l = 0; l < 5; l++) {
          const a = x + side * rng() * 0.17,
            b = z + 0.13 * rng(),
            top = k + rng() * 0.18;
          m.tri(
            [a - 0.076, h - 0.21, b],
            [a + 0.071, h - 0.21, b + 0.041],
            [a + 0.113, top, b - 0.039],
            gold[Math.floor(rng() * 5)],
          );
        }
      }
    }
}
function dock(m) {
  for (let i = 0; i < 13; i++)
    m.box(
      0,
      0.116,
      i * 0.283,
      1.63 + 0.086 * Math.cos(i * 3),
      0.142,
      0.268,
      [oak, 'b47540', 'c08757', 'bd7c47'][i % 4],
    );
  for (const x of [-0.701, 0.701])
    for (const z of [0.211, 1.696, 3.356]) {
      m.cylinder(x, -0.75, z, 0.121, 0.116, 1.235, beam, 8);
      m.cylinder(x, 0.483, z, 0.121, 0.121, 0.016, warm, 8);
      m.cylinder(x, 0.341, z, 0.131, 0.124, 0.057, 'e8c488', 8);
    }
  barrel(m, -0.324, 0.179, 2.933, 0.93);
  barrel(m, 0.37, 0.181, 1.22, 0.807);
  m.box(-0.65, 0.936, 1.734, 0.074, 1.643, 0.071, beam);
  m.tri([-0.65, 1.752, 1.734], [-0.65, 1.391, 1.734], [-1.21, 1.536, 1.69], 'fb6d24');
}
function boat(m, t) {
  m.group(
    1.96,
    -0.361 + 0.043 * Math.sin(t * 1.92),
    2.513,
    -0.626 + 0.058 * Math.cos(t * 0.85),
    () => {
      const hull = [
        [0, -1.246],
        [0.462, -0.57],
        [0.52, 0.742],
        [0.357, 1.011],
        [-0.357, 1.011],
        [-0.52, 0.742],
        [-0.462, -0.57],
      ];
      for (let i = 0; i < hull.length; i++) {
        const [x, z] = hull[i],
          [a, b] = hull[(i + 1) % hull.length];
        const p = [x, 0.257 - z * 0.041, z],
          q = [a, 0.257 - b * 0.041, b];
        m.quad([x * 0.72, -0.182, z * 0.8], [a * 0.72, -0.182, b * 0.8], q, p, '97452b');
        m.beam(p, q, 0.097, cream);
        m.tri([0, 0, 0], [a, 0, b], [x, 0, z], beam);
      }
      for (const z of [-0.373, 0.39]) m.box(0, 0.171, z, 0.862, 0.081, 0.22, warm);
      m.beam([-0.76, 0.19, -0.211], [0.63, 0.312, 0.487], 0.078, '884731');
      m.box(-0.592, 0.197, -0.155, 0.417, 0.064, 0.204, oak);
    },
    1.081,
    0.046 * Math.cos(t * 1.328),
  );
}
function lumber(m) {
  m.box(0, 0.041, 0, 2.721, 0.106, 2.213, 'bb8142');
  for (const x of [-1.046, 1.046]) for (const z of [-0.812, 0.625]) m.box(x, 0.663, z, 0.146, 1.326, 0.143, beam);
  m.box(0, 0.724, -0.765, 2.15, 1.319, 0.121, oak);
  for (let i = 0; i < 8; i++)
    m.box(
      0,
      1.476 - i * 0.03,
      i * 0.266 - 1.062,
      2.59,
      0.122,
      0.267,
      m.snow && i < 7 ? 'd9e6ef' : i % 2 ? '4681a1' : '5494ab',
    );
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3 - i; j++) {
      m.group(
        -0.617 + i * 0.399 + j * 0.196,
        0.287 + j * 0.344,
        0.207,
        Math.PI / 2,
        () => {
          m.cylinder(0, -0.777, 0, 0.19, 0.19, 1.462, beam, 8);
          m.cylinder(0, 0.682, 0, 0.143, 0.145, 0.021, warm, 8);
        },
        1,
        Math.PI / 2,
      );
    }
  barrel(m, 0.923, 0.095, 0.819);
  for (let j = 0; j < 3; j++) m.box(0.14, 0.19 + j * 0.134, 1.204, 1.695, 0.117, 0.309, j % 2 ? warm : oak);
}
function quarry(m) {
  m.cylinder(0, 0, 0, 1.41, 1.412, 0.068, 'aaa090', 9);
  for (let i = 0; i < 5; i++)
    m.gem(
      (i - 2) * 0.411,
      0.349,
      -0.623,
      0.607,
      0.578 + 0.41 * Math.cos((i - 2) * 0.89),
      0.7,
      i % 2 ? '969599' : 'a6aab1',
      6,
      i,
    );
  m.box(0.981, 1.09, 0.484, 0.148, 2.18, 0.155, beam);
  m.box(0.294, 2.13, 0.484, 1.896, 0.156, 0.155, oak);
  m.beam([0.98, 1.1, 0.484], [0.156, 2.07, 0.484], 0.136, beam);
  m.box(-0.44, 1.6, 0.484, 0.046, 1.18, 0.049, dark);
  m.box(-0.44, 0.829, 0.484, 0.722, 0.422, 0.636, oak);
  for (let i = 0; i < 4; i++) m.box(0.206 + i * 0.282, 0.161, 1.059, 0.27, 0.229, 0.467, 'b4b8bb');
}
