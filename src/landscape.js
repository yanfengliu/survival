import { Mesh, rgb, tint, TAU } from './mesh.js';
import { random, land } from './world.js';

export function terrain(climate) {
  const m = new Mesh(),
    rng = random(44);
  const drawPoint = (v, y, color) => m.vertex([v.x, y, v.z], color);
  function shelf(tri, level, y, thickness, top, side) {
    const cuts = [],
      polygon = [];
    for (let i = 0; i < 3; i++) {
      const a = tri[i],
        b = tri[(i + 1) % 3];
      if (a.d >= level) polygon.push(a);
      if (a.d >= level !== b.d >= level) {
        const t = (level - a.d) / (b.d - a.d);
        const p = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, grass: a.grass };
        cuts.push(p);
        polygon.push(p);
      }
    }
    for (let j = 2; j < polygon.length; j++)
      for (const p of [polygon[0], polygon[j - 1], polygon[j]]) drawPoint(p, y, top || p.grass);
    if (cuts.length === 2) {
      const [p, q] = cuts;
      const col = tint(side, 0.88 + 0.19 * rng());
      drawPoint(p, y, col);
      drawPoint(q, y, col);
      drawPoint(q, y - thickness, col);
      drawPoint(q, y - thickness, col);
      drawPoint(p, y - thickness, col);
      drawPoint(p, y, col);
    }
  }
  function tile(tri) {
    const min = Math.min(...tri.map((p) => p.d)),
      max = Math.max(...tri.map((p) => p.d));
    if (min < 0.35) {
      m.mode = 2;
      for (const p of tri) drawPoint(p, -0.49, [p.d, 0, 0]);
      m.mode = 0;
    }
    if (max > -0.36 && min < 0.48) shelf(tri, -0.36, -0.31, 0.23, rgb('ffdc98'), 'd7a369');
    if (max > 0.04) shelf(tri, 0.04, 0, 0.32, null, 'bb8449');
  }
  function point(x, z) {
    x += rng() * 0.34;
    z += rng() * 0.34;
    const n =
      0.42 * Math.sin(0.58 * x + 0.3 * z) +
      0.29 * Math.sin(z * 1.01 - 0.34 * x) +
      0.18 * Math.cos(z * 1.91 + x * 1.1) +
      0.14 * rng();
    const grass =
      climate === 'Winter'
        ? n < -0.54
          ? [0.71, 0.711, 0.574]
          : [0.881 + n * 0.047, 0.908 + n * 0.038, 0.909 + n * 0.032]
        : climate === 'Autumn'
          ? [0.769 + n * 0.12, 0.71 + n * 0.08, 0.314 + n * 0.093]
          : [0.635 + n * 0.095, 0.752 + n * 0.049, 0.348 + n * 0.059];
    return { x, z, d: land(x, z), grass };
  }
  const coords = [-110, ...Array.from({ length: 117 }, (_, i) => i * 0.56 - 32.5), 110];
  let before;
  for (const z of coords) {
    const row = coords.map((x) => point(x, z));
    if (before)
      for (let j = 1; j < row.length; j++) {
        tile([before[j - 1], before[j], row[j]]);
        tile([before[j - 1], row[j - 1], row[j]]);
      }
    before = row;
  }
  return m;
}

export function roads(paths) {
  const m = new Mesh(),
    rng = random(147);
  for (const { x, z } of paths) {
    const r = 0.475 + rng() * 0.079;
    m.disk(x, 0.012, z, r, r, 'd7ab70', 1, 1, 10);
  }
  for (const { x, z } of paths) {
    const dx = rng() - 0.5,
      dz = rng() - 0.5,
      r = 0.02 + rng() * 0.059;
    m.disk(x + dx, 0.016, z + dz, r * 1.45, r, rng() > 0.58 ? 'cda571' : 'deb77c', 1, 1, 5);
  }
  return m;
}

