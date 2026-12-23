import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { useMealDatePickerProps } from '#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps';
import { DatePickerPopover } from '@/_components';

import { MoveMealPicker } from './MoveMealPicker';

import { useMoveMeal } from './_hooks/useMoveMeal/useMoveMeal';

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
vi.mock('./_hooks/useMoveMeal/useMoveMeal', () => ({
	useMoveMeal: vi.fn(() => ({ moveTo: vi.fn(), moving: false })),
}));

const meal = makeCalendarMeal({ id: 'dinner', date: '2026-09-24' });
const moveTo = vi.fn();
const focusReturn = { buttonRef: { current: null }, returnFocus: vi.fn() };
const renderTrigger = vi.fn(() => <button type="button">Move to…</button>);

const popoverProps = () => {
	const props = vi.mocked(DatePickerPopover).mock.lastCall?.[0];
	if (!props) throw new Error('DatePickerPopover was not rendered.');
	return props;
};

const renderPicker = () =>
	render(
		<MoveMealPicker
			meal={meal}
			plannerId="planner-1"
			focusReturn={focusReturn}
			renderTrigger={renderTrigger}
		/>,
	);

describe('MoveMealPicker', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMoveMeal).mockReturnValue({ moveTo, moving: false });
	});

	it("moves the meal it shows in the planner, with the caller's focus return", () => {
		renderPicker();

		expect(useMoveMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			focusReturn,
		});
	});

	it("opens the Move to picker on the meal's day, where the caller puts it, and moves the meal to the day picked", () => {
		render(
			<MoveMealPicker
				meal={meal}
				plannerId="planner-1"
				focusReturn={focusReturn}
				renderTrigger={renderTrigger}
				position="top-start"
			/>,
		);

		popoverProps().onChange('2026-09-25');

		expect(useMealDatePickerProps).toHaveBeenCalledWith(
			'Move to',
			'2026-09-24',
		);
		expect(popoverProps()).toMatchObject({
			title: 'Move to',
			position: 'top-start',
		});
		expect(moveTo).toHaveBeenCalledWith('2026-09-25');
	});

	it.for([
		true,
		false,
	])("tells the caller's button whether the move is saving (%s)", (moving) => {
		vi.mocked(useMoveMeal).mockReturnValue({ moveTo, moving });
		renderPicker();
		const onClick = vi.fn();

		popoverProps().renderTrigger({ opened: true, onClick });

		expect(renderTrigger).toHaveBeenCalledWith({
			opened: true,
			onClick,
			busy: moving,
		});
	});
});
