import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { AddMealFooter } from './AddMealFooter';

import { AddMealSubmitButton } from '../AddMealSubmitButton/AddMealSubmitButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock('@/_components', () => ({
	ActionBar: vi.fn(({ left, right }: { left: ReactNode; right: ReactNode }) => (
		<>
			{left}
			{right}
		</>
	)),
}));
vi.mock('../AddMealSubmitButton/AddMealSubmitButton', () => ({
	AddMealSubmitButton: vi.fn(() => null),
}));

const props = { saving: true, onCancel: vi.fn() };

describe('AddMealFooter', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('cancels from Cancel', () => {
		render(<AddMealFooter {...props} />);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(props.onCancel).toHaveBeenCalledTimes(1);
	});

	it('passes the save in progress to Add Meal', () => {
		render(<AddMealFooter {...props} />);

		expect(vi.mocked(AddMealSubmitButton).mock.lastCall?.[0]).toEqual({
			saving: true,
		});
	});
});
