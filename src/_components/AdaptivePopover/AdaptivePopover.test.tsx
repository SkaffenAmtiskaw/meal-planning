import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useEscapeLayer, useIsMobile, useOutsideClickLayer } from '@/_hooks';

import { AdaptivePopover } from './AdaptivePopover';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('../BottomSheet', () => ({
	BottomSheet: vi.fn(
		({ opened, children }: { opened: boolean; children: React.ReactNode }) =>
			opened ? <div data-testid="bottom-sheet">{children}</div> : null,
	),
}));

function renderAdaptivePopover({ opened = true, onClose = vi.fn() } = {}) {
	return render(
		<AdaptivePopover
			opened={opened}
			onClose={onClose}
			sheetTitle="Jump to date"
			target={<button type="button">Open</button>}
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

	it.each([
		true,
		false,
	])('closes on Esc through the layer stack only while open on desktop (open: %s)', (opened) => {
		const onClose = vi.fn();
		renderAdaptivePopover({ opened, onClose });

		expect(useEscapeLayer).toHaveBeenLastCalledWith(opened, onClose);
	});

	it.each([
		true,
		false,
	])('holds off a modal’s close on a click outside only while open on desktop (open: %s)', (opened) => {
		renderAdaptivePopover({ opened });

		expect(useOutsideClickLayer).toHaveBeenLastCalledWith(opened);
	});

	it('leaves a click outside to the sheet on phones, whose own backdrop takes it', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);

		renderAdaptivePopover({ opened: true });

		expect(useOutsideClickLayer).toHaveBeenLastCalledWith(false);
	});

	it('leaves Esc to the sheet on phones, which takes it itself', () => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);

		renderAdaptivePopover({ opened: true });

		expect(useEscapeLayer).toHaveBeenLastCalledWith(
			false,
			expect.any(Function),
		);
	});

	it.each([
		{ opened: true, expanded: 'true' },
		{ opened: false, expanded: 'false' },
	])('tells screen readers on phones that its target opens a dialog, expanded $expanded', ({
		opened,
		expanded,
	}) => {
		vi.mocked(useIsMobile).mockReturnValueOnce(true);

		renderAdaptivePopover({ opened });

		const target = screen.getByRole('button', { name: 'Open' });
		expect(target.getAttribute('aria-haspopup')).toBe('dialog');
		expect(target.getAttribute('aria-expanded')).toBe(expanded);
	});
});
