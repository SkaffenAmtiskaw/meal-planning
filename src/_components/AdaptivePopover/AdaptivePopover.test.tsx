import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Popover } from '@mantine/core';

import { useIsMobile, useLayer } from '@/_hooks';

import { AdaptivePopover } from './AdaptivePopover';
import type { AdaptivePopoverNaming } from './types';

import { BottomSheet } from '../BottomSheet';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('../BottomSheet', () => ({
	BottomSheet: vi.fn(
		({
			opened,
			title,
			children,
		}: {
			opened: boolean;
			title: string;
			children: React.ReactNode;
		}) =>
			opened ? (
				<div data-testid="bottom-sheet" data-title={title}>
					{children}
				</div>
			) : null,
	),
}));

const UNTITLED: AdaptivePopoverNaming = {
	name: 'Date',
	sheetTitle: 'Jump to date',
};

function renderAdaptivePopover({
	opened = true,
	onClose = vi.fn(),
	naming = UNTITLED,
	restoreFocus,
}: {
	opened?: boolean;
	onClose?: () => void;
	naming?: AdaptivePopoverNaming;
	restoreFocus?: boolean;
} = {}) {
	return render(
		<AdaptivePopover
			opened={opened}
			onClose={onClose}
			restoreFocus={restoreFocus}
			anchor={<button type="button">Open</button>}
			{...naming}
		>
			Content
		</AdaptivePopover>,
	);
}

describe('AdaptivePopover', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('shows its content in a popover on desktop', () => {
		renderAdaptivePopover();

		expect(screen.getByTestId('popover-dropdown').textContent).toBe('Content');
		expect(screen.queryByTestId('bottom-sheet')).toBeNull();
	});

	it('shows its content in a bottom sheet on phones', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);

		renderAdaptivePopover();

		expect(screen.getByTestId('bottom-sheet').textContent).toBe('Content');
		expect(screen.queryByTestId('popover-dropdown')).toBeNull();
	});

	it('names the desktop dialog by the title it shows at its top', () => {
		renderAdaptivePopover({ naming: { title: 'Move to' } });

		const dialog = screen.getByRole('dialog', { name: 'Move to' });
		expect(dialog.firstElementChild?.firstElementChild?.textContent).toBe(
			'Move to',
		);
	});

	it("names an untitled desktop dialog by its caller's name, with no title", () => {
		renderAdaptivePopover();

		expect(screen.getByRole('dialog', { name: 'Date' }).textContent).toBe(
			'Content',
		);
	});

	it.each([
		{ naming: { title: 'Move to' }, sheetTitle: 'Move to' },
		{ naming: UNTITLED, sheetTitle: 'Jump to date' },
	])('titles the phone sheet $sheetTitle', ({ naming, sheetTitle }) => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);

		renderAdaptivePopover({ naming });

		expect(screen.getByTestId('bottom-sheet').dataset.title).toBe(sheetTitle);
	});

	it.each([
		{ restoreFocus: undefined, returnFocus: true },
		{ restoreFocus: false, returnFocus: false },
	])('returns focus on close on desktop unless told not to (restoreFocus: $restoreFocus)', ({
		restoreFocus,
		returnFocus,
	}) => {
		renderAdaptivePopover({ restoreFocus });

		expect(vi.mocked(Popover).mock.lastCall?.[0].returnFocus).toBe(returnFocus);
	});

	it.each([
		{ restoreFocus: undefined, sheetRestoreFocus: true },
		{ restoreFocus: false, sheetRestoreFocus: false },
	])('returns focus on close on phones unless told not to (restoreFocus: $restoreFocus)', ({
		restoreFocus,
		sheetRestoreFocus,
	}) => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);

		renderAdaptivePopover({ restoreFocus });

		expect(vi.mocked(BottomSheet).mock.lastCall?.[0].restoreFocus).toBe(
			sheetRestoreFocus,
		);
	});

	it.each([
		true,
		false,
	])('joins the list of open layers only while open on desktop (open: %s)', (opened) => {
		const onClose = vi.fn();
		renderAdaptivePopover({ opened, onClose });

		expect(useLayer).toHaveBeenLastCalledWith({ opened, onClose });
	});

	it('leaves the list to the sheet on phones, which joins it itself', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);
		const onClose = vi.fn();

		renderAdaptivePopover({ opened: true, onClose });

		expect(useLayer).toHaveBeenLastCalledWith({ opened: false, onClose });
	});

	// So a close override in its content runs on a click outside too.
	it('dismisses through its layer on desktop', () => {
		const close = vi.fn();
		vi.mocked(useLayer).mockReturnValueOnce({
			id: 'layer',
			props: { closeOnEscape: false, closeOnClickOutside: true, zIndex: 200 },
			close,
		});

		renderAdaptivePopover();

		expect(vi.mocked(Popover).mock.lastCall?.[0].onDismiss).toBe(close);
	});
});
