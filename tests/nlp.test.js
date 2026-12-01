import { test } from "node:test";
import assert from "node:assert/strict";
import { parseProblem } from "../src/nlp/problem.js";
import { splitSentences, tokenize } from "../src/nlp/text.js";
import { defaultBag } from "../src/core/colors.js";

const current = { colors: defaultBag(), stages: [], eventNames: [] };
const parse = (text, answers = {}) => parseProblem(text, answers, current);

test("sentence splitting keeps decimals together", () => {
  assert.deepEqual(splitSentences("P = 0.5. On tire 2 boules"), ["P = 0.5", "On tire 2 boules"]);
});

test("tokenizer detaches the Arabic conjunction", () => {
  assert.deepEqual(tokenize("5 حمراء وخضراء"), ["5", "حمراء", "و", "خضراء"]);
});

test("guide example 1 (Arabic): bag, draws and three events", () => {
  const result = parse(
    "كيس فيه 5 حمراء و2 خضراء وكرية صفراء\nنسحب 3 كرات على التوالي بدون إرجاع\nA: كرتان حمراوان على الأقل\nB: من نفس اللون\nC: لا واحدة صفراء",
  );
  assert.deepEqual(
    result.colors.map((c) => [c.symbol, c.count]),
    [
      ["R", 5],
      ["V", 2],
      ["J", 1],
    ],
  );
  assert.equal(result.stages.length, 3);
  assert.ok(result.stages.every((s) => s.type === "single" && !s.withReplacement));
  assert.deepEqual(
    result.events.map((e) => [e.name, e.condition]),
    [
      ["A", "R>=2"],
      ["B", "same"],
      ["C", "J=0"],
    ],
  );
});

test("guide example 2 (French): with replacement", () => {
  const result = parse(
    "Un sac contient 4 boules rouges, 3 vertes et 1 jaune.\nOn tire 2 boules avec remise.\nA : au moins une boule rouge\nB : deux boules de même couleur",
  );
  assert.equal(result.stages.length, 2);
  assert.ok(result.stages.every((s) => s.withReplacement));
  assert.deepEqual(
    result.events.map((e) => e.condition),
    ["R>=1", "same"],
  );
});

test("guide example 3: simultaneous then sequential draws", () => {
  const result = parse(
    "كيس فيه 2 حمراء و3 خضراء و2 صفراء وكرية سوداء\nنسحب كريتين في آن واحد ثم كريتين بدون إرجاع\nA: على الأقل كرية حمراء\nB: على الأقل كريتين خضراء\nC: على الأكثر كرية صفراء\nD: مختلفة اللون",
  );
  assert.deepEqual(
    result.stages.map((s) => s.type),
    ["simultaneous", "single", "single"],
  );
  assert.equal(result.events.length, 4);
});

test("a missing count is asked for", () => {
  const result = parse("كيس فيه حمراء و2 خضراء. نسحب كرة واحدة");
  assert.equal(result.ask.key, "color:أحمر");
  const answered = parse("كيس فيه حمراء و2 خضراء. نسحب كرة واحدة", { "color:أحمر": 3 });
  assert.equal(answered.colors[0].count, 3);
});

test("ordinal positions refer to the right ball, not the stage", () => {
  const result = parse(
    "Un sac contient 5 rouges et 3 vertes. On tire 3 boules sans remise. A : la deuxième boule est verte",
  );
  assert.equal(result.events[0].condition, "seq:*,V,*");
});

test("an ordinal inside a simultaneous draw is reported, not ignored", () => {
  const result = parse(
    "Un sac contient 5 rouges et 3 vertes. On tire 2 boules en une fois puis 1 boule. A : la première boule est rouge",
  );
  assert.equal(result.events.length, 0);
  assert.equal(result.warnings[0].id, "ordinal_in_group");
});

test("number words above ten are understood in French", () => {
  const result = parse(
    "Un sac contient douze rouges et trois vertes. On tire 2 boules sans remise.",
  );
  assert.equal(result.colors[0].count, 12);
});
