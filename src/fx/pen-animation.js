export function initPenAnimation({ isReducing }) {
  const rd = document.getElementById("reduce-toggle"),
    w = document.getElementById("tree-viewport"),
    R = document.documentElement,
    NS = "http://www.w3.org/2000/svg",
    SEL = "text.br:not([data-pen]), g.lf text:not([data-pen])";
  if (!rd || !w || !Element.prototype.animate) return;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a),
    mk = (n, a) => {
      const e = document.createElementNS(NS, n);
      for (const k in a) e.setAttribute(k, a[k]);
      return e;
    };
  const FR = /(\d+)\s*\/\s*(\d+)\s*$/,
    EASE = "cubic-bezier(.45,.05,.4,1)",
    HID = "inset(0px 100% 0px 0px)",
    VIS = "inset(0px 0px 0px 0px)",
    ERA = "inset(0px 0px 0px 100%)";
  let old = null;
  rd.addEventListener(
    "click",
    () => {
      const s = w.querySelector("svg");
      old = s ? [...s.querySelectorAll(SEL)].map((t) => t.textContent) : null;
    },
    true,
  );
  const eraser = (g) => {
    const e = mk("g", { "pointer-events": "none", "data-pen": "1" }),
      b = mk("g", { transform: "rotate(-8)" });
    e.style.opacity = 0;
    b.append(
      mk("rect", {
        x: -18,
        y: -4.5,
        width: 11,
        height: 9,
        rx: 2,
        fill: "#F2A7B8",
        stroke: "rgba(20,26,82,.4)",
        "stroke-width": 0.6,
      }),
      mk("rect", {
        x: -8,
        y: -4.5,
        width: 8,
        height: 9,
        rx: 2,
        fill: "#DCE1F8",
        stroke: "rgba(20,26,82,.4)",
        "stroke-width": 0.6,
      }),
    );
    e.append(b);
    g.append(e);
    return e;
  };
  const pen = (g) => {
    const e = mk("g", { "pointer-events": "none", "data-pen": "1" });
    e.style.opacity = 0;
    e.append(
      mk("path", {
        d: "M0 0 L3 -5 L13 -15 L16 -12 L6 -2 Z",
        fill: "var(--ac)",
        stroke: "var(--bg)",
        "stroke-width": 0.8,
        "stroke-linejoin": "round",
      }),
      mk("path", { d: "M0 0 L3 -5 L6 -2 Z", fill: "#111" }),
    );
    g.append(e);
    return e;
  };
  const frames = (D, list) => {
    let p = -1;
    return list.map(([ms, pr, ea]) => {
      ms = Math.max(ms, p + 1);
      p = ms;
      return Object.assign({ offset: Math.min(1, ms / D) }, pr, ea ? { easing: ea } : {});
    });
  };
  rd.addEventListener("click", () => {
    const o = old;
    old = null;
    if (!o || R.dataset.fxMotion === "off" || matchMedia("(prefers-reduced-motion:reduce)").matches)
      return;
    const s = w.querySelector("svg");
    if (!s) return;
    const nw = [...s.querySelectorAll(SEL)];
    if (nw.length !== o.length) return;
    const reducing = isReducing(),
      grp = mk("g", { "data-pen": "1", "pointer-events": "none" }),
      ink = getComputedStyle(R).getPropertyValue("--ac").trim() || "#1B2A9E",
      vh = innerHeight;
    s.appendChild(grp);
    let n = 0,
      end = 0;
    const done = [];
    nw.forEach((t) => {
      const i = nw.indexOf(t),
        ot = o[i],
        nt = t.textContent;
      if (ot === nt) return;
      const rc = t.getBoundingClientRect();
      if (rc.bottom < -80 || rc.top > vh + 80) return;
      const mine = [];
      try {
        const leaf = t.parentNode.classList && t.parentNode.classList.contains("lf");
        let fo = ot,
          fn = nt,
          pre = null,
          x0 = 0,
          fx = null;
        if (leaf) {
          const k = ot.lastIndexOf("→"),
            k2 = nt.lastIndexOf("→");
          if (k < 0 || k2 < 0) return;
          fo = ot.slice(k + 1).trim();
          fn = nt.slice(k2 + 1).trim();
          pre = ot.slice(0, ot.length - fo.length);
          if (nt.slice(0, nt.length - fn.length) !== pre) return;
          x0 = parseFloat(t.getAttribute("x")) || 0;
          const tm = t.cloneNode(false);
          tm.setAttribute("data-pen", "1");
          tm.style.visibility = "hidden";
          t.parentNode.appendChild(tm);
          const L = (z) => {
            tm.textContent = z;
            return tm.getComputedTextLength();
          };
          fx = x0 + L(pre + fn) - L(fn);
          tm.remove();
        }
        const m = FR.exec(fo),
          g = m ? gcd(+m[1], +m[2]) : 1,
          ex = reducing && m && g > 1 ? m[1] + "÷" + g + " / " + m[2] + "÷" + g : null;
        const ov = (txt, x) => {
          const c = t.cloneNode(false);
          c.setAttribute("data-pen", "1");
          c.textContent = txt;
          c.style.pointerEvents = "none";
          if (x != null) {
            c.setAttribute("x", x);
            c.setAttribute("text-anchor", "start");
          }
          t.parentNode.insertBefore(c, t.nextSibling);
          mine.push(c);
          return c;
        };
        const real = getComputedStyle(t).fill;
        if (leaf) ov(pre, x0);
        const oe = ov(fo, fx),
          ee = ex ? ov(ex, fx) : null,
          ne = ov(fn, fx);
        t.style.visibility = "hidden";
        mine.push({
          remove() {
            t.style.visibility = "";
          },
        });
        const bo = oe.getBBox(),
          be = ee && ee.getBBox(),
          bn = ne.getBBox();
        const E1 = [0, 600],
          W1 = [700, 1600],
          E2 = [1900, 2450],
          W2 = ex ? [2550, 3250] : [700, 1400],
          D = ex ? 3500 : 1600,
          dl = Math.min(n++ * 16, 320);
        end = Math.max(end, D + dl);
        const run = (el, kf, extra) =>
          el.animate(frames(D, kf), {
            duration: D,
            delay: dl + (extra || 0),
            fill: "both",
          });
        oe.style.clipPath = VIS;
        run(oe, [
          [0, { clipPath: VIS }],
          [E1[0] + 1, { clipPath: VIS }, EASE],
          [E1[1], { clipPath: ERA }],
          [D, { clipPath: ERA }],
        ]);
        if (ee) {
          ee.style.clipPath = HID;
          ee.style.fill = "var(--red)";
          run(ee, [
            [0, { clipPath: HID }],
            [W1[0], { clipPath: HID }, EASE],
            [W1[1], { clipPath: VIS }],
            [E2[0], { clipPath: VIS }, EASE],
            [E2[1], { clipPath: ERA }],
            [D, { clipPath: ERA }],
          ]);
        }
        ne.style.clipPath = HID;
        ne.style.fill = ink;
        run(ne, [
          [0, { clipPath: HID, fill: ink }],
          [W2[0], { clipPath: HID, fill: ink }, EASE],
          [W2[1], { clipPath: VIS, fill: ink }],
          [W2[1] + 300, { clipPath: VIS, fill: real }],
          [D, { clipPath: VIS, fill: real }],
        ]);
        const seg = (b, [a, z], dy) => {
          const y = b.y + b.height / 2 + dy,
            xs = b.x - 2,
            xe = b.x + b.width + 4,
            P = (x) => ({ transform: "translate(" + x + "px," + y + "px)" });
          return [
            [Math.max(0, a - 90), Object.assign(P(xs), { opacity: 0 })],
            [a, Object.assign(P(xs), { opacity: 1 }), EASE],
            [z, Object.assign(P(xe), { opacity: 1 })],
            [z + 140, Object.assign(P(xe), { opacity: 0 })],
          ];
        };
        [
          [0, 0],
          [3, 120],
        ].forEach(([dy, ex2]) => {
          const e = eraser(grp);
          mine.push(e);
          let k = seg(bo, E1, dy);
          if (be) k = k.concat(seg(be, E2, dy));
          run(e, k, ex2);
        });
        const p = pen(grp);
        mine.push(p);
        const ps = (b, [a, z]) => {
          const y = b.y + b.height * 0.82,
            xs = b.x - 1,
            xe = b.x + b.width,
            P = (x) => ({ transform: "translate(" + x + "px," + y + "px)" });
          return [
            [Math.max(0, a - 100), Object.assign(P(xs), { opacity: 0 })],
            [a, Object.assign(P(xs), { opacity: 1 }), EASE],
            [z, Object.assign(P(xe), { opacity: 1 })],
            [z + 160, Object.assign(P(xe), { opacity: 0 })],
          ];
        };
        let pk = [];
        if (be) pk = pk.concat(ps(be, W1));
        pk = pk.concat(ps(bn, W2));
        run(p, pk);
        done.push(mine);
      } catch {
        mine.forEach((e) => e.remove && e.remove());
      }
    });
    if (!done.length) {
      grp.remove();
      return;
    }
    setTimeout(() => {
      done.forEach((a) => a.forEach((e) => e.remove && e.remove()));
      grp.remove();
    }, end + 150);
  });
}
