import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useJumpPlace } from '@/_jumpKey';

import { Bar } from './Bar';
import type { SnackbarMessage } from './types';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_jumpKey', () => ({
	JumpKeyHint: () => 'F6',
	useJumpPlace: vi.fn(() => ({ current: null })),
}));

const withUndo: SnackbarMessage = {
	message: 'Deleted Dinner',
	action: { label: 'Undo', run: vi.fn(async () => {}) },
	onClose: vi.fn(),
};

const renderBar = (
	message: SnackbarMessage,
	{ busy = false, onPress = vi.fn(async () => {}) } = {},
) =>
	render(
		<Bar
			shown={{ ...message, id: 1, takeFocus: false }}
			announce
			busy={busy}
			onPress={onPress}
			onDismiss={vi.fn()}
		/>,
	);

describe('Bar', () => {
	it.each<[string, boolean, SnackbarMessage]>([
		['joins F6 and shows its hint and a × with Undo', true, withUndo],
		[
			'joins F6 and shows its hint with only a ×',
			true,
			{
				message: "Couldn't copy this meal. Try again.",
				tone: 'failure',
				onClose: vi.fn(),
			},
		],
		[
			'stays out of F6 and shows no hint or × with no button',
			false,
			{ message: 'Restored Dinner' },
		],
	])('%s', (_name, hasButton, message) => {
		const { container } = renderBar(message);

		expect(useJumpPlace).toHaveBeenLastCalledWith(hasButton);
		expect(container.textContent?.includes('F6')).toBe(hasButton);
		expect(screen.queryByRole('button', { name: 'Close' }) !== null).toBe(
			hasButton,
		);
	});

	it('shows its button working, and ignores a press, while it’s busy', () => {
		const onPress = vi.fn(async () => {});
		renderBar(withUndo, { busy: true, onPress });
		const undo = screen.getByRole('button', { name: 'Undo' });

		fireEvent.click(undo);

		expect(undo.getAttribute('aria-disabled')).toBe('true');
		expect(onPress).not.toHaveBeenCalled();
	});
});
