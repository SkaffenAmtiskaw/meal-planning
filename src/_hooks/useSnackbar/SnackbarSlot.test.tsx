import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SnackbarSlot } from './SnackbarSlot';
import { SnackbarSlotContext } from './SnackbarSlotContext';
import type { SnackbarPlacement, SnackbarProps } from './types';
import classes from './Snackbar.module.css';

vi.mock('@/_hooks/useLayer', () => ({ useLayerId: () => 'modal' }));
vi.mock('./Bar', () => ({ Bar: () => 'Deleted Dinner' }));

const noMessage: SnackbarProps = {
	barRef: undefined,
	shown: null,
	announce: false,
	busy: false,
	onPress: vi.fn(),
	onDismiss: vi.fn(),
};
const message: SnackbarProps = {
	...noMessage,
	shown: { id: 1, message: 'Deleted Dinner', takeFocus: false },
};

const renderSlot = (props: SnackbarProps, placement?: SnackbarPlacement) => {
	const slotProps = vi.fn(() => props);
	render(
		<SnackbarSlotContext.Provider value={slotProps}>
			<SnackbarSlot placement={placement} />
		</SnackbarSlotContext.Provider>,
	);
	return slotProps;
};

const bar = () => screen.getByTestId('snackbar-root');

describe('SnackbarSlot', () => {
	// What it draws inside a SnackbarProvider is covered by SnackbarProvider.test.tsx.
	it('draws nothing outside a SnackbarProvider', () => {
		render(<SnackbarSlot />);

		expect(screen.queryByTestId('snackbar-root')).toBeNull();
	});

	it('asks for its own layer’s bar', () => {
		const slotProps = renderSlot(noMessage);

		expect(slotProps).toHaveBeenCalledWith('modal');
	});

	it('pins the bar to the screen unless told otherwise', () => {
		renderSlot(message);

		expect(bar().classList.contains(classes.fixed)).toBe(true);
		expect(bar().classList.contains(classes.inFlow)).toBe(false);
	});

	it('draws an in-flow bar in the layout', () => {
		renderSlot(message, 'in-flow');

		expect(bar().classList.contains(classes.inFlow)).toBe(true);
		expect(bar().classList.contains(classes.fixed)).toBe(false);
	});

	// The live regions are always there, so the space around the bar can't come from the element alone.
	it('takes no space in the layout while there’s no bar', () => {
		renderSlot(noMessage, 'in-flow');

		expect(bar().classList.contains(classes.inFlow)).toBe(false);
	});
});
