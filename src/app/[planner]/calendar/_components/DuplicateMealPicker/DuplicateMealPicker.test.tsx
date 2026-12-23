import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useDuplicateMeal } from '#calendar/_components/_hooks/useDuplicateMeal/useDuplicateMeal';
import { useMealDatePickerProps } from '#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps';
import { DatePickerPopover } from '@/_components';

import { DuplicateMealPicker } from './DuplicateMealPicker';

vi.mock(
	'@/_components',
	async () => await import('#mocks/@/_components/DatePickerPopover'),
);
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
const renderTrigger = vi.fn(() => <button type="button">Duplicate…</button>);

const popoverProps = () => {
	const props = vi.mocked(DatePickerPopover).mock.lastCall?.[0];
	if (!props) throw new Error('DatePickerPopover was not rendered.');
	return props;
};

const renderPicker = () =>
	render(
		<DuplicateMealPicker
			meal={meal}
			plannerId="planner-1"
			focusReturn={focusReturn}
			renderTrigger={renderTrigger}
		/>,
	);

describe('DuplicateMealPicker', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useDuplicateMeal).mockReturnValue({
			duplicateTo,
			duplicating: false,
		});
	});

	it("opens the Duplicate to picker on the meal's day, where the caller puts it", () => {
		render(
			<DuplicateMealPicker
				meal={meal}
				plannerId="planner-1"
				focusReturn={focusReturn}
				renderTrigger={renderTrigger}
				position="top-start"
			/>,
		);

		expect(useMealDatePickerProps).toHaveBeenCalledWith(
			'Duplicate to',
			'2026-09-24',
		);
		expect(popoverProps()).toMatchObject({
			title: 'Duplicate to',
			position: 'top-start',
		});
	});

	it("copies the meal onto its own day when that's the day picked", () => {
		renderPicker();

		popoverProps().onChange('2026-09-24');

		expect(duplicateTo).toHaveBeenCalledWith('2026-09-24');
	});

	it("gives the copy the caller's focus return", () => {
		renderPicker();

		expect(useDuplicateMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			focusReturn,
		});
	});

	it.for([
		true,
		false,
	])("tells the caller's button whether the copy is saving (%s)", (duplicating) => {
		vi.mocked(useDuplicateMeal).mockReturnValue({ duplicateTo, duplicating });
		renderPicker();
		const onClick = vi.fn();

		popoverProps().renderTrigger({ opened: false, onClick });

		expect(renderTrigger).toHaveBeenCalledWith({
			opened: false,
			onClick,
			busy: duplicating,
		});
	});
});
