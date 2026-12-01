const D = {
  radius: null,
  distortion: -180,
  chroma: [0, 10, 20],
  borderWidth: 0.07,
  brightness: 50,
  opacity: 0.93,
  softness: 11,
  smooth: 0.5,
  blur: 3,
  saturate: 1.3,
};
let uid = 0;
function sup() {
  const u = navigator.userAgent;
  if (/Firefox/.test(u)) return false;
  if (/Safari/.test(u) && !/Chrome|Chromium|Edg/.test(u)) return false;
  const d = document.createElement("div");
  d.style.backdropFilter = "url(#x)";
  return d.style.backdropFilter !== "";
}
const SUPPORTED = sup();
function map(w, h, r, id, o) {
  const e = Math.min(w, h) * o.borderWidth * 0.5;
  const s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="r${id}" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="red"/></linearGradient><linearGradient id="b${id}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="blue"/></linearGradient><filter id="s${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${o.softness}"/></filter></defs><rect width="${w}" height="${h}" fill="black"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#r${id})"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#b${id})" style="mix-blend-mode:difference"/><rect x="${e}" y="${e}" width="${w - e * 2}" height="${h - e * 2}" rx="${r}" fill="hsl(0 0% ${o.brightness}% / ${o.opacity})" filter="url(#s${id})"/></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(s);
}
const K = {
  red: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  green: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  blue: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
};
function ch(n, sc) {
  return `<feDisplacementMap in="SourceGraphic" in2="map" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" type="matrix" values="${K[n]}" result="${n}"/>`;
}
function filt(id, o) {
  const [a, b, c] = o.chroma;
  return `<svg class="lg__filter" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><filter id="${id}" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%"><feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>${ch("red", o.distortion + a)}${ch("green", o.distortion + b)}${ch("blue", o.distortion + c)}<feBlend in="red" in2="green" mode="screen" result="rg"/><feBlend in="rg" in2="blue" mode="screen" result="rgb"/><feGaussianBlur in="rgb" stdDeviation="${o.smooth}"/></filter></defs></svg>`;
}
function apply(t, opt) {
  if (typeof t === "string")
    return Array.from(document.querySelectorAll(t)).map((e) => apply(e, opt));
  const el = t;
  if (!el || el._lg) return el && el._lg;
  const o = Object.assign({}, D, opt);
  el.classList.add("lg");
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.style.setProperty("--lg-blur", o.blur + "px");
  el.style.setProperty("--lg-sat", o.saturate);
  if (!SUPPORTED) {
    el.classList.add("lg--fallback");
    return (el._lg = {
      update() {},
      destroy() {
        el.classList.remove("lg", "lg--fallback");
        delete el._lg;
      },
    });
  }
  const id = "lg" + ++uid;
  el.insertAdjacentHTML("beforeend", filt(id, o));
  const fi = el.querySelector("feImage");
  el.classList.add("lg--svg");
  el.style.setProperty("--lg-filter", `url(#${id})`);
  function update() {
    const w = el.offsetWidth,
      h = el.offsetHeight;
    if (!w || !h) return;
    const r =
      o.radius != null ? o.radius : parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    fi.setAttribute("href", map(w, h, r, id, o));
  }
  const ro = new ResizeObserver(update);
  ro.observe(el);
  update();
  return (el._lg = {
    update,
    destroy() {
      ro.disconnect();
      el.querySelector(".lg__filter")?.remove();
      el.classList.remove("lg", "lg--svg");
      delete el._lg;
    },
  });
}
export const LiquidGlass = { apply, supported: SUPPORTED, defaults: D };
