// Issue #2 - regression test for the 121-minute validation message (Issue #1).
import { describe, it, expect } from 'vitest';
import { checkSlot } from '../src/slotChecker.js';
import { SLOT_MESSAGES } from '../src/slotMessages.js';
import { DAY, NOW_ISO, ROOM, createBookings } from '../src/fixtures.js';

const ctx = (bookings = createBookings()) => ({ room: ROOM, bookings, day: DAY, nowIso: NOW_ISO });
const run = (start, duration, bookings) =>
  checkSlot({ startText: start, durationText: duration, blocked: false }, ctx(bookings));

describe('Issue #2 - 121-minute request gives clear feedback', () => {
  // The reason code for 121 minutes is already covered by T5 in slot.test.js; this file guards the user-facing text.
  it('the 121-minute message comes from the catalog and tells the user the allowed range', () => {
    const r = run('12:00', '121');
    expect(r.available).toBe(false);
    expect(r.message).toBe(SLOT_MESSAGES.DURATION_TOO_LONG);
    expect(r.message).toMatch(/1\s*(to|-|–)\s*120/);
  });

  it('exactly 120 minutes is still allowed and 0 minutes is still rejected (boundaries unchanged)', () => {
    expect(run('15:00', '120').reasonCode).toBe('OK');
    expect(run('12:00', '0').reasonCode).toBe('DURATION_TOO_SHORT');
  });

  it('overlap and adjacent intervals behave as before', () => {
    expect(run('10:30', '60').reasonCode).toBe('OVERLAP');
    expect(run('11:00', '60').reasonCode).toBe('OK');
  });

  it('a rejected 121-minute request leaves the bookings unchanged', () => {
    const bookings = createBookings();
    const before = JSON.stringify(bookings);
    run('12:00', '121', bookings);
    expect(JSON.stringify(bookings)).toBe(before);
  });
});
