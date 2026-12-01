import { KNOWN_COLORS } from "../core/colors.js";
import { FILLER_WORDS, SINGLE_BALL, BALL_PLURAL } from "./lexicon.js";
import { colorOf, numberOf } from "./text.js";

const COUNT_CHOICES = [1, 2, 3, 4];

export function parseBag(tokens, answers) {
  const mentions = [];
  let declaredTotal = null;

  tokens.forEach((token, i) => {
    const maybeTotal = numberOf(token);
    if (
      declaredTotal == null &&
      maybeTotal != null &&
      BALL_PLURAL.test(tokens[i + 1] || "") &&
      !colorOf(tokens[i + 2])
    ) {
      declaredTotal = maybeTotal;
    }

    const key = colorOf(token);
    if (!key) return;
    mentions.push({ key, count: findCount(tokens, i, token) });
  });

  // Merge repeated mentions of the same colour.
  const merged = new Map();
  for (const { key, count } of mentions) {
    const existing = merged.get(key);
    if (!existing) merged.set(key, { key, count });
    else if (typeof count === "number" && typeof existing.count === "number")
      existing.count += count;
    else if (existing.count == null) existing.count = count;
  }

  const entries = [...merged.values()].slice(0, 6);
  if (!entries.length) return null;

  const known = entries.reduce((a, e) => a + (typeof e.count === "number" ? e.count : 0), 0);
  for (const entry of entries) {
    if (entry.count === "rest") {
      entry.count = declaredTotal != null && declaredTotal > known ? declaredTotal - known : null;
    }
    if (entry.count == null) {
      const answer = answers[`color:${entry.key}`];
      if (answer == null) {
        return {
          ask: {
            key: `color:${entry.key}`,
            question: {
              id: "ask_color_count",
              params: { ar: entry.key, fr: KNOWN_COLORS[entry.key].fr },
            },
            options: COUNT_CHOICES.map((n) => ({ id: String(n), value: n })),
          },
        };
      }
      entry.count = answer;
    }
  }

  const total = entries.reduce((a, e) => a + e.count, 0);
  if (declaredTotal != null && total !== declaredTotal) {
    return { fail: { id: "sum_mismatch", params: { total, declared: declaredTotal } } };
  }

  return {
    colors: entries.map(({ key, count }) => {
      const known = KNOWN_COLORS[key];
      return { ar: key, fr: known.fr, symbol: known.symbol, count, hex: known.hex };
    }),
  };
}

function findCount(tokens, index, token) {
  if (SINGLE_BALL.test(tokens[index - 1] || "")) return 1;

  for (let j = index - 1; j >= Math.max(0, index - 4); j--) {
    const previous = tokens[j];
    if (colorOf(previous)) break;
    const value = numberOf(previous);
    if (value != null) return value;
    if (!FILLER_WORDS.has(previous)) break;
  }

  const before = tokens.slice(Math.max(0, index - 3), index).join(" ");
  if (/الباقي|باقي|بقيه|reste|autres/.test(before)) return "rest";

  const next = numberOf(tokens[index + 1]);
  if (next != null) return next;
  if (/^(عددها|عددهم|nombre)$/.test(tokens[index + 1] || "")) {
    const after = numberOf(tokens[index + 2]);
    if (after != null) return after;
  }

  if (/او(ان|ين)$/.test(token)) return 2;
  return null;
}
