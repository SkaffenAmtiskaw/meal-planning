import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { makeMealValues } from '#builders/dish';
import { mealToFormValues } from '#calendar/_components/_hooks/useMealForm';
import { useCalendarMeal } from '#calendar/_hooks/useCalendarMeals';
import { ModalShell } from '@/_components';
import { useSnackbar } from '@/_hooks';

import { MealModal } from './MealModal';

import { useMealCloseFocus } from '../_hooks/useMealCloseFocus/useMealCloseFocus';
import { useMealFormModalProps } from '../_hooks/useMealFormModalProps';
import { MealEditForm } from '../MealEditForm/MealEditForm';
import { MealReadView } from './_components/MealReadView/MealReadView';
import { withNoteDraft } from './_utils/withNoteDraft';

vi.mock('@/_components', () => ({
	ModalShell: vi.fn(({ children }: { children: ReactNode }) => children),
}));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock('../_hooks/useMealFormModalProps', () => ({
	useMealFormModalProps: () => ({ size: 1180, fullScreen: false }),
}));
vi.mock('./_utils/withNoteDraft', () => ({
	withNoteDraft: vi.fn(),
}));
vi.mock('./_components/MealReadView/MealReadView', () => ({
	MealReadView: vi.fn(() => null),
}));
vi.mock('../MealEditForm/MealEditForm', () => ({
	MealEditForm: vi.fn(() => null),
}));
vi.mock(
	'#calendar/_hooks/useCalendarMeals',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useCalendarMeals'),
);
vi.mock('../_hooks/useMealCloseFocus/useMealCloseFocus', () => ({
	useMealCloseFocus: vi.fn(() => ({
		handleClose: vi.fn(),
		closeAfterSave: vi.fn(),
		onExitTransitionEnd: vi.fn(),
	})),
}));

const meal = makeCalendarMeal({ id: 'meal-1', date: '2026-11-29' });
const draft = { dishId: 'dish-1', text: 'less salt' };

const shellProps = () => vi.mocked(ModalShell).mock.lastCall?.[0];
const readViewProps = () => vi.mocked(MealReadView).mock.lastCall?.[0];
const editFormProps = () => vi.mocked(MealEditForm).mock.lastCall?.[0];

const renderModal = (mealId: string | null) =>
	render(
		<MealModal
			data={mealId === null ? null : { mealId }}
			close={vi.fn()}
			plannerId="planner-1"
		/>,
	);

const startEditing = () => {
	renderModal('meal-1');
	act(() => readViewProps()?.onEdit(draft));
};

describe('MealModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCalendarMeal).mockImplementation((mealId) =>
			mealId === meal.id ? meal : null,
		);
	});

	it('is closed and shows nothing while it has no data', () => {
		renderModal(null);

		expect(shellProps()?.opened).toBe(false);
		expect(MealReadView).not.toHaveBeenCalled();
	});

	it("opens on the meal it finds by id in the calendar's meals, in the read view", () => {
		renderModal('meal-1');

		expect(useCalendarMeal).toHaveBeenLastCalledWith('meal-1');
		expect(shellProps()?.opened).toBe(true);
		expect(shellProps()?.size).toBe(680);
		expect(MealReadView).toHaveBeenLastCalledWith(
			expect.objectContaining({
				meal,
				plannerId: 'planner-1',
				focusEdit: false,
			}),
			undefined,
		);
		expect(useMealCloseFocus).toHaveBeenLastCalledWith(
			meal,
			expect.any(Function),
			'card',
		);
	});

	it("stays closed when the id isn't in the calendar's meals", () => {
		renderModal('meal-missing');

		expect(shellProps()?.opened).toBe(false);
		expect(MealReadView).not.toHaveBeenCalled();
		expect(useMealCloseFocus).toHaveBeenLastCalledWith(
			null,
			expect.any(Function),
			'card',
		);
	});

	it("turns off Mantine's focus return, which aims at the card that opened it", () => {
		renderModal('meal-1');

		expect(shellProps()?.returnFocus).toBe(false);
	});

	it('editing shows the meal form in its box, starting from the meal as stored with the note being typed', () => {
		const stored = makeMealValues({ date: '2026-11-29' });
		const start = makeMealValues({ date: '2026-11-29', mealName: 'Dinner' });
		vi.mocked(mealToFormValues).mockReturnValue(stored);
		vi.mocked(withNoteDraft).mockReturnValue(start);

		startEditing();

		expect(shellProps()).toEqual(
			expect.objectContaining(useMealFormModalProps()),
		);
		expect(mealToFormValues).toHaveBeenCalledWith(meal);
		expect(withNoteDraft).toHaveBeenCalledWith(stored, draft);
		expect(editFormProps()).toEqual(
			expect.objectContaining({ meal, initialValues: start }),
		);
	});

	it('cancelling goes back to the read view at its size, with focus on Edit meal', () => {
		startEditing();
		vi.mocked(MealReadView).mockClear();

		act(() => editFormProps()?.onCancel());

		expect(shellProps()?.size).toBe(680);
		expect(readViewProps()?.focusEdit).toBe(true);
	});

	it('a save goes back to the read view at its size, with focus on Edit meal, and says the changes were saved', () => {
		const show = vi.fn();
		vi.mocked(useSnackbar).mockReturnValue({ show });
		startEditing();
		vi.mocked(MealReadView).mockClear();

		act(() =>
			editFormProps()?.onSuccess({
				date: '2026-11-29',
				mealName: 'Dinner - Meatless',
				dishes: [],
			}),
		);

		expect(shellProps()?.size).toBe(680);
		expect(readViewProps()?.focusEdit).toBe(true);
		expect(show).toHaveBeenCalledWith({ message: 'Changes saved.' });
	});

	it("a delete closes the modal through the frame's own close, with no discard question, keeping edit mode's size while it fades", () => {
		const handleClose = vi.fn();
		vi.mocked(useMealCloseFocus).mockReturnValue({
			handleClose,
			closeAfterSave: vi.fn(),
			onExitTransitionEnd: vi.fn(),
		});
		startEditing();

		act(() => editFormProps()?.onDeleted());

		expect(handleClose).toHaveBeenCalledOnce();
		expect(shellProps()).toEqual(
			expect.objectContaining(useMealFormModalProps()),
		);
	});

	it('once it has closed, the next open starts in the read view, with focus left alone', () => {
		const onExitTransitionEnd = vi.fn();
		vi.mocked(useMealCloseFocus).mockReturnValue({
			handleClose: vi.fn(),
			closeAfterSave: vi.fn(),
			onExitTransitionEnd,
		});
		startEditing();
		vi.mocked(MealReadView).mockClear();

		act(() => shellProps()?.onExitTransitionEnd?.());

		expect(readViewProps()?.focusEdit).toBe(false);
		expect(onExitTransitionEnd).toHaveBeenCalledTimes(1);
	});
});
