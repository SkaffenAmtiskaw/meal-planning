import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useDuplicateMeal } from '#calendar/_components/_hooks/useDuplicateMeal/useDuplicateMeal';
import { useMealDatePickerProps } from '#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps';
import { DatePickerLayer } from '@/_components';

import { DuplicateMealLayer } from './DuplicateMealLayer';

vi.mock('@/_components', () => ({ DatePickerLayer: vi.fn(() => null) }));
vi.mock(
	'#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps'
		),
);
vi.mock(
	'#calendar/_components/_hooks/useDuplicateMeal/useDuplicateMeal',
	() => ({
		useDuplicateMeal: vi.fn(() => ({
			duplicateTo: vi.fn(),
			duplicating: false,
		})),
	}),
);

const meal = makeCalendarMeal({ id: 'borscht', date: '2026-09-24' });
const duplicateTo = vi.fn();
const focusReturn = { buttonRef: { current: null }, returnFocus: vi.fn() };
const onClose = vi.fn();
const anchor = <button type="button">More</button>;

const layerProps = () => {
	const props = vi.mocked(DatePickerLayer).mock.lastCall?.[0];
	if (!props) throw new Error('DatePickerLayer was not rendered.');
	return props;
};

const renderLayer = () =>
	render(
		<DuplicateMealLayer
			meal={meal}
			plannerId="planner-1"
			focusReturn={focusReturn}
			opened
			onClose={onClose}
			anchor={anchor}
		/>,
	);

describe('DuplicateMealLayer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useDuplicateMeal).mockReturnValue({
			duplicateTo,
			duplicating: false,
		});
	});

	it("opens the Duplicate to picker on the meal's day, against the caller's anchor", () => {
		renderLayer();

		expect(useMealDatePickerProps).toHaveBeenCalledWith(
			'Duplicate to',
			'2026-09-24',
		);
		expect(layerProps()).toMatchObject({
			title: 'Duplicate to',
			opened: true,
			onClose,
			anchor,
		});
	});

	it('leaves placing focus to its opener when it closes, since the menu item that opened it is gone', () => {
		renderLayer();

		expect(layerProps().restoreFocus).toBe(false);
	});

	it("copies the meal onto its own day when that's the day picked", () => {
		renderLayer();

		layerProps().onChange('2026-09-24');

		expect(duplicateTo).toHaveBeenCalledWith('2026-09-24');
	});

	it("gives the copy the caller's focus return", () => {
		renderLayer();

		expect(useDuplicateMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			focusReturn,
		});
	});
});
