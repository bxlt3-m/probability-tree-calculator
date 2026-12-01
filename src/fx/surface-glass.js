export function initSurfaceGlass() {
  const ua = navigator.userAgent,
    ok = !(/Safari/.test(ua) && !/Chrome/.test(ua)) && !/Firefox/.test(ua);
  let n = 0;
  const mk = (w, h, r, id) => {
    const e = Math.min(w, h) * 0.035;
    return (
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="r${id}" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="red"/></linearGradient><linearGradient id="b${id}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="blue"/></linearGradient><filter id="s${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="11"/></filter></defs><rect width="${w}" height="${h}" fill="black"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#r${id})"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#b${id})" style="mix-blend-mode:difference"/><rect x="${e}" y="${e}" width="${w - e * 2}" height="${h - e * 2}" rx="${r}" fill="hsl(0 0% 50% / .93)" filter="url(#s${id})"/></svg>`,
      )
    );
  };
  const ch = (c, v, sc, res) =>
    `<feDisplacementMap in="SourceGraphic" in2="map" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="d${res}"/><feColorMatrix in="d${res}" type="matrix" values="${v}" result="${res}"/>`;
  document.querySelectorAll(".nav,.tb,.sf,.sf-gl").forEach((el) => {
    const id = "gs" + ++n,
      r = +el.dataset.r || 20;
    el.classList.add("gs");
    if (!ok) {
      el.classList.add("gs--fb");
      return;
    }
    el.insertAdjacentHTML(
      "beforeend",
      `<svg class="gs-f" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><filter id="${id}" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%"><feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>` +
        ch(0, "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0", -180, "red") +
        ch(0, "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0", -170, "green") +
        ch(0, "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0", -160, "blue") +
        `<feBlend in="red" in2="green" mode="screen" result="rg"/><feBlend in="rg" in2="blue" mode="screen" result="o"/><feGaussianBlur in="o" stdDeviation=".5"/></filter></defs></svg>`,
    );
    el.classList.add("gs--svg");
    el.style.setProperty("--gf", `url(#${id})`);
    const fi = el.querySelector("feImage"),
      up = () => {
        const w = el.offsetWidth,
          h = el.offsetHeight;
        if (w && h) fi.setAttribute("href", mk(w, h, r, id));
      };
    new ResizeObserver(up).observe(el);
    up();
  });
}
