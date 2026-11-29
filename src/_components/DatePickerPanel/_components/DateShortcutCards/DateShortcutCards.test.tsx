import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Text, type TextProps } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { DateShortcutCards } from './DateShortcutCards';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

const SHORTCUTS = [
	{ label: 'Next day', date: '2026-11-30' },
	{ label: 'Week later', date: '2026-12-06' },
];

describe('DateShortcutCards', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useIsMobile).mockReturnValue(false);
	});

	it('picks the date of the card clicked', () => {
		const onPick = vi.fn();
		render(<DateShortcutCards shortcuts={SHORTCUTS} onPick={onPick} />);

		fireEvent.click(
			screen.getByRole('button', { name: 'Week later, Sun, Dec 6' }),
		);

		expect(onPick).toHaveBeenCalledWith('2026-12-06');
	});

	it('marks only the first card to take focus when the picker opens', () => {
		render(<DateShortcutCards shortcuts={SHORTCUTS} onPick={vi.fn()} />);

		const [first, second] = screen.getAllByRole('button');
		expect(first.hasAttribute('data-autofocus')).toBe(true);
		expect(second.hasAttribute('data-autofocus')).toBe(false);
	});

	it.each([
		{ device: 'desktop', isMobile: false, labelSize: 'sm', dateSize: 'xs' },
		{ device: 'phone', isMobile: true, labelSize: 'md', dateSize: 'sm' },
	])('sizes the cards for a $device', ({ isMobile, labelSize, dateSize }) => {
		vi.mocked(useIsMobile).mockReturnValue(isMobile);

		render(
			<DateShortcutCards shortcuts={SHORTCUTS.slice(0, 1)} onPick={vi.fn()} />,
		);

		// Mantine's polymorphic Text types its mock's calls as never.
		const calls = vi.mocked(Text).mock.calls as unknown as [TextProps][];
		const sizes = calls.map(([props]) => props.fz);
		expect(sizes).toEqual([labelSize, dateSize]);
	});
});
