import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBmi,
  classify,
  cmToFeetInches,
  feetInchesToMetres,
  formatBmi,
  formatRangeKg,
  formatRangeStones,
  healthyRangeKg,
  kgToStonesPounds,
  stonesPoundsToKg,
} from '../js/bmi.js';

test('metric example from the design: 185cm, 80kg', () => {
  const bmi = calculateBmi(80, 1.85);
  assert.equal(formatBmi(bmi), '23.4');
  assert.equal(classify(bmi), 'a healthy weight');
  assert.equal(formatRangeKg(healthyRangeKg(1.85)), '63.3kgs - 85.2kgs');
});

test('imperial example from the design: 5ft 11in, 11st 4lbs', () => {
  const heightM = feetInchesToMetres(5, 11);
  const bmi = calculateBmi(stonesPoundsToKg(11, 4), heightM);
  assert.equal(formatBmi(bmi), '22.0');
  assert.equal(formatRangeStones(healthyRangeKg(heightM)), '9st 6lbs - 12st 10lbs');
});

test('classification boundaries follow the brief', () => {
  assert.equal(classify(18.4), 'underweight');
  assert.equal(classify(18.5), 'a healthy weight');
  assert.equal(classify(24.9), 'a healthy weight');
  assert.equal(classify(25), 'overweight');
  assert.equal(classify(29.9), 'overweight');
  assert.equal(classify(30), 'obese');
});

test('classification uses the rounded BMI shown on screen', () => {
  // 24.96 shows as 25.0, so it must read "overweight", not "healthy"
  const bmi = calculateBmi(24.96, 1);
  assert.equal(formatBmi(bmi), '25.0');
  assert.equal(classify(bmi), 'overweight');
});

test('kg range keeps one decimal on whole numbers', () => {
  assert.equal(formatRangeKg([60, 80]), '60.0kgs - 80.0kgs');
});

test('cm → ft/in rounds inches and carries 12in to the next foot', () => {
  assert.deepEqual(cmToFeetInches(185), { feet: 6, inches: 1 });
  assert.deepEqual(cmToFeetInches(182.6), { feet: 6, inches: 0 }); // 71.9in → 72in
});

test('kg → st/lbs rounds pounds and carries 14lbs to the next stone', () => {
  assert.deepEqual(kgToStonesPounds(80), { stones: 12, pounds: 8 });
  assert.deepEqual(kgToStonesPounds(6.33), { stones: 1, pounds: 0 }); // 13.96lbs → 14lbs
});

test('converting there and back keeps the metric values', () => {
  const { feet, inches } = cmToFeetInches(185);
  assert.equal(Math.round(feetInchesToMetres(feet, inches) * 100), 185);
  const { stones, pounds } = kgToStonesPounds(80);
  assert.equal(Math.round(stonesPoundsToKg(stones, pounds)), 80);
});
