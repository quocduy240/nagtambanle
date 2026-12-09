import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCourseExpirationIso, calculateSavingsPercent } from './course.entity';

test('calculateCourseExpirationIso adds 365 days accurately', () => {
  const start = new Date('2026-01-01T00:00:00.000Z');
  const endIso = calculateCourseExpirationIso(start, 365);
  assert.equal(endIso, '2027-01-01T00:00:00.000Z');
});

test('calculateSavingsPercent computes rounded discount percentage', () => {
  assert.equal(calculateSavingsPercent(12900000, 18600000), 31);
  assert.equal(calculateSavingsPercent(2900000, null), 0);
  assert.equal(calculateSavingsPercent(5000000, 4000000), 0);
});
