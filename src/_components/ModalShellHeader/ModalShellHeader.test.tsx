import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Modal } from '@mantine/core';

import { ModalShellHeader } from './ModalShellHeader';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

describe('ModalShellHeader', () => {
	it('runs its own close when Close is clicked', () => {
		const onClose = vi.fn();
		render(<ModalShellHeader title="Add Meal" onClose={onClose} />);

		fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('draws no × without a close to run', () => {
		render(<ModalShellHeader title="Delete meal?" />);

		expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
	});

	it.each([
		{ plainTitle: false, look: { fw: 700, fz: 'xl' } },
		{ plainTitle: true, look: { fw: undefined, fz: undefined } },
	])('keeps Mantine’s own title look only when plain ($plainTitle)', ({
		plainTitle,
		look,
	}) => {
		render(<ModalShellHeader title="New Planner" plainTitle={plainTitle} />);

		const titleProps = vi.mocked(Modal.Title).mock.lastCall?.[0];
		expect({ fw: titleProps?.fw, fz: titleProps?.fz }).toEqual(look);
	});
});