function tree(m, x, z, variant, size, seed, climate) {
  const rng = random(seed),
    frost = climate === 'Winter';
  m.group(
    x,
    0,
    z,
    rng() * TAU,
    () => {
      const crown = (x, y, z, w, h, d, col, n, a) => {
        m.gem(x, y, z, w, h, d, col, n, a);
        if (frost) m.gem(x, y + h * 0.384, z, w * 0.94, h * 0.692, d * 0.94, 'e3ebf3', n, a);
      };
      const trunk = '815031';
      m.cylinder(0, 0, 0, 0.157, 0.081, 1.89, trunk, 6);
      for (let i = 0; i < 3; i++)
        m.group(0, 0, 0, i * 2.09, () => {
          m.beam([0, 0.405, 0], [0.275, 0.028, 0], 0.104, trunk);
        });
      if (variant === 0 && seed % 3) {
        const col = ['3c8b5c', '317859', '42884b', '54984f'][seed % 4];
        for (let i = 0; i < 4; i++) {
          const y = 0.714 + i * 0.566,
            w = 0.99 - i * 0.162;
          m.cylinder(0.054 * Math.sin(i), y, 0, w, w * 0.29, 1.039, tint(col, 0.82 + i * 0.088), 7, i);
          if (frost) {
            const form = m.count;
            m.cylinder(0.054 * Math.sin(i), y + 0.174, 0, w * 0.96, w * 0.3, 0.94, 'dde8f3', 7, i);
            for (let j = form; j < m.count; j++) {
              const k = j * 8;
              if (m.data[k + 1] < (y + 0.251) * size)
                m.data[k + 1] +=
                  size * (0.163 * Math.sin(5 * m.data[k] + seed) + 0.044 * Math.sin(7 * m.data[k + 2]));
            }
          }
        }
        m.cylinder(0.016, 2.889, 0, 0.399, 0, 0.997, frost ? 'dee9ef' : tint(col, 1.13), 7);
      } else {
        const col =
          climate === 'Autumn'
            ? ['bb462b', 'd5622b', 'd88722', 'ba8133', 'e6a23a', 'd2742c', '9c4931'][seed % 7]
            : frost
              ? '536d72'
              : ['599753', '83af3e', '72a449', '52985b', '6baa5b', '7fa53c', '388767'][seed % 7];
        const lean = 0.141 + rng() * 0.341,
          h = 1.89 + rng() * 0.54;
        m.beam([0, 0.812, 0], [lean, h, 0.173], 0.196, trunk);
        crown(lean, h + 0.134, 0, 1.173, 0.861, 1.064, col, 8, rng());
        for (let i = 0; i < 4; i++) {
          const a = (TAU * i) / 4,
            x = lean + Math.cos(a) * (0.68 + rng() * 0.49),
            z = Math.sin(a) * (0.68 + rng() * 0.41);
          const y = h - 0.645 + rng() * 0.717;
          m.beam([0, 0.87, 0], [x * 0.84, y, z * 0.84], 0.116, trunk);
          const r = 0.582 + rng() * 0.379;
          crown(x, y + 0.118, z, r, r * 0.763, r, tint(col, 0.82 + 0.3 * rng()), 7, rng());
        }
      }
    },
    size,
  );
}

export function bush(m, x, z, r, col = '74ac42', fruit = false) {
  for (let j = 0; j < 3; j++) {
    const h = r * (j === 1 ? 0.82 : 0.57),
      cx = x + (j - 1) * r * 0.51;
    const cz = z + (j === 1 ? -0.16 : 0),
      phase = j * 1.53;
    m.gem(cx, h * 0.58, cz, h, h, h, col, 5, phase);
    // Put the fruit along the edges from the crown to its upper ring.
    if (fruit) {
      for (let k = 0; k < 3; k++) {
        const a = phase + Math.PI / 5 + (k * 2 * TAU) / 5;
        const t = 0.5 + k * 0.18;
        const r = h * 0.87 * t;
        m.gem(cx + Math.cos(a) * r, h * (1.58 - 0.47 * t), cz + Math.sin(a) * r, 0.085, 0.091, 0.085, 'e73922', 5);
      }
    }
  }
}

export function woodland(nodes, climate) {
  const m = new Mesh(),
    soft = new Mesh();
  for (const { type, x, z, size: s, variant, id } of nodes) {
    const seed = Number(id.slice(1)) + 37;
    soft.disk(x, 0.021, z, 1.28 * s, 1.15 * s, '304b21', 0.52, 0);
    if (type === 'tree') tree(m, x, z, variant, s, seed, climate);
    else if (type === 'berry') bush(m, x, z, s * 0.67, '4a923d', true);
    else {
      m.gem(x, 0.24 * s, z, 0.67 * s, 0.59 * s, 0.54 * s, '989798', 6, seed);
      m.gem(x + 0.46 * s, 0.16 * s, z + 0.32 * s, 0.39 * s, 0.39 * s, 0.37 * s, 'b7b5a8', 5, seed);
      m.gem(x - 0.48 * s, 0.07 * s, z + 0.33 * s, 0.28 * s, 0.27 * s, 0.28 * s, 'aaa89a', 5, seed);
    }
  }
  return { m, soft };
}

