import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { MealEditFooter } from './MealEditFooter';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_components', () => ({
	ActionBar: vi.fn(({ right }: { right: ReactNode }) => right),
	BusyButton: vi.fn(() => null),
}));

describe('MealEditFooter', () => {
	it('cancels from Cancel', () => {
		const onCancel = vi.fn();
		render(<MealEditFooter saving={false} onCancel={onCancel} />);

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onCancel).toHaveBeenCalledTimes(1);
	});
});
