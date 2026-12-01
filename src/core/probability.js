import { add, ZERO, sum, sumRaw, reduce, equals, format } from "./fraction.js";

export function selectLeaves(leaves, leafIndexes) {
  return leaves.filter((leaf) => leafIndexes.has(leaf.index));
}

const leafFraction = (leaf) => [leaf.numerator, leaf.denominator];

export function eventProb(leaves, leafIndexes) {
  return sum(selectLeaves(leaves, leafIndexes).map(leafFraction));
}

export function eventEquation(leaves, leafIndexes) {
  const selected = selectLeaves(leaves, leafIndexes);
  const terms = selected.map(leafFraction);
  return {
    terms,
    unreducedSum: sumRaw(terms),
    result: eventProb(leaves, leafIndexes),
  };
}

export const intersection = (a, b) => new Set([...a].filter((i) => b.has(i)));
export const union = (a, b) => new Set([...a, ...b]);
export const complement = (leaves, a) =>
  new Set(leaves.map((leaf) => leaf.index).filter((i) => !a.has(i)));

export function condProb(pIntersection, pCondition) {
  if (pCondition[0] === 0n) return null;
  return reduce([pIntersection[0] * pCondition[1], pIntersection[1] * pCondition[0]]);
}

export { add, ZERO, equals, format };
