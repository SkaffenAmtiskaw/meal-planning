import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createRef, type ReactElement } from 'react';

import { DateTime } from 'luxon';

import { makeKnownDay, makeUnknownDay } from '#fixtures/viewerDay';
import { BusyButton, DatePickerPopover } from '@/_components';
import { useToday } from '@/_hooks';

import { MealDatePickerButton } from './MealDatePickerButton';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);
vi.mock('@/_components', () => ({
	BusyButton: vi.fn(() => null),
	DatePickerPopover: vi.fn(() => null),
}));

const popoverProps = () => {
	const props = vi.mocked(DatePickerPopover).mock.lastCall?.[0];
	if (!props) throw new Error('DatePickerPopover was not rendered.');
	return props;
};

// Renders the trigger the button hands the picker, open or closed.
const renderTrigger = (opened: boolean) => {
	render(
		popoverProps().renderTrigger({ opened, onClick: vi.fn() }) as ReactElement,
	);
	return vi.mocked(BusyButton).mock.lastCall?.[0];
};

const renderButton = () =>
	render(
		<MealDatePickerButton
			label="Move to"
			mealDate="2026-11-29"
			busy={false}
			onPick={vi.fn()}
		>
			Move to…
		</MealDatePickerButton>,
	);

describe('MealDatePickerButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useToday).mockReturnValue(
			makeKnownDay(DateTime.fromISO('2026-11-28')),
		);
	});

	it("works out the shortcut cards from the meal's date", () => {
		renderButton();

		expect(popoverProps().shortcuts).toEqual([
			{ label: 'Next day', date: '2026-11-30' },
			{ label: 'Week later', date: '2026-12-06' },
		]);
	});

	it("shows no cards until the viewer's day is known", () => {
		vi.mocked(useToday).mockReturnValue(
			makeUnknownDay(DateTime.fromISO('2026-11-28')),
		);

		renderButton();

		expect(popoverProps().shortcuts).toEqual([]);
	});

	it('puts its ref on the button, so focus can come back to it', () => {
		const ref = createRef<HTMLButtonElement>();
		render(
			<MealDatePickerButton
				ref={ref}
				label="Move to"
				mealDate="2026-11-29"
				busy={false}
				onPick={vi.fn()}
			>
				Move to…
			</MealDatePickerButton>,
		);

		expect(renderTrigger(false)?.ref).toBe(ref);
	});

	it('stays highlighted while the picker is open', () => {
		renderButton();

		expect(renderTrigger(true)?.variant).toBe('light');
		expect(renderTrigger(false)?.variant).toBe('subtle');
	});
});
