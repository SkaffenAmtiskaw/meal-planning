import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { ModalShell } from '@/_components';

import { MealModal } from './MealModal';

import type { CalendarMeal } from '../Calendar';
import { useCalendarGridFocus } from '../../_hooks/useCalendarGridFocus';
import { useCalendarMeals } from '../../_hooks/useCalendarMeals';
import { MealReadView } from './_components/MealReadView/MealReadView';

vi.mock('@/_components', () => ({
	ModalShell: vi.fn(({ children }: { children: ReactNode }) => children),
}));
vi.mock(
	'../../_hooks/useCalendarGridFocus',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarGridFocus'),
);
vi.mock('./_components/MealReadView/MealReadView', () => ({
	MealReadView: vi.fn(() => null),
}));
vi.mock(
	'../../_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);

const meal = makeCalendarMeal({ id: 'meal-1', date: '2026-11-29' });

const focusMeal = vi.fn();

const shellProps = () => vi.mocked(ModalShell).mock.lastCall?.[0];

const readViewProps = () => {
	const props = vi.mocked(MealReadView).mock.lastCall?.[0];
	if (!props) throw new Error('MealReadView was not rendered.');
	return props;
};

const moved = (calendarMeal: CalendarMeal, date: string): CalendarMeal => ({
	...calendarMeal,
	date,
});

const modal = (mealId: string | null, close = vi.fn()) => (
	<MealModal
		data={mealId === null ? null : { mealId }}
		close={close}
		plannerId="planner-1"
	/>
);

const renderModal = (mealId: string | null, close = vi.fn()) =>
	render(modal(mealId, close));

// Esc or a click outside, which Mantine reports through the box's onClose.
const closeModal = () => act(() => shellProps()?.onClose());

const finishClosing = () => act(() => shellProps()?.onExitTransitionEnd?.());

describe('MealModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarMeals).mockReturnValue([meal]);
		vi.mocked(useCalendarGridFocus).mockReturnValue({ focusMeal });
	});

	it('is closed and shows nothing while it has no data', () => {
		renderModal(null);

		expect(shellProps()?.opened).toBe(false);
		expect(MealReadView).not.toHaveBeenCalled();
	});

	it("opens on the meal it finds by id in the calendar's meals", () => {
		renderModal('meal-1');

		expect(shellProps()?.opened).toBe(true);
		expect(MealReadView).toHaveBeenLastCalledWith(
			expect.objectContaining({ meal, plannerId: 'planner-1' }),
			undefined,
		);
	});

	it("stays closed when the id isn't in the calendar's meals", () => {
		renderModal('meal-missing');

		expect(shellProps()?.opened).toBe(false);
		expect(MealReadView).not.toHaveBeenCalled();
	});

	it("closes from the read view's Close", () => {
		const close = vi.fn();
		renderModal('meal-1', close);

		readViewProps().onClose();

		expect(close).toHaveBeenCalled();
	});

	it("turns off Mantine's focus return, which aims at the card that opened it", () => {
		renderModal('meal-1');

		expect(shellProps()?.returnFocus).toBe(false);
	});

	it('sends focus to the meal only once the box has finished closing', () => {
		renderModal('meal-1');

		closeModal();
		expect(focusMeal).not.toHaveBeenCalled();

		finishClosing();
		expect(focusMeal).toHaveBeenCalledWith({
			mealId: 'meal-1',
			date: '2026-11-29',
			fallbackDate: '2026-11-29',
		});
	});

	it('falls back on the day the meal was on when the modal opened', () => {
		const { rerender } = renderModal('meal-1');
		vi.mocked(useCalendarMeals).mockReturnValue([moved(meal, '2026-12-01')]);
		rerender(modal('meal-1'));

		closeModal();
		finishClosing();

		expect(focusMeal).toHaveBeenCalledWith({
			mealId: 'meal-1',
			date: '2026-12-01',
			fallbackDate: '2026-11-29',
		});
	});

	it('falls back on where the meal was when this open began, not an earlier one', () => {
		vi.mocked(useCalendarMeals).mockReturnValue([moved(meal, '2026-12-01')]);
		const { rerender } = renderModal('meal-1');
		closeModal();
		rerender(modal(null));
		finishClosing();
		rerender(modal('meal-1'));
		vi.mocked(useCalendarMeals).mockReturnValue([moved(meal, '2026-12-05')]);
		rerender(modal('meal-1'));

		closeModal();
		finishClosing();

		expect(focusMeal).toHaveBeenLastCalledWith({
			mealId: 'meal-1',
			date: '2026-12-05',
			fallbackDate: '2026-12-01',
		});
	});

	it('sends no focus when the box closes without a close, such as when the meal is removed', () => {
		const { rerender } = renderModal('meal-1');
		vi.mocked(useCalendarMeals).mockReturnValue([]);
		rerender(modal('meal-1'));

		finishClosing();

		expect(focusMeal).not.toHaveBeenCalled();
	});
});
