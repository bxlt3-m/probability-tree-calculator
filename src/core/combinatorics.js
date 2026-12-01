export function binomial(n, k) {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return result;
}

export function compositions(bag, size, colour = 0) {
  if (colour === bag.length) return size ? [] : [[]];
  const result = [];
  for (let taken = 0; taken <= Math.min(bag[colour], size); taken++) {
    for (const rest of compositions(bag, size - taken, colour + 1)) {
      result.push([taken, ...rest]);
    }
  }
  return result;
}
