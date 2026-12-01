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
		render(<MealEditFooter changed saving={false} onCancel={onCancel} />);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onCancel).toHaveBeenCalledTimes(1);
	});

	it('holds Save changes back, with no marker, until something changes', () => {
		render(
			<MealEditFooter changed={false} saving={false} onCancel={vi.fn()} />,
		);

		expect(saveProps()?.disabled).toBe(true);
		expect(UnsavedChangesMarker).not.toHaveBeenCalled();
	});

	it('lets Save changes save, and shows the marker, once something changes', () => {
		render(<MealEditFooter changed saving={false} onCancel={vi.fn()} />);

		expect(saveProps()?.disabled).toBe(false);
		expect(UnsavedChangesMarker).toHaveBeenCalled();
	});

	it('shows Save changes busy while it saves', () => {
		render(<MealEditFooter changed saving onCancel={vi.fn()} />);

		expect(saveProps()?.busy).toBe(true);
	});
});
