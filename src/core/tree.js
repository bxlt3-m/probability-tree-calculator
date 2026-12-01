import { binomial, compositions } from "./combinatorics.js";

// Hard cap so a big bag cannot freeze the page.
export const MAX_LEAVES = 150;

class TreeTooLargeError extends Error {}

const sum = (values) => values.reduce((a, b) => a + b, 0);

// Only draws without replacement and simultaneous draws use up balls.
function ballsNeeded(stages) {
  return stages.reduce((needed, stage) => {
    if (stage.type === "simultaneous") return needed + stage.size;
    return needed + (stage.withReplacement ? 0 : 1);
  }, 0);
}

export function buildTree(colors, stages, { maxLeaves = MAX_LEAVES } = {}) {
  const initialBag = colors.map((c) => c.count);
  const bagSize = sum(initialBag);
  const symbols = colors.map((c) => c.symbol || "?");

  if (!bagSize || !stages.length) return { error: { code: "empty" } };
  if (
    ballsNeeded(stages) > bagSize ||
    stages.some((s) => s.type === "simultaneous" && s.size > bagSize)
  ) {
    return { error: { code: "not_enough_balls" } };
  }

  const leaves = [];
  let nextId = 0;

  function grow(bag, level, state) {
    if (level === stages.length) {
      if (leaves.length >= maxLeaves) throw new TreeTooLargeError();
      const leaf = { index: leaves.length, ...state };
      leaves.push(leaf);
      return { children: [], leaf };
    }

    const stage = stages[level];
    const bagTotal = sum(bag);
    const children = [];

    const descend = (nextBag, label, pick, color) => {
      const [chanceN, chanceD] = pick.chance;
      const child = grow(nextBag, level + 1, {
        counts: state.counts.map((c, i) => c + pick.drawn[i]),
        labels: [...state.labels, label],
        stageCounts: [...state.stageCounts, pick.drawn],
        factors: [...state.factors, pick.chance],
        numerator: state.numerator * BigInt(chanceN),
        denominator: state.denominator * BigInt(chanceD),
      });
      children.push({
        ...child,
        id: nextId++,
        label,
        color,
        probability: pick.chance,
        draw: pick.draw,
      });
    };

    if (stage.type === "single") {
      bag.forEach((available, i) => {
        if (!available) return;
        const nextBag = bag.slice();
        if (!stage.withReplacement) nextBag[i]--;
        const drawn = bag.map((_, j) => (j === i ? 1 : 0));
        descend(
          nextBag,
          symbols[i],
          {
            drawn,
            chance: [available, bagTotal],
            draw: {
              kind: "single",
              symbol: symbols[i],
              bagTotal,
              available,
              withReplacement: stage.withReplacement,
            },
          },
          colors[i].hex,
        );
      });
    } else {
      for (const drawn of compositions(bag, stage.size)) {
        const ways = drawn.reduce((p, x, i) => p * binomial(bag[i], x), 1);
        const totalWays = binomial(bagTotal, stage.size);
        const label = drawn
          .map((x, i) => (x ? (x > 1 ? x : "") + symbols[i] : ""))
          .filter(Boolean)
          .join("·");
        descend(
          bag.map((available, i) => available - drawn[i]),
          label,
          {
            drawn,
            chance: [ways, totalWays],
            draw: {
              kind: "group",
              size: stage.size,
              bagTotal,
              picks: drawn
                .map((taken, i) => ({ symbol: symbols[i], available: bag[i], taken }))
                .filter((p) => p.taken),
              ways,
              totalWays,
            },
          },
          "var(--fg)",
        );
      }
    }
    return { children };
  }

  try {
    const root = grow(initialBag, 0, {
      counts: initialBag.map(() => 0),
      labels: [],
      stageCounts: [],
      factors: [],
      numerator: 1n,
      denominator: 1n,
    });
    return { root, leaves };
  } catch (error) {
    if (error instanceof TreeTooLargeError) {
      return { error: { code: "too_many_leaves", limit: maxLeaves } };
    }
    throw error;
  }
}
