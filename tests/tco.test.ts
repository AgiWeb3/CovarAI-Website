import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateTco, type TcoInputs } from '../src/utils/tco';

const input: TcoInputs = {
  years: 3, monthlyTokens: 100, privateSetup: 120000, privateMonthly: 1000,
  privateRate: 2, covarSetup: 12000, covarMonthly: 500, covarRate: 10,
};

test('TCO includes setup, recurring costs and usage over the selected horizon', () => {
  const result = calculateTco(input);
  assert.equal(result.privateFixed, 156000);
  assert.equal(result.privateUsage, 7200);
  assert.equal(result.privateTotal, 163200);
  assert.equal(result.covarTotal, 66000);
  assert.equal(result.savings, 97200);
  assert.ok(result.savingsPercent !== null);
  assert.ok(Math.abs(result.savingsPercent - 59.55882352941177) < 1e-10);
  assert.equal(result.breakEvenTokens, 437.5);
  assert.equal(result.covarCheaperAbove, false);
  assert.equal(calculateTco({ ...input, years: 5 }).privateTotal, 192000);
  assert.equal(calculateTco({ ...input, monthlyTokens: 0 }).covarTotal, 30000);
});

test('equal-cost volume is an actual intersection and either path may cost more', () => {
  const crossing = calculateTco(input).breakEvenTokens;
  assert.ok(crossing !== null);
  assert.equal(calculateTco({ ...input, monthlyTokens: crossing }).savings, 0);
  const above = calculateTco({ ...input, monthlyTokens: crossing + 1 });
  assert.ok(above.savings < 0 && above.savingsPercent !== null && above.savingsPercent < 0);
  const reversed: TcoInputs = {
    ...input, privateSetup: input.covarSetup, privateMonthly: input.covarMonthly, privateRate: input.covarRate,
    covarSetup: input.privateSetup, covarMonthly: input.privateMonthly, covarRate: input.privateRate,
  };
  assert.equal(calculateTco(reversed).breakEvenTokens, crossing);
  assert.equal(calculateTco(reversed).covarCheaperAbove, true);
  assert.ok(calculateTco({ ...reversed, monthlyTokens: crossing + 1 }).savings > 0);
});

test('zero baselines and parallel or non-intersecting cost curves do not invent percentages or thresholds', () => {
  const zero: TcoInputs = { years: 1, monthlyTokens: 0, privateSetup: 0, privateMonthly: 0, privateRate: 0, covarSetup: 0, covarMonthly: 0, covarRate: 0 };
  assert.equal(calculateTco(zero).savingsPercent, null);
  assert.equal(calculateTco(zero).breakEvenTokens, null);
  assert.equal(calculateTco(zero).equalAtAllVolumes, true);
  assert.equal(calculateTco({ ...input, covarSetup: input.privateSetup, covarMonthly: input.privateMonthly, covarRate: input.privateRate }).equalAtAllVolumes, true);
  assert.equal(calculateTco({ ...zero, covarSetup: 100 }).savings, -100);
  assert.equal(calculateTco({ ...input, covarRate: input.privateRate }).breakEvenTokens, null);
  assert.equal(calculateTco({ ...input, covarRate: input.privateRate }).equalAtAllVolumes, false);
  assert.equal(calculateTco({ ...input, covarRate: 1 }).breakEvenTokens, null);
  assert.equal(Object.is(calculateTco({ ...zero, privateRate: 1 }).breakEvenTokens, -0), false);
});

test('invalid or excessive TCO inputs fail explicitly rather than producing success-shaped results', () => {
  for (const value of [-1, NaN, Infinity, 1000001]) {
    assert.throws(() => calculateTco({ ...input, monthlyTokens: value }), /Invalid TCO input/);
  }
  assert.throws(() => calculateTco({ ...input, covarRate: -1 }), /Invalid TCO input/);
  assert.throws(() => calculateTco({ ...input, privateSetup: 1000000001 }), /Invalid TCO input/);
  assert.throws(() => calculateTco(Object.assign({}, input, { years: 2 })), /Unsupported TCO horizon/);
});

test('an out-of-range cost intersection is distinct from no intersection and never returns infinity', () => {
  const boundary: TcoInputs = { years: 1, monthlyTokens: 100, privateSetup: 12000000, privateMonthly: 0, privateRate: 0, covarSetup: 0, covarMonthly: 0, covarRate: 1 };
  assert.equal(calculateTco(boundary).breakEvenTokens, 1000000);
  assert.equal(calculateTco(boundary).breakEvenOutsideRange, false);
  for (const changed of [{ ...boundary, privateSetup: 12000001 }, { ...boundary, covarRate: Number.MIN_VALUE }]) {
    assert.equal(calculateTco(changed).breakEvenTokens, null);
    assert.equal(calculateTco(changed).breakEvenOutsideRange, true);
    assert.ok(Number.isFinite(calculateTco(changed).covarTotal));
  }
});
