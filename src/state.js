import { defaultBag, PALETTE } from "./core/colors.js";

export const MAX_STAGES = 6;

// The screen is drawn from this object and nothing else.
export const state = {
  colors: defaultBag(),
  stages: [
    { type: "single", withReplacement: false },
    { type: "single", withReplacement: false },
    { type: "single", withReplacement: false },
  ],
  events: [],
  activeEvent: -1,
  reduceFractions: false,
  zoom: 1,
  tree: null,
  highlight: null,
  compareA: 0,
  compareB: 1,
};

export function bagSymbols() {
  return state.colors.flatMap((c) => Array(Math.min(c.count | 0, 20)).fill(c.symbol));
}

export function nextEventName() {
  const used = new Set(state.events.map((e) => e.name));
  for (let code = 65; code < 91; code++) {
    const letter = String.fromCharCode(code);
    if (!used.has(letter)) return letter;
  }
  return "A";
}

export function newColor() {
  return {
    ar: "",
    fr: "",
    symbol: "",
    count: 1,
    hex: PALETTE[state.colors.length % PALETTE.length],
  };
}

export function cleanColors(colors) {
  const seen = new Set();
  colors.forEach((color, index) => {
    color.count = Math.min(99, Math.max(0, Math.floor(+color.count) || 0));
    let symbol = String(color.symbol || "")
      .replace(/[^A-Za-z0-9\u0600-\u06FF]/g, "")
      .slice(0, 3);
    if (!symbol) {
      const fromFrench = String(color.fr || "").replace(/[^A-Za-z]/g, "")[0];
      symbol = (fromFrench || String.fromCharCode(65 + index)).toUpperCase();
    }
    const base = symbol;
    let suffix = 2;
    while (seen.has(symbol.toLowerCase())) symbol = base.slice(0, 2) + suffix++;
    seen.add(symbol.toLowerCase());
    color.symbol = symbol;
  });
}
