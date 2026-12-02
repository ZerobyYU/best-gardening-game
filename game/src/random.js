// Sprout Hollow — a small seeded random source. Every chance in the game
// (weather, pests, the starter seeds) flows through one of these, so a game
// from a fixed seed always plays the same way and the screenshots are
// reproducible. Nothing here reads the clock or Math.random.
export function makeRng(seed) {
  let a = seed >>> 0;
  return {
    // mulberry32: a tiny, well-tested generator with a full 32-bit period.
    next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // A whole number from 0 up to (but not including) n.
    int(n) {
      return Math.floor(this.next() * n);
    },
    // True with the given probability.
    chance(p) {
      return this.next() < p;
    },
    // One element of a non-empty array, uniformly.
    pick(list) {
      return list[this.int(list.length)];
    },
  };
}
