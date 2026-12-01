export class Spring {
  constructor(v, response = 0.35, zeta = 1) {
    this.x = v;
    this.v = 0;
    this.t = v;
    this.r = response;
    this.z = zeta;
  }
  step(dt) {
    const w = (2 * Math.PI) / this.r;
    // Never integrate backwards or with zero steps: a negative `dt` (rAF
    // timestamps can precede performance.now()) used to make this loop forever.
    const safeDt = Math.max(0, Number.isFinite(dt) ? dt : 0);
    let n = Math.max(1, Math.ceil(safeDt / 0.008));
    const h = safeDt / n;
    while (n--) {
      const a = w * w * (this.t - this.x) - 2 * this.z * w * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }
  get rest() {
    return Math.abs(this.t - this.x) < 0.03 && Math.abs(this.v) < 0.03;
  }
}
export const prefersReducedMotion =
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion:reduce)").matches;
export const project = (v, d = 0.998) => ((v / 1000) * d) / (1 - d);
export const rubber = (o, dim = 44, c = 0.55) => (o * dim * c) / (dim + c * Math.abs(o));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
