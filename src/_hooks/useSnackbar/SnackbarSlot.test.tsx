import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Snackbar } from './Snackbar';
import { SnackbarSlot } from './SnackbarSlot';
import { SnackbarSlotContext } from './SnackbarSlotContext';

vi.mock('@/_hooks/useLayer', () => ({ useLayerId: () => 'modal' }));
vi.mock('./Snackbar', () => ({ Snackbar: vi.fn(() => null) }));

describe('SnackbarSlot', () => {
	// What it draws inside a SnackbarProvider is covered by SnackbarProvider.test.tsx.
	it('draws nothing outside a SnackbarProvider', () => {
		render(<SnackbarSlot />);

		expect(Snackbar).not.toHaveBeenCalled();
		expect(screen.queryByTestId('snackbar-root')).toBeNull();
	});

	it('asks for its own layer’s bar', () => {
		const slotProps = vi.fn(() => ({}) as never);

		render(
			<SnackbarSlotContext.Provider value={slotProps}>
				<SnackbarSlot />
			</SnackbarSlotContext.Provider>,
		);

		expect(slotProps).toHaveBeenCalledWith('modal');
	});
});
