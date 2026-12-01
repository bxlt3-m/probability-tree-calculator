import { test } from "node:test";
import assert from "node:assert/strict";
import { reduce, add, format, gcd, sumRaw } from "../src/core/fraction.js";
import { binomial, compositions } from "../src/core/combinatorics.js";
import { buildTree } from "../src/core/tree.js";
import { evalCondition } from "../src/core/conditions.js";
import { eventProb, eventEquation } from "../src/core/probability.js";

const colors = [
  { ar: "أحمر", fr: "Rouge", symbol: "R", count: 5, hex: "#d92d20" },
  { ar: "أخضر", fr: "Vert", symbol: "V", count: 2, hex: "#16a34a" },
  { ar: "أصفر", fr: "Jaune", symbol: "J", count: 1, hex: "#ca8a04" },
];
const withoutReplacement = (n) =>
  Array.from({ length: n }, () => ({ type: "single", withReplacement: false }));

test("fractions reduce, add and format exactly", () => {
  assert.deepEqual(reduce([6n, -8n]), [-3n, 4n]);
  assert.deepEqual(reduce([0n, 0n]), [0n, 1n]);
  assert.deepEqual(add([1n, 3n], [1n, 6n]), [1n, 2n]);
  assert.equal(gcd(-12n, 18n), 6n);
  assert.equal(format([4n, 1n]), "4");
  assert.equal(format([0n, 7n]), "0");
  assert.equal(format([5n, 7n]), "5/7");
  assert.deepEqual(
    sumRaw([
      [1n, 6n],
      [1n, 3n],
    ]),
    [3n, 6n],
  );
});

test("binomial coefficients and compositions", () => {
  assert.equal(binomial(8, 3), 56);
  assert.equal(binomial(3, 5), 0);
  assert.deepEqual(compositions([2, 1], 2), [
    [1, 1],
    [2, 0],
  ]);
});

test("tree of 3 draws without replacement from 5R 2V 1J has 19 leaves summing to 1", () => {
  const tree = buildTree(colors, withoutReplacement(3));
  assert.equal(tree.leaves.length, 19);
  const all = new Set(tree.leaves.map((l) => l.index));
  assert.deepEqual(eventProb(tree.leaves, all), [1n, 1n]);
});

test("with replacement keeps the bag unchanged", () => {
  const tree = buildTree(colors, [
    { type: "single", withReplacement: true },
    { type: "single", withReplacement: true },
  ]);
  assert.equal(tree.leaves.length, 9);
  const all = new Set(tree.leaves.map((l) => l.index));
  assert.deepEqual(eventProb(tree.leaves, all), [1n, 1n]);
});

test("errors are reported as codes", () => {
  assert.equal(buildTree([], withoutReplacement(2)).error.code, "empty");
  assert.equal(buildTree(colors, withoutReplacement(9)).error.code, "not_enough_balls");
  const many = [
    { ar: "", fr: "", symbol: "A", count: 4, hex: "" },
    { ar: "", fr: "", symbol: "B", count: 4, hex: "" },
    { ar: "", fr: "", symbol: "C", count: 4, hex: "" },
    { ar: "", fr: "", symbol: "D", count: 4, hex: "" },
  ];
  const wide = Array.from({ length: 5 }, () => ({ type: "single", withReplacement: true }));
  assert.equal(buildTree(many, wide).error.code, "too_many_leaves");
});

function evaluate(text, tree, stages) {
  return evalCondition(text, { colors, stages, leaves: tree.leaves });
}

test("conditions: counts, sums, and/or, same/diff", () => {
  const stages = withoutReplacement(3);
  const tree = buildTree(colors, stages);
  const p = (text) => eventProb(tree.leaves, evaluate(text, tree, stages).leafIndexes);
  assert.deepEqual(p("R>=2"), [5n, 7n]);
  assert.deepEqual(p("R=1 et V=1"), p("V=1 and R=1"));
  assert.deepEqual(p("same"), [5n, 28n]);
  assert.deepEqual(p("V+J=0"), [5n, 28n]);
  assert.deepEqual(p("R=0 | R=3"), [add(p("R=0"), p("R=3"))[0], add(p("R=0"), p("R=3"))[1]]);
});

test("conditions: unknown colours and malformed text return error codes", () => {
  const stages = withoutReplacement(2);
  const tree = buildTree(colors, stages);
  assert.equal(evaluate("Z>=1", tree, stages).error.code, "unknown_color");
  assert.equal(evaluate("blah", tree, stages).error.code, "unclear_part");
  assert.equal(evaluate("", tree, stages).error.code, "empty_condition");
});

test("sequence patterns work per stage, including simultaneous stages", () => {
  const stages = [
    { type: "simultaneous", size: 2 },
    { type: "single", withReplacement: false },
  ];
  const tree = buildTree(colors, stages);
  // stage 2 (third ball) is red, regardless of what the first pair was
  const third = evaluate("seq:*,R", tree, stages);
  assert.deepEqual(eventProb(tree.leaves, third.leafIndexes), [5n, 8n]);
  // first pair contains a green ball
  const pair = evaluate("seq:V", tree, stages);
  assert.deepEqual(eventProb(tree.leaves, pair.leafIndexes), [13n, 28n]);
});

test("equation exposes the unreduced sum before the reduced result", () => {
  const stages = withoutReplacement(2);
  const tree = buildTree(colors, stages);
  const set = evaluate("same", tree, stages).leafIndexes;
  const { terms, unreducedSum, result } = eventEquation(tree.leaves, set);
  assert.equal(terms.length, set.size);
  assert.notDeepEqual(unreducedSum, result);
  assert.deepEqual(reduce(unreducedSum), result);
});
