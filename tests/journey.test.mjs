import { test } from 'node:test';
import assert from 'node:assert/strict';
import { day, elapsed, localDay, milestones } from '../journey.ts';

test('no implicit start on first launch and no negative times after a clock change', () => {
  assert.deepEqual(elapsed(null, Date.now()), {
    days: 0, hours: '00', minutes: '00', seconds: '00', fraction: 0,
  });
  assert.equal(elapsed(1000, 0).fraction, 0);
});

test('completed days and sub-day time count exact elapsed seconds', () => {
  const start = Date.parse('2026-03-07T17:00:00-05:00');
  const before = elapsed(start, Date.parse('2026-03-08T17:59:59-04:00'));
  assert.deepEqual([before.days, before.hours, before.minutes, before.seconds], [0, '23', '59', '59']);
  assert.deepEqual(elapsed(start, start + day), {
    days: 1, hours: '00', minutes: '00', seconds: '00', fraction: 1,
  });
});

test('daily journal keys roll over at local midnight', () => {
  assert.equal(localDay(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
  assert.equal(localDay(new Date(2027, 0, 1)), '2027-01-01');
});

test('goals advance at the boundary and extend beyond the first year', () => {
  assert.equal(milestones(0).next, 1);
  assert.equal(milestones(6).next, 7);
  assert.equal(milestones(7).next, 14);
  assert.equal(milestones(730).next, 1095);
});
