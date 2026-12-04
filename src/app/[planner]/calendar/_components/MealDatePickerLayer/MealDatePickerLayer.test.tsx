import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DateTime } from 'luxon';

import { makeKnownDay, makeUnknownDay } from '#fixtures/viewerDay';
import { DatePickerPopover } from '@/_components';
import { useToday } from '@/_hooks';

import { MealDatePickerLayer } from './MealDatePickerLayer';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);
vi.mock('@/_components', () => ({
	DatePickerPopover: vi.fn(() => null),
}));

const popoverProps = () => {
	const props = vi.mocked(DatePickerPopover).mock.lastCall?.[0];
	if (!props) throw new Error('DatePickerPopover was not rendered.');
	return props;
};

const renderLayer = () =>
	render(
		<MealDatePickerLayer
			label="Move to"
			mealDate="2026-11-29"
			onPick={vi.fn()}
			renderTrigger={() => <button type="button">Move to…</button>}
		/>,
	);

describe('MealDatePickerLayer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useToday).mockReturnValue(
			makeKnownDay(DateTime.fromISO('2026-11-28')),
		);
	});

	it("works out the shortcut cards from the meal's date", () => {
		renderLayer();

		expect(popoverProps().shortcuts).toEqual([
			{ label: 'Next day', date: '2026-11-30' },
			{ label: 'Week later', date: '2026-12-06' },
		]);
	});

	it("shows no cards until the viewer's day is known", () => {
		vi.mocked(useToday).mockReturnValue(
			makeUnknownDay(DateTime.fromISO('2026-11-28')),
		);

		renderLayer();

		expect(popoverProps().shortcuts).toEqual([]);
	});
});
