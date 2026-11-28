import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ModalShellHeader } from './ModalShellHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('ModalShellHeader', () => {
	it('runs its own close when Close is clicked', () => {
		const onClose = vi.fn();
		render(<ModalShellHeader title="Add Meal" onClose={onClose} />);

		fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		expect(onClose).toHaveBeenCalledTimes(1);
	});
});
