import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { makeMealValues } from '#builders/dish';
import { mealToFormValues } from '#calendar/_components/_hooks/useMealForm';
import { useCalendarMeal } from '#calendar/_hooks/useCalendarMeals';
import { ModalShell } from '@/_components';
import { useSnackbar } from '@/_hooks';

import { EditMealModal } from './EditMealModal';

import { useMealCloseFocus } from '../_hooks/useMealCloseFocus/useMealCloseFocus';
import { useMealFormModalProps } from '../_hooks/useMealFormModalProps';
import { MealEditForm } from '../MealEditForm/MealEditForm';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@/_components', () => ({
	ModalShell: vi.fn(({ children }: { children: ReactNode }) => children),
}));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);
vi.mock('../_hooks/useMealFormModalProps', () => ({
	useMealFormModalProps: () => ({
		size: 1400,
		centered: true,
		fullScreen: false,
	}),
}));
vi.mock('../MealEditForm/MealEditForm', () => ({
	MealEditForm: vi.fn(() => null),
}));
vi.mock('../_hooks/useMealCloseFocus/useMealCloseFocus', () => ({
	useMealCloseFocus: vi.fn(),
}));

const meal = makeCalendarMeal({ id: 'meal-1', date: '2026-11-24' });
const close = vi.fn();
const handleClose = vi.fn();
const closeAfterSave = vi.fn();
const onExitTransitionEnd = vi.fn();

const shellProps = () => vi.mocked(ModalShell).mock.lastCall?.[0];
const formProps = () => vi.mocked(MealEditForm).mock.lastCall?.[0];

const renderModal = (mealId: string | null) =>
	render(
		<EditMealModal
			data={mealId === null ? null : { mealId }}
			close={close}
			plannerId="planner-1"
		/>,
	);

describe('EditMealModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarMeal).mockImplementation((mealId) =>
			mealId === meal.id ? meal : null,
		);
		vi.mocked(useMealCloseFocus).mockReturnValue({
			handleClose,
			closeAfterSave,
			onExitTransitionEnd,
		});
	});

	it('is closed and shows nothing while it has no data', () => {
		renderModal(null);

		expect(shellProps()?.opened).toBe(false);
		expect(MealEditForm).not.toHaveBeenCalled();
	});

	it("stays closed when the id isn't in the calendar's meals", () => {
		renderModal('meal-missing');

		expect(shellProps()?.opened).toBe(false);
		expect(MealEditForm).not.toHaveBeenCalled();
	});

	it("opens straight on the edit form for the meal it finds by id, starting from the meal as stored, in the meal form's box", () => {
		const stored = makeMealValues({ date: '2026-11-24' });
		vi.mocked(mealToFormValues).mockReturnValue(stored);

		renderModal('meal-1');

		expect(useCalendarMeal).toHaveBeenLastCalledWith('meal-1');
		expect(shellProps()).toMatchObject({
			opened: true,
			...useMealFormModalProps(),
		});
		expect(mealToFormValues).toHaveBeenCalledWith(meal);
		expect(formProps()).toMatchObject({
			meal,
			plannerId: 'planner-1',
			initialValues: stored,
		});
	});

	it("sends focus to the meal's Edit button once it has closed, rather than where Mantine would put it", () => {
		renderModal('meal-1');

		expect(useMealCloseFocus).toHaveBeenLastCalledWith(
			meal,
			close,
			'editButton',
		);
		expect(shellProps()).toMatchObject({
			returnFocus: false,
			onClose: handleClose,
			onExitTransitionEnd,
		});
	});

	it.each([
		'onCancel',
		'onDeleted',
	] as const)('closes through its own close from %s, with no bar of its own', (callback) => {
		const show = vi.fn();
		vi.mocked(useSnackbar).mockReturnValue({ show });
		renderModal('meal-1');

		act(() => formProps()?.[callback]());

		expect(handleClose).toHaveBeenCalledTimes(1);
		expect(show).not.toHaveBeenCalled();
	});

	it('a save closes it with focus sent to the day it saved, and says the changes were saved', () => {
		const show = vi.fn();
		vi.mocked(useSnackbar).mockReturnValue({ show });
		renderModal('meal-1');

		act(() =>
			formProps()?.onSuccess({
				date: '2027-06-03',
				mealName: 'Dinner - Meatless',
				dishes: [],
			}),
		);

		expect(closeAfterSave).toHaveBeenCalledExactlyOnceWith('2027-06-03');
		expect(handleClose).not.toHaveBeenCalled();
		expect(show).toHaveBeenCalledWith({ message: 'Changes saved.' });
	});
});
