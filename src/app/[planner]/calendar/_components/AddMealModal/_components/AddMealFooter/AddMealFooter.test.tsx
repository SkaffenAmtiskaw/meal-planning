import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import {
	hasRequiredFields,
	useMealFormContext,
} from '#calendar/_components/_hooks/useMealForm';
import { BusyButton } from '@/_components';
import { useIsMobile } from '@/_hooks';

import { AddMealFooter } from './AddMealFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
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
	BusyButton: vi.fn(() => null),
}));

const props = { saving: false, onCancel: vi.fn() };

describe('AddMealFooter', () => {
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
		render(<AddMealFooter {...props} />);

		expect(hasRequiredFields).toHaveBeenCalledWith(
			vi.mocked(useMealFormContext).mock.results[0].value.values,
		);
		expect(vi.mocked(BusyButton)).toHaveBeenLastCalledWith(
			expect.objectContaining({ disabled }),
			undefined,
		);
	});

	it('cancels from Cancel on desktop', () => {
		render(<AddMealFooter {...props} />);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(props.onCancel).toHaveBeenCalledTimes(1);
	});

	it('shows only a full-width Add Meal on a phone', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);
		render(<AddMealFooter {...props} />);

		expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
		expect(vi.mocked(BusyButton)).toHaveBeenLastCalledWith(
			expect.objectContaining({ fullWidth: true }),
			undefined,
		);
	});
});
