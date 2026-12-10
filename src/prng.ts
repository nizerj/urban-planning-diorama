/**
 * Deterministic 32-bit PRNG (Mulberry32) with serializable state for replay.
 */
export class DeterministicRng {
  private state: number;

  constructor(seed: number = 1337) {
    this.state = (Number(seed) >>> 0) || 1;
  }

  /**
   * Returns a float in [0, 1).
   */
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Returns an integer in [min, max] inclusive.
   */
  nextInt(min: number, max: number): number {
    if (max < min) {
      throw new RangeError(`Invalid range [${min}, ${max}]`);
    }
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /**
   * Returns a float in [min, max).
   */
  nextRange(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  getState(): number {
    return this.state >>> 0;
  }

  setState(state: number): void {
    this.state = (Number(state) >>> 0) || 1;
  }
}
