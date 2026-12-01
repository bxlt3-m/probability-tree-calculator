import { LiquidGlass } from "./liquid-glass.js";
import { Spring, prefersReducedMotion, project, rubber, clamp } from "./spring.js";

export function initSwitch(el) {
  el.innerHTML = '<i class="on"></i><i class="thumb"></i>';
  const on = el.querySelector(".on"),
    thumb = el.querySelector(".thumb");
  LiquidGlass.apply(thumb, {
    radius: 20,
    distortion: -120,
    borderWidth: 0.22,
    softness: 5,
    blur: 0.5,
    saturate: 1.3,
    chroma: [0, 6, 12],
    smooth: 0.4,
  });

  const MAX = 22; // 88 − 58 − 2×4 (constant, no layout reads)
  let state = el.dataset.on === "true",
    lastT = -1;
  const px = new Spring(state ? MAX : 0, 0.34, 1);
  const sc = new Spring(1, 0.28, prefersReducedMotion ? 1 : 0.78);
  let raf = 0,
    last = 0,
    drag = null;

  function render() {
    const t = clamp((sc.x - 1) / 0.14, 0, 1); // 0 = resting, 1 = fully pressed
    thumb.style.transform = `translate3d(${px.x}px,0,0) scale(${sc.x})`;
    on.style.opacity = clamp(px.x / MAX, 0, 1);
    if (t !== lastT) {
      thumb.style.setProperty("--lg-tint", `hsl(0 0% 100% / ${(0.92 - 0.8 * t).toFixed(3)})`);
      lastT = t;
    }
  }
  function loop(ts) {
    const dt = clamp((ts - last) / 1000 || 0.016, 0.001, 0.034);
    last = ts;
    if (!drag || !drag.moving) px.step(dt);
    sc.step(dt);
    render();
    raf = drag || !px.rest || !sc.rest ? requestAnimationFrame(loop) : 0;
  }
  function wake() {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }

  function set(v, silent) {
    if (v !== state) {
      state = v;
      el.setAttribute("aria-checked", v);
      if (!silent && navigator.vibrate) navigator.vibrate(8);
      if (!silent) el.dispatchEvent(new CustomEvent("swchange", { detail: v, bubbles: true }));
    }
    px.t = v ? MAX : 0;
    wake();
  }

  el.addEventListener("pointerdown", (e) => {
    el.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      sx: e.clientX,
      x0: px.x,
      moving: false,
      hist: [{ x: px.x, t: e.timeStamp }],
    };
    sc.t = matchMedia("(hover:none)").matches ? 1 : 1.14;
    wake();
  });
  el.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx;
    if (!drag.moving && Math.abs(dx) > 5) drag.moving = true;
    if (drag.moving) {
      let x = drag.x0 + dx;
      x = x < 0 ? -rubber(-x) : x > MAX ? MAX + rubber(x - MAX) : x;
      px.x = x;
      px.v = 0;
      drag.hist.push({ x, t: e.timeStamp });
      if (drag.hist.length > 6) drag.hist.shift();
    }
  });
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    sc.t = 1;
    if (!d.moving) {
      px.z = 1;
      set(!state);
      return;
    }
    const a = d.hist[0],
      b = d.hist[d.hist.length - 1];
    const v = b.t > a.t ? ((b.x - a.x) / (b.t - a.t)) * 1000 : 0;
    px.v = v;
    px.z = !prefersReducedMotion && Math.abs(v) > 250 ? 0.82 : 1;
    set(px.x + project(v) > MAX / 2);
  }
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  el.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      px.z = 1;
      set(!state);
    }
    if (e.key === "ArrowRight") {
      px.z = 1;
      set(true);
    }
    if (e.key === "ArrowLeft") {
      px.z = 1;
      set(false);
    }
  });
  el._set = set;
  render();
}
