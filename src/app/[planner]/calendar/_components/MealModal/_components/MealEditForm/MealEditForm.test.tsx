import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import {
	hasMealChanges,
	hasRequiredFields,
	MealFormProvider,
	mealToFormValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import { useDeleteMeal } from '#calendar/_hooks/useDeleteMeal';
import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { makeMealValues } from '#fixtures/dish';
import { updateMeal } from '@/_actions/calendar';
import { ConfirmModal } from '@/_components';
import { useCloseLayer, useDiscardConfirm } from '@/_hooks';

import { MealEditForm } from './MealEditForm';

import { MealEditFooter } from './_components/MealEditFooter/MealEditFooter';
import { withNoteDraft } from './_utils/withNoteDraft';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock(
	'#calendar/_components/_hooks/useMealFormSubmit',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealFormSubmit'
		),
);
vi.mock(
	'#calendar/_hooks/useDeleteMeal',
	async () =>
		await import('#mocks/@app/[planner]/calendar/_hooks/useDeleteMeal'),
);
vi.mock(
	'@/_actions/calendar',
	async () => await import('#mocks/@/_actions/calendar'),
);
vi.mock('#calendar/_components/MealForm', () => ({
	MealForm: vi.fn(({ footer }: { footer: ReactNode }) => footer),
}));
vi.mock('#calendar/_components/MealDate/MealDate', () => ({
	MealDate: vi.fn(() => null),
}));
vi.mock('./_components/MealEditFooter/MealEditFooter', () => ({
	MealEditFooter: vi.fn(() => null),
}));
vi.mock('./_utils/withNoteDraft', () => ({
	withNoteDraft: vi.fn(() => makeMealValues()),
}));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@/_components', async () => ({
	...(await import('#mocks/@/_components/ModalShellHeader')),
	ConfirmModal: vi.fn(() => null),
}));

const meal = makeCalendarMeal({ date: '2026-11-24' });
const draft = { dishId: 'dish-1', text: 'less salt' };
const props = {
	meal,
	plannerId: 'planner-1',
	noteDraft: draft,
	onSuccess: vi.fn(),
	onCancel: vi.fn(),
	onDeleted: vi.fn(),
};

const submit = {
	onSubmit: vi.fn(),
	status: 'idle' as const,
	error: null,
	reset: vi.fn(),
};
const removal = {
	deleteMeal: vi.fn(async () => {}),
	deleting: false,
	error: null,
	reset: vi.fn(),
};

