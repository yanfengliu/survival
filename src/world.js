// World coordinates are in village units. +z points towards the bay, +y is up.
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A long southern inlet with a small sandy landing at the foot of the main road.
export function land(x, z) {
  const island =
    25 -
    Math.hypot(x * 0.96, z + 5) +
    1.35 * Math.sin(x * 0.46 + z * 0.29) +
    0.73 * Math.cos(z * 0.8 - x * 0.4) +
    0.42 * Math.sin(1.04 * x + 0.22 * z);
  const shore =
    7.5 -
    2.24 * Math.tanh((x - 1) * 0.4) +
    0.86 * Math.cos(x * 0.57 - 1.5) -
    0.58 * Math.sin(x * 0.94) +
    0.33 * Math.sin(x * 1.75) +
    4 * Math.exp(-((x + 15) ** 2) / 27);
  return Math.min(island, (shore - z) * 0.85);
}

export function sampleCurve(points, spacing = 0.32) {
  const out = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i - 1] || points[i],
      b = points[i],
      c = points[i + 1],
      d = points[i + 2] || c;
    const n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / spacing);
    for (let j = 0; j < n; j++) {
      const t = j / n,
        v = t * t,
        w = v * t;
      const p = (k) =>
        0.5 * ((v * 2 - w - t) * a[k] + (2 - 5 * v + 3 * w) * b[k] + (t + 4 * v - 3 * w) * c[k] + (w - v) * d[k]);
      out.push({ x: p(0), z: p(1) });
    }
  }
  return out;
}

export function createWorld() {
  const buildings = [
    ['hall', -1.92, -2.15, 0.51, 0, 2],
    ['cottage', -7.35, -1.73, 0.66, 0, 1.45],
    ['cottage', -4.9, 4.47, -0.58, 0, 1.45],
    ['mill', 4.65, -3.45, -0.46, 1, 1.4],
    ['farm', 8.22, 0.64, -0.38, 2, 2],
    ['lumber', -10.9, 2.96, 0.56, 1, 1.5],
    ['well', 0.76, 1.28, -0.44, 0, 0.65],
    ['dock', 4.9, 5.32, 0.37, 1, 1],
  ].map(([type, x, z, angle, workers, r]) => ({ id: type + x, type, x, z, angle, workers, r, progress: 1 }));

  const paths = [
    [
      [-15, -4],
      [-10.4, -2.3],
      [-8.5, 0.32],
      [-6.22, 0.7],
      [-3.9, 1.65],
      [-0.3, 1.15],
      [1.08, 0.22],
      [3.33, -1.38],
      [5.62, -1.43],
      [6.23, -0.76],
    ],
    [
      [-10.32, 4.28],
      [-8.32, 2.81],
      [-6.8, 0.64],
    ],
    [
      [-1.18, -0.86],
      [-1, 0.42],
      [-0.25, 1.2],
      [0.57, 2.46],
      [2.99, 3.12],
      [4.65, 5.26],
    ],
    [
      [-5.61, 5.63],
      [-3.68, 5.32],
      [-2.37, 3.32],
      [-2.77, 1.4],
    ],
    [
      [1.35, 0.02],
      [1.84, 1.34],
      [3.28, 3.28],
      [5.8, 2.4],
      [7.75, 2.82],
      [10.5, 1.96],
      [13.45, 2.25],
    ],
    [
      [2.46, -0.85],
      [1.66, -2.3],
      [1.25, -5.16],
      [2.56, -7.65],
      [1.17, -12.3],
    ],
    [
      [-6.35, 0.51],
      [-5.14, -1.36],
      [-5.61, -5],
      [-4.66, -8.82],
    ],
  ].flatMap((p) => sampleCurve(p));

  const rng = random(1985),
    nodes = [];
  function add(type, x, z, size, variant = 0) {
    nodes.push({ id: 'n' + nodes.length, type, x, z, size, variant });
  }
  // Keep a few landmark trees near the houses and carve glades out of the woods.
  const trees = [
    [-9.9, -0.67, 1.15, 1],
    [-8.68, -3.33, 1.2, 0],
    [-4.25, -3.9, 0.91, 2],
    [-8.16, 4.44, 1.1, 2],
    [-2.7, 6.78, 0.81, 0],
    [-7.05, 7.45, 1.17, 1],
    [-0.34, -5.64, 0.99, 1],
    [7.26, -4.9, 1.09, 0],
    [10.64, -1.95, 1.23, 1],
    [11.62, -0.29, 0.86, 2],
    [12.62, 3.28, 1, 0],
    [2.77, -6.71, 0.88, 2],
  ];
  for (const [x, z, size, variant] of trees) add('tree', x, z, size, variant);
  for (const [x, z, size] of [
    [-9.13, 5.87, 0.95],
    [-7.7, -4.13, 0.8],
    [-4.17, -0.77, 0.78],
    [-1.18, 5.36, 1],
    [2.9, -3.47, 0.76],
    [7.38, -2.67, 0.89],
    [10.55, 3.01, 0.96],
  ])
    add('berry', x, z, size);
  for (const [x, z, size] of [
    [-6.74, 2.69, 0.78],
    [-0.26, 7.13, 0.79],
    [9.4, -3.58, 1.02],
    [-9.3, -2.32, 0.65],
    [-3.75, -5.92, 0.94],
    [11.32, 3.7, 1.04],
  ])
    add('rock', x, z, size);

  for (let i = 0; i < 1900; i++) {
    const x = rng() * 56 - 28,
      z = rng() * 44 - 31;
    if (land(x, z) < 0.82) continue;
    if (Math.hypot(x + 11.5, z + 5) < 3.45 || Math.hypot(x - 6, z + 8) < 3.45) continue;
    const size = 0.62 + rng() * 0.84;
    if (x > -11.95 && x < 12 && z > -6.5 && z < 8.61) continue;
    if (Math.sin(x * 0.57 + 0.36 * z) + Math.cos(z * 0.74) > 1.08 && rng() < 0.88) continue;
    if (
      buildings.some((b) => Math.hypot(b.x - x, b.z - z) < b.r + size) ||
      paths.some((p) => Math.hypot(p.x - x, p.z - z) < 0.84) ||
      nodes.some((n) => Math.hypot(n.x - x, n.z - z) < 0.68 * (n.size + size))
    )
      continue;
    const type = rng() < 0.11 ? 'rock' : rng() < 0.11 ? 'berry' : 'tree';
    add(type, x, z, size, rng() < 0.53 ? 0 : rng() < 0.66 ? 1 : 2);
  }
  return { buildings, nodes, paths };
}
