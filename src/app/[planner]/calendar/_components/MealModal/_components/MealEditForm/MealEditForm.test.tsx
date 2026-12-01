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
};

const submit = { onSubmit: vi.fn(), status: 'idle' as const, error: null };

describe('MealEditForm', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFormSubmit).mockReturnValue(submit);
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
		expect(vi.mocked(MealForm).mock.lastCall?.[0].submit).toBe(
			vi.mocked(useMealFormSubmit).mock.results[0].value,
		);
	});

	it('shows Save changes busy while the save runs', () => {
		vi.mocked(useMealFormSubmit).mockReturnValueOnce({
			...submit,
			status: 'loading',
		});
		render(<MealEditForm {...props} />);

		expect(vi.mocked(MealEditFooter).mock.lastCall?.[0].saving).toBe(true);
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
