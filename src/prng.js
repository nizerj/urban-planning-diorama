/**
 * Deterministic 32-bit PRNG (Mulberry32) with serializable state for replay.
 */
export class DeterministicRng {
  constructor(seed = 1337) {
    this.state = (Number(seed) >>> 0) || 1;
  }

  /**
   * Returns a float in [0, 1).
   */
  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Returns an integer in [min, max] inclusive.
   */
  nextInt(min, max) {
    if (max < min) {
      throw new RangeError(`Invalid range [${min}, ${max}]`);
    }
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /**
   * Returns a float in [min, max).
   */
  nextRange(min, max) {
    return min + this.next() * (max - min);
  }

  getState() {
    return this.state >>> 0;
  }

  setState(state) {
    this.state = (Number(state) >>> 0) || 1;
  }
}
