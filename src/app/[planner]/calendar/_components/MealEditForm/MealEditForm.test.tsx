import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeCalendarMeal } from '#builders/calendarMeal';
import { makeMealValues } from '#builders/dish';
import {
	hasMealChanges,
	hasRequiredFields,
	MealFormProvider,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import { ConfirmModal, PhoneModalHeader } from '@/_components';
import { useCloseOverride, useDiscardConfirm, useIsMobile } from '@/_hooks';

import { MealEditForm } from './MealEditForm';

import { DeleteMealButton } from './_components/DeleteMealButton/DeleteMealButton';
import { MealEditFooter } from './_components/MealEditFooter/MealEditFooter';
import { MealEditPhoneFooter } from './_components/MealEditPhoneFooter/MealEditPhoneFooter';
import { useMealEditActions } from './_hooks/useMealEditActions/useMealEditActions';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock('./_hooks/useMealEditActions/useMealEditActions', () => ({
	useMealEditActions: vi.fn(),
}));
vi.mock('#calendar/_components/MealForm', () => ({
	MealForm: vi.fn(({ footer }: { footer: ReactNode }) => footer),
}));
vi.mock('#calendar/_components/MealDate/MealDate', () => ({
	MealDate: vi.fn(() => null),
}));
vi.mock('./_components/MealEditFooter/MealEditFooter', () => ({
	MealEditFooter: vi.fn(() => null),
}));
vi.mock('./_components/MealEditPhoneFooter/MealEditPhoneFooter', () => ({
	MealEditPhoneFooter: vi.fn(() => null),
}));
vi.mock('./_components/DeleteMealButton/DeleteMealButton', () => ({
	DeleteMealButton: vi.fn(() => null),
}));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@/_components', async () => ({
	...(await import('#mocks/@/_components/ModalShellHeader')),
	ConfirmModal: vi.fn(() => null),
	PhoneModalHeader: vi.fn(({ onCancel }: { onCancel: () => void }) => (
		<button type="button" onClick={onCancel}>
			Cancel
		</button>
	)),
}));

const meal = makeCalendarMeal({ date: '2026-11-24' });
const props = {
	meal,
	plannerId: 'planner-1',
	initialValues: makeMealValues({ date: '2026-11-24', mealName: 'Dinner' }),
	onSuccess: vi.fn(),
	onCancel: vi.fn(),
	onDeleted: vi.fn(),
};

const actions = {
	save: vi.fn(),
	remove: vi.fn(),
	error: 'Delete failed',
	running: 'delete' as const,
};

describe('MealEditForm', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealEditActions).mockReturnValue(actions);
	});

	it('starts a form from the values it was given, and gives it to the meal form', () => {
		render(<MealEditForm {...props} />);

		expect(useMealForm).toHaveBeenCalledWith(props.initialValues);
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

	it('saves and deletes this meal, in its planner, with the form showing the error and the footer showing which is running', () => {
		render(<MealEditForm {...props} />);

		expect(useMealEditActions).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			onSaved: props.onSuccess,
			onDeleted: props.onDeleted,
		});
		const form = vi.mocked(MealForm).mock.lastCall?.[0];
		expect(form?.onSubmit).toBe(actions.save);
		expect(form?.error).toBe('Delete failed');
		const footer = vi.mocked(MealEditFooter).mock.lastCall?.[0];
		expect(footer?.onDelete).toBe(actions.remove);
		expect(footer?.running).toBe('delete');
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
		expect(useCloseOverride).toHaveBeenLastCalledWith(true, requestLeave);
	});

	it('on a phone, puts Cancel in the top bar, Delete meal at the end of the scroll and only the save in the footer, with no field taking focus', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);
		const requestLeave = vi.fn();
		vi.mocked(useDiscardConfirm).mockReturnValueOnce({
			requestLeave,
			confirmProps: { opened: false, onConfirm: vi.fn(), onClose: vi.fn() },
		});
		vi.mocked(hasMealChanges).mockReturnValueOnce(true);
		vi.mocked(hasRequiredFields).mockReturnValueOnce(true);

		render(<MealEditForm {...props} />);
		const form = vi.mocked(MealForm).mock.lastCall?.[0];
		render(<div>{form?.end}</div>);

		expect(PhoneModalHeader).toHaveBeenLastCalledWith(
			expect.objectContaining({ title: 'Edit Meal' }),
			undefined,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
		expect(requestLeave).toHaveBeenCalledTimes(1);
		expect(form?.autoFocusDate).toBeFalsy();
		expect(vi.mocked(DeleteMealButton).mock.lastCall?.[0]).toMatchObject({
			running: 'delete',
			onDelete: actions.remove,
		});
		expect(vi.mocked(MealEditPhoneFooter).mock.lastCall?.[0]).toEqual({
			changed: true,
			canSave: true,
			running: 'delete',
		});
		expect(MealEditFooter).not.toHaveBeenCalled();
	});

	it('on desktop, keeps Delete meal in the footer, with nothing at the end of the scroll, and focus on the first field', () => {
		render(<MealEditForm {...props} />);

		const form = vi.mocked(MealForm).mock.lastCall?.[0];
		expect(form?.end).toBeUndefined();
		expect(form?.autoFocusDate).toBe(true);
		expect(PhoneModalHeader).not.toHaveBeenCalled();
		expect(MealEditPhoneFooter).not.toHaveBeenCalled();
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
