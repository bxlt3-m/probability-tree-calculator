export const PALETTE = ["#d92d20", "#16a34a", "#ca8a04", "#2563eb", "#555555", "#a855f7"];

export const KNOWN_COLORS = {
  أحمر: { fr: "Rouge", symbol: "R", hex: "#d92d20" },
  أخضر: { fr: "Vert", symbol: "V", hex: "#16a34a" },
  أصفر: { fr: "Jaune", symbol: "J", hex: "#ca8a04" },
  أزرق: { fr: "Bleu", symbol: "B", hex: "#2563eb" },
  أسود: { fr: "Noir", symbol: "N", hex: "#222222" },
  أبيض: { fr: "Blanc", symbol: "W", hex: "#999999" },
  برتقالي: { fr: "Orange", symbol: "O", hex: "#ea7a00" },
  وردي: { fr: "Rose", symbol: "Ro", hex: "#ec4899" },
};

export function defaultBag() {
  return [
    { ar: "أحمر", fr: "Rouge", symbol: "R", count: 5, hex: PALETTE[0] },
    { ar: "أخضر", fr: "Vert", symbol: "V", count: 2, hex: PALETTE[1] },
    { ar: "أصفر", fr: "Jaune", symbol: "J", count: 1, hex: PALETTE[2] },
  ];
}