describe('MealEditForm', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFormSubmit).mockReturnValue(submit);
		vi.mocked(useDeleteMeal).mockReturnValue(removal);
	});

	it('starts a form from the meal as stored, with the note being typed, and gives it to the meal form', () => {
		const stored = makeMealValues({ date: '2026-11-24' });
		const start = makeMealValues({ date: '2026-11-24', mealName: 'Dinner' });
		vi.mocked(mealToFormValues).mockReturnValueOnce(stored);
		vi.mocked(withNoteDraft).mockReturnValueOnce(start);
		render(<MealEditForm {...props} />);

		expect(mealToFormValues).toHaveBeenCalledWith(meal);
		expect(withNoteDraft).toHaveBeenCalledWith(stored, draft);
		expect(useMealForm).toHaveBeenCalledWith(start);
		expect(vi.mocked(MealFormProvider).mock.lastCall?.[0].form).toBe(
			vi.mocked(useMealForm).mock.results[0].value,
		);
	});

	it("shows the form's date under the title", () => {
		const form = useMealForm(makeMealValues());
		vi.mocked(useMealForm).mockReturnValueOnce({
			...form,
			values: makeMealValues({ date: '2026-11-26' }),
		});
		render(<MealEditForm {...props} />);

		expect(MealDate).toHaveBeenLastCalledWith(
			{ date: '2026-11-26' },
			undefined,
		);
	});

	it('saves the input over this meal, in its planner, and reports success', () => {
		const input = { date: '2026-11-26', mealName: 'Dinner', dishes: [] };
		render(<MealEditForm {...props} />);
		const [save, onSuccess] = vi.mocked(useMealFormSubmit).mock.lastCall ?? [];

		save?.(input);

		expect(updateMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			mealId: meal.id,
			...input,
		});
		expect(onSuccess).toBe(props.onSuccess);
	});

	it('saves from the meal form, first clearing a failed delete', () => {
		const input = { date: '2026-11-26', mealName: 'Dinner', dishes: [] };
		render(<MealEditForm {...props} />);

		vi.mocked(MealForm).mock.lastCall?.[0].onSubmit(input);

		expect(removal.reset).toHaveBeenCalledOnce();
		expect(submit.onSubmit).toHaveBeenCalledWith(input);
		expect(removal.reset.mock.invocationCallOrder[0]).toBeLessThan(
			submit.onSubmit.mock.invocationCallOrder[0],
		);
	});

	it('deletes this meal in its planner from Delete meal, first clearing a failed save, and reports the delete to the modal', () => {
		render(<MealEditForm {...props} />);

		vi.mocked(MealEditFooter).mock.lastCall?.[0].onDelete();

		expect(useDeleteMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			onDeleted: props.onDeleted,
		});
		expect(submit.reset).toHaveBeenCalledOnce();
		expect(removal.deleteMeal).toHaveBeenCalledOnce();
		expect(submit.reset.mock.invocationCallOrder[0]).toBeLessThan(
			removal.deleteMeal.mock.invocationCallOrder[0],
		);
	});

	it.each([
		{ saving: true, deleting: false, running: 'save' },
		{ saving: false, deleting: true, running: 'delete' },
		{ saving: false, deleting: false, running: null },
	] as const)('tells the footer which action is running (save running: $saving, delete running: $deleting)', ({
		saving,
		deleting,
		running,
	}) => {
		vi.mocked(useMealFormSubmit).mockReturnValueOnce({
			...submit,
			status: saving ? 'loading' : 'idle',
		});
		vi.mocked(useDeleteMeal).mockReturnValueOnce({ ...removal, deleting });
		render(<MealEditForm {...props} />);

		expect(vi.mocked(MealEditFooter).mock.lastCall?.[0].running).toBe(running);
	});

	it.each([
		{ saveError: 'Save failed', deleteError: null, shown: 'Save failed' },
		{ saveError: null, deleteError: 'Delete failed', shown: 'Delete failed' },
		{ saveError: null, deleteError: null, shown: null },
	])("shows the failed action's error in the form's alert (save: $saveError, delete: $deleteError)", ({
		saveError,
		deleteError,
		shown,
	}) => {
		vi.mocked(useMealFormSubmit).mockReturnValueOnce({
			...submit,
			error: saveError,
		});
		vi.mocked(useDeleteMeal).mockReturnValueOnce({
			...removal,
			error: deleteError,
		});
		render(<MealEditForm {...props} />);

		expect(vi.mocked(MealForm).mock.lastCall?.[0].error).toBe(shown);
	});

	it.each([
		true,
		false,
	])('tracks changes against the meal as stored (changed: %s)', (changed) => {
		const form = useMealForm(makeMealValues());
		vi.mocked(useMealForm).mockReturnValueOnce(form);
		vi.mocked(hasMealChanges).mockReturnValueOnce(changed);
		render(<MealEditForm {...props} />);

		expect(hasMealChanges).toHaveBeenCalledWith(form.values, meal);
		expect(useDiscardConfirm).toHaveBeenCalledWith(changed, props.onCancel);
		expect(vi.mocked(MealEditFooter).mock.lastCall?.[0].changed).toBe(changed);
	});

	it.each([
		{ changed: true, required: true, canSave: true },
		{ changed: true, required: false, canSave: false },
		{ changed: false, required: true, canSave: false },
	])('lets Save changes save only with a change and the required fields filled (changed: $changed, required filled: $required)', ({
		changed,
		required,
		canSave,
	}) => {
		const form = useMealForm(makeMealValues());
		vi.mocked(useMealForm).mockReturnValueOnce(form);
		vi.mocked(hasMealChanges).mockReturnValueOnce(changed);
		vi.mocked(hasRequiredFields).mockReturnValueOnce(required);
		render(<MealEditForm {...props} />);

		expect(vi.mocked(MealEditFooter).mock.lastCall?.[0].canSave).toBe(canSave);
		if (changed) {
			expect(hasRequiredFields).toHaveBeenCalledWith(form.values);
		}
	});

	it('asks before leaving from Close, Cancel, Esc and a click outside', () => {
		const requestLeave = vi.fn();
		vi.mocked(useDiscardConfirm).mockReturnValueOnce({
			requestLeave,
			confirmProps: { opened: false, onConfirm: vi.fn(), onClose: vi.fn() },
		});
		render(<MealEditForm {...props} />);

		fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		expect(requestLeave).toHaveBeenCalledTimes(1);
		expect(vi.mocked(MealEditFooter).mock.lastCall?.[0].onCancel).toBe(
			requestLeave,
		);
		expect(useCloseLayer).toHaveBeenLastCalledWith(true, requestLeave);
	});

	it('asks about discarding the edits to this meal', () => {
		const confirmProps = {
			opened: true,
			onConfirm: vi.fn(),
			onClose: vi.fn(),
		};
		vi.mocked(useDiscardConfirm).mockReturnValueOnce({
			requestLeave: vi.fn(),
			confirmProps,
		});
		render(
			<MealEditForm
				{...props}
				meal={makeCalendarMeal({ name: 'Dinner - Meatless' })}
			/>,
		);

		expect(vi.mocked(ConfirmModal).mock.lastCall?.[0]).toEqual({
			...confirmProps,
			title: 'Discard your changes to this meal?',
			message: "Your edits to Dinner - Meatless haven't been saved.",
			cancelButtonText: 'Keep editing',
			confirmButtonText: 'Discard changes',
		});
	});
});
