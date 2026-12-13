import assert from 'node:assert/strict';
import test from 'node:test';
import { countdownParts } from '../src/lib/countdown.mjs';
import { weddingDate } from '../src/lib/wedding-date.mjs';

const config = { date: '2027-07-10', startTime: '14:00', timeZone: 'Europe/Kyiv' };
const event = weddingDate(config);

test('14:00 за Києвом відповідає 11:00 UTC у день весілля', () => {
  assert.equal(event.toUTC().toISO({ suppressMilliseconds: true }), '2027-07-10T11:00:00Z');
});

test('таймер рахує до 14:00, зберігає переходи і зупиняється на нулі', () => {
  const target = event.toMillis();
  assert.deepEqual(countdownParts(target, target - 86401000), { days: 1, hours: 0, minutes: 0, seconds: 1 });
  assert.deepEqual(countdownParts(target, target - 3600000), { days: 0, hours: 1, minutes: 0, seconds: 0 });
  assert.deepEqual(countdownParts(target, target - 1), { days: 0, hours: 0, minutes: 0, seconds: 1 });
  assert.deepEqual(countdownParts(target, target + 1000), { days: 0, hours: 0, minutes: 0, seconds: 0 });
});