// Flat, folded leaves retain a recognizable silhouette at the distant village scale.
function frond(m, x, y, z, r, col, rng) {
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7,
      u = Math.cos(a),
      v = Math.sin(a),
      length = (0.46 + 0.62 * rng()) * r;
    const p = [x, y, z],
      q = [x + u * length * 0.43, y + 0.48 * r, z + v * length * 0.43];
    const end = [x + u * length, y + r * (0.27 + rng() * 0.66), z + v * length];
    for (const s of [-1, 1]) {
      const t = [q[0] + v * 0.21 * r * s, q[1] - 0.088 * r, q[2] - u * 0.21 * r * s];
      m.quad(p, q, end, t, tint(col, s < 0 ? 1.07 : 0.87));
    }
  }
}

export function meadow(paths, climate) {
  const m = new Mesh(),
    position = random(982);
  for (let j = 0; j < 6300; j++) {
    const rng = random(j * 233);
    const x = position() * 55 - 28,
      z = position() * 46 - 32,
      d = land(x, z);
    if (d < 0.42) {
      if (d > -0.97 && d < 0.05 && rng() < 0.22 && Math.abs(x - 6) > 2) {
        const r = 0.194 + 0.376 * rng();
        m.gem(x, -0.396, z, r * 1.2, r * 0.727, r, 'a39e9a', 6, j);
        m.gem(x + r, -0.464, z + 0.174, r * 0.73, r * 0.49, r * 0.69, 'b4aa9e', 5, j);
      }
      if (d > 0.049 && Math.abs(x - 5.2) > 0.93 && rng() < 0.48)
        frond(m, x, 0, z, rng() * 0.367 + 0.24, '768c2c', rng);
      continue;
    }
    if (climate === 'Winter') {
      if (j % 7 === 0) m.disk(x, 0.004, z, 0.34, 0.187, 'd3dce4', 1, 1, 7);
      continue;
    }
    const start = m.count;
    const r = rng() * 0.274 + 0.081;
    const col = climate === 'Autumn' ? 'e7b248' : rng() < 0.5 ? 'bdcf5f' : '8cb03f';
    if (j % 3 === 1)
      m.disk(
        x,
        0.005,
        z,
        r * 1.51,
        r * 0.72,
        climate === 'Autumn' ? 'd2ad47' : rng() < 0.5 ? 'aaca57' : '99b74e',
        1,
        1,
        6,
      );
    if (Math.sin(0.813 * x + 0.7 * z) + Math.cos(z * 0.924 - x * 0.283) + rng() < 0.117) continue;
    for (let i = 0; i < 5; i++) {
      const u = x + rng() * 0.367,
        v = z + rng() * 0.305,
        k = 0.044 + rng() * 0.175;
      m.tri([u - 0.06, 0, v], [u + 0.049, 0, v], [u + 0.093 * rng() - 0.04, k, v - 0.06], col);
    }
    if (rng() < 0.105) {
      const blossoms = ['fff3c8', 'ffbc3d', 'fffbe1', 'ff9669', 'ef5881'][j % 5];
      for (let i = 0; i < 4; i++) {
        const u = x + rng() * 0.477,
          v = z + rng() * 0.325;
        const k = 0.086 + rng() * 0.178;
        m.tri([u - 0.067, 0, v], [u + 0.039, 0, v], [u, k, v], '779b37');
        m.gem(u, k, v, 0.063, 0.046, 0.063, blossoms, 5, i);
      }
    }
    if (paths.some((p) => (x + 0.19 - p.x) ** 2 + (z + 0.15 - p.z) ** 2 < 0.36)) m.count = start;
  }
  return m;
}

export function understory(nodes, climate) {
  const m = new Mesh();
  for (const n of nodes) {
    if (n.type !== 'tree') continue;
    const rng = random(14141 + Number(n.id.slice(1)));
    const { x, z, size: s } = n;
    if (climate === 'Winter') {
      m.gem(x + 0.327, 0.067, z + 0.207, 0.672 * s, 0.292 * s, 0.497 * s, 'e6eef0', 6, rng());
      continue;
    }
    if (rng() > 0.34)
      bush(m, x - 0.52 * s, z + 0.217 * s, rng() * 0.378 + 0.27, rng() < 0.5 ? '618e37' : '80a539');
    if (rng() < 0.88) frond(m, x + 0.37, 0, z + 0.284, 0.419 + rng() * 0.456, '81ad39', rng);
    if (rng() < 0.75) frond(m, x - 0.42, 0, z + 0.52, 0.32 + rng() * 0.34, 'a3bd37', rng);
  }
  return m;
}
