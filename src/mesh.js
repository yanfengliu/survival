// Mesh primitives are authored locally, then baked into a small number of draw calls.
const palette = new Map();
export const TAU = Math.PI * 2;
export function rgb(code) {
  if (typeof code !== 'string') return code;
  if (!palette.has(code)) {
    const c = parseInt(code, 16);
    palette.set(code, [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]);
  }
  return palette.get(code);
}
export function tint(code, k) {
  return rgb(code).map((v) => v * k);
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, n) => [a[0] * n, a[1] * n, a[2] * n];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
const ring = (n, phase) =>
  Array.from({ length: n }, (_, i) => [Math.cos(phase + (TAU * i) / n), Math.sin(phase + (TAU * i) / n)]);

export class Mesh {
  constructor() {
    this.data = new Float32Array(16384);
    this.count = 0;
    this.origin = [0, 0, 0];
    this.axes = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
    this.mode = 0;
  }
  vector([x, y, z]) {
    const [a, b, c] = this.axes;
    return [a[0] * x + b[0] * y + c[0] * z, a[1] * x + b[1] * y + c[1] * z, a[2] * x + b[2] * y + c[2] * z];
  }
  point(p) {
    return add(this.origin, this.vector(p));
  }
  group(x, y, z, yaw, draw, scale = 1, roll = 0) {
    const origin = this.origin,
      axes = this.axes;
    this.origin = this.point([x, y, z]);
    const c = Math.cos(yaw) * scale,
      s = Math.sin(yaw) * scale,
      a = Math.cos(roll),
      b = Math.sin(roll);
    this.axes = [
      this.vector([c * a, b * scale, -s * a]),
      this.vector([-c * b, a * scale, s * b]),
      this.vector([s, 0, c]),
    ];
    draw();
    this.origin = origin;
    this.axes = axes;
  }
  vertex(p, c, alpha = 1, k = 1) {
    const i = this.count++ * 8;
    if (i >= this.data.length) {
      const d = new Float32Array(i * 2);
      d.set(this.data);
      this.data = d;
    }
    const v = this.data;
    v[i] = p[0];
    v[i + 1] = p[1];
    v[i + 2] = p[2];
    v[i + 3] = c[0] * k;
    v[i + 4] = c[1] * k;
    v[i + 5] = c[2] * k;
    v[i + 6] = alpha;
    v[i + 7] = this.mode;
  }
  face(a, b, c, col, d) {
    const n = unit(cross(sub(b, a), sub(c, a)));
    const light = Math.max(0, -0.51 * n[0] + 0.79 * n[1] + 0.34 * n[2]);
    const k = this.mode ? 1 : 0.749 + 0.31 * light + 0.097 * n[1];
    const color = rgb(col);
    this.vertex(a, color, 1, k);
    this.vertex(b, color, 1, k);
    this.vertex(c, color, 1, k);
    if (d) {
      this.vertex(a, color, 1, k);
      this.vertex(c, color, 1, k);
      this.vertex(d, color, 1, k);
    }
  }
  tri(a, b, c, col) {
    this.face(this.point(a), this.point(b), this.point(c), col);
  }
  quad(a, b, c, d, col) {
    this.face(this.point(a), this.point(b), this.point(c), col, this.point(d));
  }
  block(center, u, v, w, col) {
    const corners = [];
    for (let i = 0; i < 8; i++)
      corners.push(
        add(add(add(center, mul(u, i & 1 ? 0.5 : -0.5)), mul(v, i & 2 ? 0.5 : -0.5)), mul(w, i & 4 ? 0.5 : -0.5)),
      );
    for (const [a, b, c, d] of [
      [0, 2, 3, 1],
      [4, 5, 7, 6],
      [0, 4, 6, 2],
      [1, 3, 7, 5],
      [2, 6, 7, 3],
      [0, 1, 5, 4],
    ])
      this.face(corners[a], corners[b], corners[c], col, corners[d]);
  }
  box(x, y, z, w, h, d, col) {
    this.block(this.point([x, y, z]), this.vector([w, 0, 0]), this.vector([0, h, 0]), this.vector([0, 0, d]), col);
  }
  beam(a, b, width, col, depth = width) {
    const along = sub(b, a),
      axis = unit(along);
    const side = unit(cross(Math.abs(axis[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1], axis));
    this.block(
      this.point(mul(add(a, b), 0.5)),
      this.vector(along),
      this.vector(mul(side, width)),
      this.vector(mul(cross(axis, side), depth)),
      col,
    );
  }
  cylinder(x, y, z, base, top, h, col, n = 8, phase = 0) {
    const r = ring(n, phase);
    const layer = (dy, rad) => r.map(([u, v]) => this.point([x + u * rad, dy, z + v * rad]));
    const a = layer(y, base),
      b = layer(y + h, top);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.face(a[i], b[i], top ? b[j] : a[j], col, top ? a[j] : null);
      if (i && i < n - 1 && top) this.face(b[0], b[j], b[i], col);
      if (i && i < n - 1) this.face(a[0], a[i], a[j], col);
    }
  }
  gem(x, y, z, w, h, d, col, n = 6, phase = 0) {
    const top = this.point([x, y + h, z]),
      base = this.point([x, y - h, z]);
    const a = ring(n, phase).map(([u, v]) => this.point([x + w * u, y - h * 0.32, z + d * v]));
    const b = ring(n, phase + Math.PI / n).map(([u, v]) =>
      this.point([x + w * u * 0.87, y + h * 0.53, z + d * v * 0.87]),
    );
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.face(a[i], b[i], a[j], col);
      this.face(a[j], b[i], b[j], col);
      this.face(b[i], top, b[j], col);
      this.face(a[i], a[j], base, col);
    }
  }
  disk(x, y, z, w, d, col, alpha = 1, edge = alpha, n = 12) {
    const c = rgb(col),
      center = this.point([x, y, z]);
    const p = ring(n, 0).map(([u, v]) => this.point([x + u * w, y, z + v * d]));
    for (let i = 0; i < n; i++) {
      this.vertex(center, c, alpha);
      this.vertex(p[i], c, edge);
      this.vertex(p[(i + 1) % n], c, edge);
    }
  }
}
