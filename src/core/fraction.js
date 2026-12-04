export const ZERO =([0n, 1n]);

export function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
}

// A zero denominator gives 0/1 instead of throwing.
export function reduce([numerator, denominator]) {
  let n = BigInt(numerator);
  let d = BigInt(denominator);
  if (d === 0n) return ZERO;
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const divisor = gcd(n, d) || 1n;
  return [n / divisor, d / divisor];
}

export function add(a, b) {
  return reduce([
    BigInt(a[0]) * BigInt(b[1]) + BigInt(b[0]) * BigInt(a[1]),
    BigInt(a[1]) * BigInt(b[1]),
  ]);
}

export function sum(fractions) {
  return fractions.reduce((total, f) => add(total, f), ZERO);
}

export function equals(a, b) {
  return BigInt(a[0]) * BigInt(b[1]) === BigInt(b[0]) * BigInt(a[1]);
}

function lcm(a, b) {
  return (a / gcd(a, b)) * b;
}

// Sum over the common denominator, not reduced: 1/6 + 1/3 -> 3/6.
// This is the line a student writes before simplifying.
export function sumRaw(fractions) {
  const terms = fractions.map(([n, d]) => [BigInt(n), BigInt(d)]);
  const commonDenominator = terms.reduce((acc, [, d]) => lcm(acc, d), 1n);
  const numerator = terms.reduce((acc, [n, d]) => acc + n * (commonDenominator / d), 0n);
  return [numerator, commonDenominator];
}

export function format([numerator, denominator]) {
  if (numerator === 0n || numerator === 0) return "0";
  if (denominator === 1n || denominator === 1) return String(numerator);
  return `${numerator}/${denominator}`;
}
