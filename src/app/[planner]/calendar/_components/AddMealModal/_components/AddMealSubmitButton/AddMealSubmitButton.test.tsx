import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
	hasRequiredFields,
	useMealFormContext,
} from '#calendar/_components/_hooks/useMealForm';
import { BusyButton } from '@/_components';

import { AddMealSubmitButton } from './AddMealSubmitButton';

vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock('@/_components', () => ({ BusyButton: vi.fn(() => null) }));

const buttonProps = () => vi.mocked(BusyButton).mock.lastCall?.[0];

describe('AddMealSubmitButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it.each([
		{ filled: true, disabled: false },
		{ filled: false, disabled: true },
	])('holds Add Meal back until the required fields are filled ($filled)', ({
		filled,
		disabled,
	}) => {
		vi.mocked(hasRequiredFields).mockReturnValueOnce(filled);
		render(<AddMealSubmitButton saving={false} />);

		expect(hasRequiredFields).toHaveBeenCalledWith(
			vi.mocked(useMealFormContext).mock.results[0].value.values,
		);
		expect(buttonProps()).toMatchObject({ type: 'submit', disabled });
	});

	it('shows busy while it saves, in the width its footer gives it', () => {
		render(<AddMealSubmitButton saving fullWidth />);

		expect(buttonProps()).toMatchObject({ busy: true, fullWidth: true });
	});
});
