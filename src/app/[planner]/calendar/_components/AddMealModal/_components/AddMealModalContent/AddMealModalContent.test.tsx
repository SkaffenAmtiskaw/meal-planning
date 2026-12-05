import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { makeMealValues } from '#builders/dish';
import {
	MealFormProvider,
	newMealValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import { addMeal } from '@/_actions/calendar';
import { PhoneModalHeader } from '@/_components';
import { useIsMobile } from '@/_hooks';

import { AddMealModalContent } from './AddMealModalContent';

import { AddMealFooter } from '../AddMealFooter/AddMealFooter';
import { AddMealPhoneFooter } from '../AddMealPhoneFooter/AddMealPhoneFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock(
	'@/_actions/calendar',
	async () => await import('#mocks/@/_actions/calendar'),
);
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
vi.mock('#calendar/_components/MealForm', () => ({
	MealForm: vi.fn(({ footer }: { footer: ReactNode }) => footer),
}));
vi.mock('#calendar/_components/MealDate/MealDate', () => ({
	MealDate: vi.fn(() => null),
}));
vi.mock('../AddMealFooter/AddMealFooter', () => ({
	AddMealFooter: vi.fn(() => null),
}));
vi.mock('../AddMealPhoneFooter/AddMealPhoneFooter', () => ({
	AddMealPhoneFooter: vi.fn(() => null),
}));
vi.mock('@/_components', async () => ({
	...(await import('#mocks/@/_components/ModalShellHeader')),
	PhoneModalHeader: vi.fn(({ onCancel }: { onCancel: () => void }) => (
		<button type="button" onClick={onCancel}>
			Cancel
		</button>
	)),
}));

const saved = { date: '2026-11-27', mealName: 'Taco Night', dishes: [] };

const props = {
	initialDate: '2026-11-26',
	plannerId: 'planner-1',
	onSuccess: vi.fn(),
	onCancel: vi.fn(),
};

describe('AddMealModalContent', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('starts a form on the date Add Meal was opened with, and gives it to the meal form', () => {
		const start = makeMealValues({ date: '2026-11-26' });
		vi.mocked(newMealValues).mockReturnValueOnce(start);
		render(<AddMealModalContent {...props} />);

		expect(newMealValues).toHaveBeenCalledWith('2026-11-26');
		expect(useMealForm).toHaveBeenCalledWith(start);
		expect(vi.mocked(MealFormProvider).mock.lastCall?.[0].form).toBe(
			vi.mocked(useMealForm).mock.results[0].value,
		);
	});

	it("shows the form's date under the title on desktop", () => {
		const form = useMealForm(makeMealValues());
		vi.mocked(useMealForm).mockReturnValueOnce({
			...form,
			values: makeMealValues({ date: '2026-11-27' }),
		});
		render(<AddMealModalContent {...props} />);

		expect(MealDate).toHaveBeenLastCalledWith(
			{ date: '2026-11-27' },
			undefined,
		);
	});

	it("saves to the modal's planner, and reports a save to the frame", async () => {
		render(<AddMealModalContent {...props} />);
		const [save, onSuccess] = vi.mocked(useMealFormSubmit).mock.lastCall ?? [];

		await save?.(saved);

		expect(addMeal).toHaveBeenCalledWith({ plannerId: 'planner-1', ...saved });
		expect(onSuccess).toBe(props.onSuccess);
	});

	it.each([
		{ status: 'loading', saving: true },
		{ status: 'error', saving: false },
	] as const)('shows Add Meal as busy only while it saves ($status)', ({
		status,
		saving,
	}) => {
		vi.mocked(useMealFormSubmit).mockReturnValueOnce({
			onSubmit: vi.fn(),
			status,
			error: null,
			reset: vi.fn(),
		});
		render(<AddMealModalContent {...props} />);

		expect(vi.mocked(AddMealFooter).mock.lastCall?.[0].saving).toBe(saving);
	});

	it("gives the meal form its save, and the save's error for its alert", () => {
		const onSubmit = vi.fn();
		vi.mocked(useMealFormSubmit).mockReturnValueOnce({
			onSubmit,
			status: 'error',
			error: 'Something went wrong',
			reset: vi.fn(),
		});
		render(<AddMealModalContent {...props} />);

		expect(vi.mocked(MealForm).mock.lastCall?.[0]).toMatchObject({
			onSubmit,
			error: 'Something went wrong',
		});
	});

	it('cancels from Close in the desktop header', () => {
		render(<AddMealModalContent {...props} />);

		fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		expect(props.onCancel).toHaveBeenCalledTimes(1);
	});

	it('puts Cancel in the top bar on a phone, with no date line', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);
		render(<AddMealModalContent {...props} />);

		expect(MealDate).not.toHaveBeenCalled();
		expect(vi.mocked(PhoneModalHeader).mock.lastCall?.[0]).toEqual({
			title: 'Add Meal',
			onCancel: props.onCancel,
		});

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
		expect(props.onCancel).toHaveBeenCalledTimes(1);
	});

	it.each([
		{ isMobile: false, footer: AddMealFooter, other: AddMealPhoneFooter },
		{ isMobile: true, footer: AddMealPhoneFooter, other: AddMealFooter },
	])('draws the footer for its screen (phone: $isMobile)', ({
		isMobile,
		footer,
		other,
	}) => {
		vi.mocked(useIsMobile).mockReturnValueOnce(isMobile);
		render(<AddMealModalContent {...props} />);

		expect(footer).toHaveBeenCalled();
		expect(other).not.toHaveBeenCalled();
	});
});
