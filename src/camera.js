const bounds = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export class Camera {
  constructor(canvas) {
    this.canvas = canvas;
    this.home();
  }
  home() {
    this.x = 0;
    this.z = -0.24;
    this.zoom = 1;
    this.yaw = 0.081;
    this.pitch = 0.744;
    this.resize();
  }
  resize() {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    const dpi = Math.min(devicePixelRatio, 1.75, 2560 / w);
    if (this.canvas.width !== Math.round(w * dpi)) this.canvas.width = Math.round(w * dpi);
    if (this.canvas.height !== Math.round(h * dpi)) this.canvas.height = Math.round(h * dpi);
    this.w = w;
    this.h = h;
    this.scale = Math.min(w / 29.6, h / 17.45) * this.zoom;
    this.width = w / this.scale;
    this.height = h / this.scale;
  }
  center(x, z) {
    this.x = bounds(x, -25, 25);
    this.z = bounds(z, -30, 13);
  }
  project(p, y = 0) {
    const x = p.x - this.x,
      z = p.z - this.z;
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw);
    return {
      x: this.w / 2 + (x * c - z * s) * this.scale,
      y: this.h / 2 + ((x * s + z * c) * Math.sin(this.pitch) - y * Math.cos(this.pitch)) * this.scale,
    };
  }
  ground(px, py) {
    const u = (px - this.w / 2) / this.scale,
      v = (py - this.h / 2) / this.scale / Math.sin(this.pitch);
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw);
    return { x: this.x + u * c + v * s, z: this.z - u * s + v * c };
  }
  pan(dx, dy) {
    const p = this.ground(this.w / 2 + dx, this.h / 2 + dy);
    this.center(p.x, p.z);
  }
  magnify(factor, x = this.w / 2, y = this.h / 2) {
    const p = this.ground(x, y);
    this.zoom = bounds(this.zoom * factor, 0.51, 3.35);
    this.resize();
    const q = this.ground(x, y);
    this.center(this.x + p.x - q.x, this.z + p.z - q.z);
  }
}
