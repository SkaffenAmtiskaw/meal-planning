import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ComponentProps, ReactNode } from 'react';

import { UnsavedChangesMarker } from '@/_components';

import { MealEditFooter } from './MealEditFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_components', () => ({
	ActionBar: vi.fn(({ left, right }: { left: ReactNode; right: ReactNode }) => (
		<>
			{left}
			{right}
		</>
	)),
	UnsavedChangesMarker: vi.fn(() => null),
}));
vi.mock('../DeleteMealButton/DeleteMealButton', () => ({
	DeleteMealButton: vi.fn(() => null),
}));
vi.mock('../SaveChangesButton/SaveChangesButton', () => ({
	SaveChangesButton: vi.fn(() => null),
}));

const props: ComponentProps<typeof MealEditFooter> = {
	changed: true,
	canSave: true,
	running: null,
	onCancel: vi.fn(),
	onDelete: vi.fn(),
};

describe('MealEditFooter', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('cancels from Cancel', () => {
		render(<MealEditFooter {...props} />);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(props.onCancel).toHaveBeenCalledTimes(1);
	});

	it.each([
		true,
		false,
	])('shows the marker only once something changes (changed: %s)', (changed) => {
		render(<MealEditFooter {...props} changed={changed} />);

		expect(vi.mocked(UnsavedChangesMarker).mock.calls.length > 0).toBe(changed);
	});
});
