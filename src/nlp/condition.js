import { NlpError } from "./errors.js";
import { colorOf, numberOf, ordinalOf } from "./text.js";

const NEGATION = /^(ليست|ليس|غير|non|pas)$/;

function stageOfBall(stages, position) {
  let drawn = 0;
  for (let stage = 0; stage < stages.length; stage++) {
    const size = stages[stage].type === "simultaneous" ? stages[stage].size : 1;
    if (position <= drawn + size) return { stage, size };
    drawn += size;
  }
  return null;
}

const totalBalls = (stages) =>
  stages.reduce((sum, s) => sum + (s.type === "simultaneous" ? s.size : 1), 0);

export function parseCondition(tokens, colors, stages, defaultOperator, ambiguous) {
  const symbolOf = (colorName) => {
    const color = colors.find((c) => c.ar === colorName);
    if (!color) throw new NlpError("color_missing", { color: colorName });
    return color.symbol;
  };

  const sentence = tokens.join(" ");
  const colorPositions = [];
  tokens.forEach((token, i) => {
    if (colorOf(token)) colorPositions.push(i);
  });

  const orderedCondition = orderedPattern(tokens, stages, symbolOf);
  if (orderedCondition) return orderedCondition;

  if (colorPositions.length > 1 && tokens.some((t) => /^(ثم|puis)$/.test(t))) {
    return "seq:" + colorPositions.map((i) => symbolOf(colorOf(tokens[i]))).join(",");
  }

  const totalDrawn = totalBalls(stages);
  const clauses = [];
  let previousOperator = null;

  colorPositions.forEach((index, order) => {
    const symbol = symbolOf(colorOf(tokens[index]));
    const lowerBound = order ? colorPositions[order - 1] + 1 : 0;
    const before = tokens.slice(Math.max(lowerBound, index - 5), index);
    const beforeText = before.join(" ");

    let count = null;
    let explicit = false;
    for (let q = before.length - 1; q >= Math.max(0, before.length - 2); q--) {
      const value = numberOf(before[q]);
      if (value != null) {
        count = value;
        explicit = true;
        break;
      }
    }
    if (count == null) {
      const value = numberOf(tokens[index + 1]);
      if (value != null) {
        count = value;
        explicit = true;
      }
    }
    if (count == null && /او(ان|ين)$/.test(tokens[index])) {
      count = 2;
      explicit = true;
    }
    if (count == null) count = 1;

    const following = [];
    for (let q = index + 1; q < Math.min(tokens.length, index + 4); q++) {
      if (colorOf(tokens[q]) || /^(و|او|et|ou|ثم|puis)$/.test(tokens[q])) break;
      following.push(tokens[q]);
    }
    const context = `${beforeText} ${following.join(" ")}`;

    let operator = quantifier(context);
    if (operator) previousOperator = operator;

    if (
      /لا واحده|لا احد|لا اي|بدون|ولا|aucune?|ليست|ليس|sans|(^| )(ni|pas de)( |$)/.test(beforeText)
    ) {
      count = 0;
      operator = "=";
    } else if (/كلها|جميعها|toutes?|tous/.test(sentence)) {
      count = totalDrawn;
      operator = "=";
    }

    if (
      !operator &&
      !explicit &&
      !previousOperator &&
      !defaultOperator &&
      totalDrawn > 1 &&
      ambiguous
    ) {
      ambiguous.push(symbol);
    }
    if (!operator) operator = explicit ? "=" : previousOperator || defaultOperator || ">=";
    clauses.push(`${symbol}${operator}${count}`);
  });

  if (/(ليس|ليست|غير|pas|non|لا)\s+(?:من\s+|de\s+)?(?:نفس اللون|meme couleur)/.test(sentence)) {
    clauses.push("mixed");
  } else if (/من نفس اللون|نفس اللون|meme couleur/.test(sentence)) {
    clauses.push("same");
  }
  if (/مختلف|differen/.test(sentence) && /لون|couleur/.test(sentence)) clauses.push("diff");

  if (!clauses.length) throw new NlpError("no_condition");
  return clauses.join(/(^| )(او|ou)( |$)/.test(sentence) ? " ou " : " et ");
}

function quantifier(text) {
  if (/اكثر من|plus de/.test(text)) return ">";
  if (/(^| )اقل من|moins de/.test(text)) return "<";
  if (/علي الاقل|au moins|at least/.test(text)) return ">=";
  if (/علي الاكثر|au plus/.test(text)) return "<=";
  if (/بالضبط|فقط|تماما|exactement|seulement/.test(text)) return "=";
  return null;
}

function orderedPattern(tokens, stages, symbolOf) {
  const pattern = stages.map(() => "*");
  let found = false;

  tokens.forEach((token, i) => {
    const position = ordinalOf(token);
    if (!position) return;
    const location = stageOfBall(stages, position);
    if (!location) return;

    let colorIndex = -1;
    for (let d = 1; d <= 4 && colorIndex < 0; d++) if (colorOf(tokens[i + d])) colorIndex = i + d;
    for (let d = 1; d <= 3 && colorIndex < 0; d++) if (colorOf(tokens[i - d])) colorIndex = i - d;
    if (colorIndex < 0) return;

    if (location.size > 1) throw new NlpError("ordinal_in_group", { position });

    const between = tokens.slice(Math.min(i, colorIndex), Math.max(i, colorIndex));
    const negated = between.some((t) => NEGATION.test(t));
    pattern[location.stage] = (negated ? "!" : "") + symbolOf(colorOf(tokens[colorIndex]));
    found = true;
  });

  return found ? "seq:" + pattern.join(",") : null;
}
