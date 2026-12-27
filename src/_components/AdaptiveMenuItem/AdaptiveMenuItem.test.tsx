import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuItem } from './AdaptiveMenuItem';

import { AdaptiveMenuContext } from '../AdaptiveMenu/AdaptiveMenuContext';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const onClick = vi.fn();
const closeToTrigger = vi.fn();
const closeForLayer = vi.fn();
const menu = { closeToTrigger, closeForLayer };

const item = (
	<AdaptiveMenuItem icon={null} onClick={onClick}>
		Delete meal
	</AdaptiveMenuItem>
);

describe('AdaptiveMenuItem', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe.each([
		['the desktop dropdown', false],
		['the phone sheet', true],
	])('in %s', (_where, isMobile) => {
		beforeEach(() => {
			vi.mocked(useIsMobile).mockReturnValue(isMobile);
		});

		it('closes the menu to its trigger, then runs its action', () => {
			render(
				<AdaptiveMenuContext.Provider value={menu}>
					{item}
				</AdaptiveMenuContext.Provider>,
			);

			fireEvent.click(screen.getByRole('button', { name: 'Delete meal' }));

			expect(closeToTrigger).toHaveBeenCalledOnce();
			expect(closeForLayer).not.toHaveBeenCalled();
			expect(onClick).toHaveBeenCalledOnce();
			expect(closeToTrigger).toHaveBeenCalledBefore(onClick);
		});

		it('closes the menu for the layer it opens, then opens it', () => {
			render(
				<AdaptiveMenuContext.Provider value={menu}>
					<AdaptiveMenuItem icon={null} opensLayer onClick={onClick}>
						Duplicate…
					</AdaptiveMenuItem>
				</AdaptiveMenuContext.Provider>,
			);

			fireEvent.click(screen.getByRole('button', { name: 'Duplicate…' }));

			expect(closeForLayer).toHaveBeenCalledOnce();
			expect(closeToTrigger).not.toHaveBeenCalled();
			expect(closeForLayer).toHaveBeenCalledBefore(onClick);
		});

		it('reads its second line as part of its name, after the label', () => {
			render(
				<AdaptiveMenuContext.Provider value={menu}>
					<AdaptiveMenuItem
						icon={null}
						description="Before Lunch"
						onClick={onClick}
					>
						Move up
					</AdaptiveMenuItem>
				</AdaptiveMenuContext.Provider>,
			);

			expect(
				screen.getByRole('button', { name: 'Move up Before Lunch' }),
			).toBeTruthy();
		});

		it('fails outside an AdaptiveMenu, which it needs to close', () => {
			vi.spyOn(console, 'error').mockImplementation(() => {});

			expect(() => render(item)).toThrow(
				'AdaptiveMenuItem must be used within an AdaptiveMenu',
			);
		});
	});
});
