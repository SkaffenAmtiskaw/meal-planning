import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { BusyButton, UnsavedChangesMarker } from '@/_components';

import { MealEditFooter } from './MealEditFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_components', () => ({
	ActionBar: vi.fn(({ right }: { right: ReactNode }) => right),
	BusyButton: vi.fn(() => null),
	UnsavedChangesMarker: vi.fn(() => null),
}));

const saveProps = () => vi.mocked(BusyButton).mock.lastCall?.[0];

describe('MealEditFooter', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('cancels from Cancel', () => {
		const onCancel = vi.fn();
		render(
			<MealEditFooter changed canSave saving={false} onCancel={onCancel} />,
		);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onCancel).toHaveBeenCalledTimes(1);
	});

	it('shows no marker until something changes', () => {
		render(
			<MealEditFooter
				changed={false}
				canSave={false}
				saving={false}
				onCancel={vi.fn()}
			/>,
		);

		expect(UnsavedChangesMarker).not.toHaveBeenCalled();
	});

	it('shows the marker but holds Save changes back while a change leaves a required field empty', () => {
		render(
			<MealEditFooter
				changed
				canSave={false}
				saving={false}
				onCancel={vi.fn()}
			/>,
		);

		expect(UnsavedChangesMarker).toHaveBeenCalled();
		expect(saveProps()?.disabled).toBe(true);
	});

	it('lets Save changes save once it can', () => {
		render(
			<MealEditFooter changed canSave saving={false} onCancel={vi.fn()} />,
		);

		expect(saveProps()?.disabled).toBe(false);
	});

	it('shows Save changes busy while it saves', () => {
		render(<MealEditFooter changed canSave saving onCancel={vi.fn()} />);

		expect(saveProps()?.busy).toBe(true);
	});
});
