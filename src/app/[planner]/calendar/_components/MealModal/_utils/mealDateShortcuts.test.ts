import { describe, expect, it } from 'vitest';

import { DateTime } from 'luxon';

import { mealDateShortcuts } from './mealDateShortcuts';

const today = DateTime.fromISO('2026-11-28');

describe('mealDateShortcuts', () => {
	it('offers Tomorrow and Next week for a meal today', () => {
		expect(mealDateShortcuts('2026-11-28', today)).toEqual([
			{ label: 'Tomorrow', date: '2026-11-29' },
			{ label: 'Next week', date: '2026-12-05' },
		]);
	});

	it('offers Next day and Week later for a meal on a later day', () => {
		expect(mealDateShortcuts('2026-11-29', today)).toEqual([
			{ label: 'Next day', date: '2026-11-30' },
			{ label: 'Week later', date: '2026-12-06' },
		]);
	});

	it('leaves out a card that lands before today', () => {
		expect(mealDateShortcuts('2026-11-24', today)).toEqual([
			{ label: 'Week later', date: '2026-12-01' },
		]);
	});

	it('keeps a card that lands on today', () => {
		expect(mealDateShortcuts('2026-11-27', today)).toEqual([
			{ label: 'Next day', date: '2026-11-28' },
			{ label: 'Week later', date: '2026-12-04' },
		]);
	});

	it('offers no cards when both land before today', () => {
		expect(mealDateShortcuts('2026-09-24', today)).toEqual([]);
	});

	it("compares the viewer's day as an ISO date, whatever its time zone", () => {
		// Late on Nov 28 in Honolulu is already Nov 29 in UTC.
		const lateInHonolulu = DateTime.fromISO('2026-11-28T23:30', {
			zone: 'Pacific/Honolulu',
		});

		expect(mealDateShortcuts('2026-11-28', lateInHonolulu)[0]).toEqual({
			label: 'Tomorrow',
			date: '2026-11-29',
		});
	});
});
