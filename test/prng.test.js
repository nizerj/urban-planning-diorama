import test from 'node:test';
import assert from 'node:assert/strict';
import { DeterministicRng } from '../dist/prng.js';

test('DeterministicRng produces identical sequences for the same seed', () => {
  const a = new DeterministicRng(4242);
  const b = new DeterministicRng(4242);
  const seqA = Array.from({ length: 20 }, () => a.next());
  const seqB = Array.from({ length: 20 }, () => b.next());
  assert.deepEqual(seqA, seqB);
});

test('DeterministicRng nextInt respects inclusive bounds and state restore', () => {
  const rng = new DeterministicRng(99);
  for (let i = 0; i < 50; i += 1) {
    const val = rng.nextInt(3, 7);
    assert.ok(val >= 3 && val <= 7);
  }
  const saved = rng.getState();
  const expected = [rng.next(), rng.next(), rng.next()];
  rng.setState(saved);
  const replayed = [rng.next(), rng.next(), rng.next()];
  assert.deepEqual(replayed, expected);
});
