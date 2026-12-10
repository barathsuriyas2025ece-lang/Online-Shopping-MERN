const test = require('node:test');
const assert = require('node:assert/strict');
const { createSalesPeriod } = require('../utils/salesPeriod');

test('builds current day, month, and year buckets in the requested time zone', () => {
    const now = new Date('2026-12-09T12:00:00.000Z');

    const day = createSalesPeriod('day', 'Asia/Kolkata', now);
    assert.equal(day.start.toISOString(), '2026-12-08T18:30:00.000Z');
    assert.equal(day.end.toISOString(), '2026-12-09T18:30:00.000Z');
    assert.equal(day.buckets.length, 24);

    const month = createSalesPeriod('month', 'Asia/Kolkata', now);
    assert.equal(month.start.toISOString(), '2026-11-30T18:30:00.000Z');
    assert.equal(month.end.toISOString(), '2026-12-31T18:30:00.000Z');
    assert.equal(month.buckets.length, 31);

    const year = createSalesPeriod('year', 'Asia/Kolkata', now);
    assert.equal(year.start.toISOString(), '2025-12-31T18:30:00.000Z');
    assert.equal(year.end.toISOString(), '2026-12-31T18:30:00.000Z');
    assert.equal(year.buckets.length, 12);
});

test('uses the correct number of hourly buckets across daylight-saving changes', () => {
    const springForward = createSalesPeriod(
        'day',
        'America/New_York',
        new Date('2026-03-08T12:00:00.000Z')
    );
    const fallBack = createSalesPeriod(
        'day',
        'America/New_York',
        new Date('2026-11-01T12:00:00.000Z')
    );

    assert.equal(springForward.buckets.length, 23);
    assert.equal(fallBack.buckets.length, 25);
});

test('rejects unknown reporting periods and time zones', () => {
    assert.throws(() => createSalesPeriod('week', 'UTC'), RangeError);
    assert.throws(() => createSalesPeriod('day', 'not-a-time-zone'), RangeError);
});
