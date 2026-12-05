import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuItem } from './AdaptiveMenuItem';

import { AdaptiveMenuContext } from '../AdaptiveMenu/AdaptiveMenuContext';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const onClick = vi.fn();
const closeForItem = vi.fn();

const item = (
	<AdaptiveMenuItem icon={null} onClick={onClick}>
		Duplicate…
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

		it('closes the menu for itself, then runs its action', () => {
			render(
				<AdaptiveMenuContext.Provider value={{ closeForItem }}>
					{item}
				</AdaptiveMenuContext.Provider>,
			);

			fireEvent.click(screen.getByRole('button', { name: 'Duplicate…' }));

			expect(closeForItem).toHaveBeenCalled();
			expect(onClick).toHaveBeenCalled();
			expect(closeForItem.mock.invocationCallOrder[0]).toBeLessThan(
				onClick.mock.invocationCallOrder[0],
			);
		});

		it('reads its second line as part of its name, after the label', () => {
			render(
				<AdaptiveMenuContext.Provider value={{ closeForItem }}>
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
