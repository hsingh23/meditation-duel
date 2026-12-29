import { test } from 'node:test';
import assert from 'node:assert/strict';
import { entriesFromYearlyLog, yearlyLogKey, yearsToLoad } from './yearlyLog.ts';

process.env.TZ = 'America/New_York';

test('a session is stored and read back on the day it was logged, west of UTC', () => {
  for (const date of ['2026-12-29', '2027-01-01', '2026-03-08', '2026-11-01', '2028-12-31']) {
    const { year, dayOfYear } = yearlyLogKey(date);
    assert.equal(entriesFromYearlyLog(year, { u: { [dayOfYear]: 1 } })[0].date, date);
  }
  assert.deepEqual(yearlyLogKey('2027-01-01'), { year: 2027, dayOfYear: 1 });
});

test('every whole-minute duration survives being stored as fractional hours', () => {
  for (let minutes = 0; minutes <= 24 * 60; minutes++) {
    const [entry] = entriesFromYearlyLog(2026, { u: { 1: Math.floor(minutes / 60) + (minutes % 60) / 60 } });
    assert.equal(entry.totalMinutes, minutes);
  }
});

test('day of year maps to the calendar date, including leap years', () => {
  const dateOf = (year, day) => entriesFromYearlyLog(year, { u: { [day]: 1 } })[0].date;
  assert.equal(dateOf(2026, 1), '2026-01-01');
  assert.equal(dateOf(2026, 60), '2026-03-01');
  assert.equal(dateOf(2028, 60), '2028-02-29');
  assert.equal(dateOf(2026, 365), '2026-12-31');
});

test('keeps both players apart', () => {
  const entries = entriesFromYearlyLog(2026, { a: { 5: 1 }, b: { 5: 0.5, 6: 2 } });
  assert.deepEqual(
    entries.map(e => [e.userId, e.date, e.totalMinutes]),
    [['a', '2026-01-05', 60], ['b', '2026-01-05', 30], ['b', '2026-01-06', 120]]
  );
});

test('early January also loads last year', () => {
  assert.deepEqual(yearsToLoad(new Date(2027, 0, 1)), [2026, 2027]);
  assert.deepEqual(yearsToLoad(new Date(2027, 0, 6)), [2026, 2027]);
  assert.deepEqual(yearsToLoad(new Date(2027, 0, 7)), [2027]);
  assert.deepEqual(yearsToLoad(new Date(2026, 11, 31)), [2026]);
});
