import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useForm } from '@mantine/form';

import { makeDishValues, makeMealValues } from '#fixtures/dish';
import { FormFeedbackAlert } from '@/_components';

import { MealForm } from './MealForm';

import { useMealFormContext } from '../_hooks/useMealForm';

vi.mock('@mantine/form', async () => await import('#mocks/@mantine/form'));
vi.mock('@/_components', () => ({
	FormFeedbackAlert: vi.fn(() => null),
}));
vi.mock(
	'../_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock(
	'./_hooks/useDishLinking',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/MealForm/_hooks/useDishLinking'
		),
);
vi.mock('./_components/MealFormLayout/MealFormLayout', () => ({
	MealFormLayout: vi.fn(({ alert, meal, dishes, saved, footer }) => (
		<>
			{alert}
			{meal}
			{dishes}
			{saved}
			{footer}
			<button type="submit">Add Meal</button>
		</>
	)),
}));
vi.mock('./_components/MealFields/MealFields', () => ({
	MealFields: vi.fn(() => null),
}));
vi.mock('./_components/DishList/DishList', () => ({
	DishList: vi.fn(() => null),
}));
vi.mock('./_components/SavedRecipesColumn/SavedRecipesColumn', () => ({
	SavedRecipesColumn: vi.fn(() => null),
}));

const values = makeMealValues({
	date: '2026-11-27',
	mealName: 'Taco Night',
	dishes: [makeDishValues({ name: 'Tacos' })],
});

const renderForm = (
	props: Partial<
		Pick<Parameters<typeof MealForm>[0], 'onSubmit' | 'error'>
	> = {},
) => render(<MealForm onSubmit={vi.fn()} error={null} footer {...props} />);

const submit = () =>
	act(async () => {
		fireEvent.click(screen.getByRole('button', { name: 'Add Meal' }));
	});

describe('MealForm', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('hands the values on as a meal to save', async () => {
		vi.mocked(useMealFormContext).mockReturnValue(
			useForm({ initialValues: values }) as unknown as ReturnType<
				typeof useMealFormContext
			>,
		);
		const onSubmit = vi.fn();
		renderForm({ onSubmit });

		await submit();

		expect(onSubmit).toHaveBeenCalledWith({
			date: '2026-11-27',
			mealName: 'Taco Night',
			dishes: [{ name: 'Tacos' }],
		});
	});

	it("submits through the form, so a save waits on the form's checks", async () => {
		const form = useMealFormContext();
		const formSubmit = vi.fn(() => vi.fn());
		vi.mocked(useMealFormContext).mockReturnValue({
			...form,
			onSubmit: formSubmit,
		});
		const onSubmit = vi.fn();
		renderForm({ onSubmit });

		await submit();

		expect(formSubmit).toHaveBeenCalledTimes(1);
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it.each([
		{ error: 'Something went wrong', status: 'error' },
		{ error: null, status: 'idle' },
	])('shows the error alert only while it is given an error ($status)', ({
		error,
		status,
	}) => {
		renderForm({ error });

		expect(vi.mocked(FormFeedbackAlert)).toHaveBeenLastCalledWith(
			{ status, errorMessage: error ?? undefined },
			undefined,
		);
	});
});
