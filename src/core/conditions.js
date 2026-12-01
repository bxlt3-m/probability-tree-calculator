// Condition syntax:
//   R>=2          at least two red balls
//   R=1 et V=1    "et", "and", "و" or a comma join conditions
//   V+J=0         sum of several colours
//   a | b         "ou", "or", "أو" also work
//   same / diff / mixed
//   seq:R,*,!V    one entry per draw stage; "*" is any, "!" negates

const COMPARATORS = {
  ">=": (a, b) => a >= b,
  "≥": (a, b) => a >= b,
  "<=": (a, b) => a <= b,
  "≤": (a, b) => a <= b,
  "=": (a, b) => a === b,
  "==": (a, b) => a === b,
  "!=": (a, b) => a !== b,
  "≠": (a, b) => a !== b,
  ">": (a, b) => a > b,
  "<": (a, b) => a < b,
};

const OR_SPLIT = /\s+(?:أو|ou|or)\s+|\s*\|\s*/i;
const AND_SPLIT = /\s+(?:و|et|and)\s+|\s*[,،;&]\s*/i;
const COMPARISON = /^(.+?)\s*(>=|<=|!=|≥|≤|≠|==|=|>|<)\s*(\d+)$/;

const fail = (code, detail) => ({ error: { code, detail } });

const toAsciiDigits = (text) => text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));

const distinctColors = (leaf) => leaf.counts.filter((c) => c > 0).length;

export function evalCondition(text, { colors, stages, leaves }) {
  if (!leaves) return fail("no_tree");
  const source = toAsciiDigits(String(text || "")).trim();
  if (!source) return fail("empty_condition");

  const colorIndex = (symbol) => {
    const wanted = symbol.trim().toLowerCase();
    return colors.findIndex((c) => c.symbol.toLowerCase() === wanted);
  };

  if (/^seq:/i.test(source)) {
    return evaluateSequence(source.slice(4), { stages, leaves, colorIndex });
  }

  const alternatives = [];
  for (const alternative of source.split(OR_SPLIT)) {
    const tests = [];
    for (const clause of alternative.split(AND_SPLIT)) {
      const word = clause.trim().toLowerCase();
      if (!word) continue;
      if (word === "same") tests.push((leaf) => distinctColors(leaf) === 1);
      else if (word === "diff") tests.push((leaf) => leaf.counts.every((c) => c <= 1));
      else if (word === "mixed") tests.push((leaf) => distinctColors(leaf) >= 2);
      else {
        const parsed = parseComparison(clause.trim(), colorIndex);
        if (parsed.error) return parsed;
        tests.push(parsed.test);
      }
    }
    if (!tests.length) return fail("empty_part");
    alternatives.push(tests);
  }

  const matching = leaves.filter((leaf) =>
    alternatives.some((tests) => tests.every((test) => test(leaf))),
  );
  return { leafIndexes: new Set(matching.map((leaf) => leaf.index)) };
}

function parseComparison(clause, colorIndex) {
  const match = clause.match(COMPARISON);
  if (!match) return fail("unclear_part", clause);
  const [, left, operator, right] = match;

  const indexes = [];
  for (const part of left.split("+")) {
    if (/[<>=!≥≤≠]/.test(part)) return fail("bad_comparison", clause);
    const index = colorIndex(part);
    if (index < 0) return fail("unknown_color", part.trim());
    indexes.push(index);
  }

  const compare = COMPARATORS[operator];
  const target = Number(right);
  return {
    test: (leaf) =>
      compare(
        indexes.reduce((total, i) => total + leaf.counts[i], 0),
        target,
      ),
  };
}

function evaluateSequence(pattern, { stages, leaves, colorIndex }) {
  const parts = pattern.split(",").map((p) => p.trim().toLowerCase());
  if (parts.length > stages.length) return fail("seq_too_long");

  const steps = [];
  for (const part of parts) {
    const negated = part.startsWith("!");
    const symbol = part.replace(/^!/, "");
    if (!symbol || symbol === "*") {
      steps.push(null);
      continue;
    }
    const index = colorIndex(symbol);
    if (index < 0) return fail("seq_unknown_symbol", part);
    steps.push({ index, negated });
  }

  // A stage matches a colour when that colour was drawn at the stage
  // (for a simultaneous draw: when it is among the balls taken).
  const matching = leaves.filter((leaf) =>
    steps.every((step, stage) => {
      if (!step) return true;
      const present = leaf.stageCounts[stage][step.index] > 0;
      return step.negated ? !present : present;
    }),
  );
  return { leafIndexes: new Set(matching.map((leaf) => leaf.index)) };
}
