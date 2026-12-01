/**
 * A seeded random hand: the same id always lands the same way, so a card keeps its angle, pin, and paper on every
 * visit and every build, while no two cards share them.
 */
export function scatter(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const next = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const pick = <T>(a: readonly T[]) => a[Math.floor(next() * a.length)];
  const between = (lo: number, hi: number, unit = "") => `${(lo + next() * (hi - lo)).toFixed(2)}${unit}`;
  return { next, pick, between };
}
