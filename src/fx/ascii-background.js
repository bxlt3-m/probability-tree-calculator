export function initAsciiBackground({ getSymbols }) {
  const cv = document.getElementById("ascii-canvas"),
    x = cv.getContext("2d"),
    R = document.documentElement,
    rm = matchMedia("(prefers-reduced-motion:reduce)");
  const P = {
    dark: ["#1F5A4B", "#A9CFC0", "#FFE27A"],
    light: ["#9DB8AD", "#2F6B58", "#D4352A"],
  };
  const LV = [" ", "·", ".", ":", "/", "+", "∪", "∩", "1", "2", "3", "5", "8"];
  const RG = {};
  let AT = {},
    gc,
    gx,
    gd,
    mc,
    mcx,
    gw = 1,
    gh = 1,
    dA = 1,
    W = 0,
    H = 0,
    cs = 16,
    cw = 9.6,
    cols = 0,
    rows = 0,
    t = 0,
    intro = 0,
    last = 0,
    raf = 0,
    bag = ["R", "V", "J"],
    bt = 0,
    mx = 0,
    my = 0,
    ms = 0,
    ck = [];
  const hs = (a, b) => {
    const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const rgb = (h) =>
    RG[h] ||
    (RG[h] = [
      parseInt(h.slice(1, 3), 16),
      parseInt(h.slice(3, 5), 16),
      parseInt(h.slice(5, 7), 16),
    ]);
  const gl = (ch, col) => {
    const k = ch + col;
    let c = AT[k];
    if (!c) {
      c = document.createElement("canvas");
      c.width = Math.ceil(cw * dA);
      c.height = Math.ceil(cs * dA);
      const g = c.getContext("2d");
      g.scale(dA, dA);
      g.font = "300 " + cs * 0.78 + "px ui-monospace,Menlo,Consolas,monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = col;
      g.fillText(ch, cw / 2, cs / 2);
      AT[k] = c;
    }
    return c;
  };
  const hold = 0;
  const still = () => rm.matches || R.dataset.fxGrid === "off" || hold;
  function draw() {
    x.clearRect(0, 0, W, H);
    if (R.dataset.fxGrid === "off") return;
    const gdt = gd.data;
    gdt.fill(0);
    const pal = P[R.dataset.theme === "light" ? "light" : "dark"],
      asp = W / H,
      span = 0.5 * Math.max(asp, 0.75),
      f = Math.floor(t * 9),
      fr = Math.floor(t * 20);
    if (Date.now() - bt > 600) {
      bt = Date.now();
      const symbols = getSymbols();
      if (symbols.length) bag = symbols;
    }
    for (let r = 0; r < rows; r++) {
      const v = 0.5 - (r + 0.5) / rows;
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols - 0.5,
          xx = (u * asp) / span,
          sw = 0.03 * Math.sin(xx * 1.7 + t * 0.55) + 0.035 * Math.sin(u * 9 + t * 0.7),
          dy = Math.abs(v - sw),
          wd = (0.13 + 0.22 * xx * xx) * (1 + 0.06 * Math.sin(t * 0.8)) * 1.25,
          val = Math.exp(-Math.pow(dy / wd, 2.2)) * (0.42 + 0.58 * Math.exp(-xx * xx * 1.8)),
          ord = Math.min(1, dy * 2.4 + Math.abs(xx) * 0.3),
          rev = Math.max(0, Math.min(1, (intro * 1.45 - ord) / 0.45)),
          tn = val * rev,
          X = c * cw + cw / 2,
          Y = r * cs + cs / 2;
        let sc = 0;
        if (ms > 0) {
          const dx = X - mx,
            dY = Y - my;
          sc = ms * Math.exp(-(dx * dx + dY * dY) / Math.pow(H * 0.1, 2));
        }
        for (const k of ck) {
          const d = Math.hypot(X - k.x, Y - k.y);
          sc = Math.max(
            sc,
            Math.exp(-Math.pow((d - k.a * H * 0.75) / (H * 0.06), 2)) * Math.max(0, 1 - k.a / 1.2),
          );
        }
        if (tn < 0.06 && sc < 0.2) continue;
        const q = hs(c, r);
        if (sc < 0.2 && q > Math.min(1, 0.8 * (0.3 + tn * 1.1))) continue;
        let ch, col, al;
        if (sc > 0.2 && hs(c + fr, r) < sc * 1.25) {
          ch = LV[1 + Math.floor(hs(r, c + fr) * (LV.length - 1))];
          col = pal[2];
          al = 0.95;
        } else {
          const i = Math.floor(
            Math.min(1, Math.max(0, Math.pow(tn, 0.75) + (hs(c, r + f + q * 9) - 0.5) * 0.1)) *
              (LV.length - 1) +
              0.5,
          );
          ch = i >= LV.length - 2 ? bag[Math.floor(q * 997) % bag.length] : LV[i];
          col = tn > 0.55 ? pal[1] : pal[0];
          al = (0.25 + tn * 0.6) * (pal === P.light ? 0.7 : 1);
        }
        if (ch === " ") continue;
        x.globalAlpha = al;
        x.drawImage(gl(ch, col), X - cw / 2, Y - cs / 2, cw, cs);
        {
          const q2 = rgb(col),
            k = al * (sc > 0.2 ? 1.4 : 0.5),
            gi = ((r >> 1) * gw + (c >> 1)) * 4;
          gdt[gi] += q2[0] * k;
          gdt[gi + 1] += q2[1] * k;
          gdt[gi + 2] += q2[2] * k;
          gdt[gi + 3] += 150 * k;
        }
      }
    }
    gx.putImageData(gd, 0, 0);
    mcx.clearRect(0, 0, mc.width, mc.height);
    mcx.drawImage(gc, 0, 0, mc.width, mc.height);
    const lt = R.dataset.theme === "light";
    x.globalCompositeOperation = lt ? "source-over" : "lighter";
    x.globalAlpha = lt ? 0.3 : 0.5;
    x.drawImage(mc, 0, 0, W, H);
    x.globalCompositeOperation = "source-over";
    x.globalAlpha = 1;
  }
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * d;
    cv.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    cs = W > 1100 ? 20 : W < 700 ? 15 : 17;
    AT = {};
    dA = d;
    cw = cs * 0.6;
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / cs);
    gw = Math.ceil(cols / 2);
    gh = Math.ceil(rows / 2);
    gc = document.createElement("canvas");
    gc.width = gw;
    gc.height = gh;
    gx = gc.getContext("2d");
    gd = gx.createImageData(gw, gh);
    mc = document.createElement("canvas");
    mc.width = gw * 4;
    mc.height = gh * 4;
    mcx = mc.getContext("2d");
    mcx.imageSmoothingQuality = "high";
    draw();
  }
  function frame(n) {
    raf = 0;
    if (document.hidden) return;
    if (last && n - last < (intro < 1 || ms > 0 || ck.length ? 52 : 120)) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min(0.15, (n - last) / 1000) : 0.016;
    last = n;
    t += dt * 0.5;
    if (intro < 1) intro = Math.min(1, intro + dt / 2.4);
    ms = Math.max(0, ms - dt / 0.7);
    ck.forEach((k) => (k.a += dt));
    ck = ck.filter((k) => k.a < 1.2);
    if (still()) intro = 1;
    draw();
    if (!still()) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (raf || document.hidden) return;
    if (R.dataset.fxMotion === "off" || rm.matches) intro = 1;
    if (still()) {
      intro = 1;
      draw();
    } else raf = requestAnimationFrame(frame);
  }
  addEventListener("resize", size);
  addEventListener("fxchange", kick);
  addEventListener("hashchange", () => {
    last = 0;
    kick();
  });
  addEventListener("themechange", draw);
  document.addEventListener("visibilitychange", () => {
    last = 0;
    kick();
  });
  addEventListener(
    "pointermove",
    (e) => {
      if (still() || e.pointerType === "touch") return;
      mx = e.clientX;
      my = e.clientY;
      ms = 1;
    },
    { passive: true },
  );
  addEventListener(
    "pointerdown",
    (e) => {
      if (still() || e.pointerType === "touch") return;
      ck.unshift({ x: e.clientX, y: e.clientY, a: 0 });
      ck.length = Math.min(ck.length, 4);
    },
    { passive: true },
  );
  size();
  kick();
}
