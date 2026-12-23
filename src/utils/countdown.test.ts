import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEDDING_ISO_IST,
  WEDDING_VENUE_QUERY,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  formatCountdownDays,
  formatTwoDigits,
  getCountdownParts,
} from './countdown';

test('calculates exact remaining time before wedding in Asia/Kolkata', () => {
  // 2027-01-26T08:55:30+05:30 -> exactly 1 day, 1 hour, 0 minutes, 30 seconds before 09:56:00+05:30
  const now = Date.parse('2027-01-26T08:55:30+05:30');
  const result = getCountdownParts(now, WEDDING_ISO_IST);
  assert.equal(result.isComplete, false);
  assert.equal(result.days, 1);
  assert.equal(result.hours, 1);
  assert.equal(result.minutes, 0);
  assert.equal(result.seconds, 30);
});

test('accurately accounts for Asia/Kolkata UTC+05:30 offset', () => {
  // 2027-01-27T04:26:00Z equals 2027-01-27T09:56:00+05:30
  const exactUtc = Date.parse('2027-01-27T04:26:00Z');
  const twoMinutesBefore = exactUtc - 2 * 60 * 1000;
  const before = getCountdownParts(twoMinutesBefore, WEDDING_ISO_IST);
  assert.equal(before.isComplete, false);
  assert.equal(before.days, 0);
  assert.equal(before.hours, 0);
  assert.equal(before.minutes, 2);
  assert.equal(before.seconds, 0);

  const exact = getCountdownParts(exactUtc, WEDDING_ISO_IST);
  assert.equal(exact.isComplete, true);
  assert.equal(exact.totalMs, 0);
});

test('returns celebratory complete state once wedding date passes', () => {
  const after = Date.parse('2027-01-28T12:00:00+05:30');
  const result = getCountdownParts(after, WEDDING_ISO_IST);
  assert.equal(result.isComplete, true);
  assert.equal(result.days, 0);
  assert.equal(result.hours, 0);
  assert.equal(result.minutes, 0);
  assert.equal(result.seconds, 0);
});

test('formats digits cleanly without truncating 3-digit day counts', () => {
  assert.equal(formatTwoDigits(0), '00');
  assert.equal(formatTwoDigits(7), '07');
  assert.equal(formatTwoDigits(42), '42');
  assert.equal(formatCountdownDays(5), '05');
  assert.equal(formatCountdownDays(124), '124');
});

test('builds encoded Google Maps embed and directions URLs with no invented coordinates', () => {
  const embed = buildGoogleMapsEmbedUrl(WEDDING_VENUE_QUERY);
  const dirs = buildGoogleMapsDirectionsUrl(WEDDING_VENUE_QUERY);
  assert.ok(embed.includes('Eternia%20Banquet%20Hall'));
  assert.ok(embed.includes('output=embed'));
  assert.ok(dirs.startsWith('https://www.google.com/maps/dir/?api=1&destination='));
  assert.ok(dirs.includes('Trimurti%20Nagar'));
  assert.ok(dirs.includes('Nagpur'));
});
