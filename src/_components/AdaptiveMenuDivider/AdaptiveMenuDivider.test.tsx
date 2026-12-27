import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Divider, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuDivider } from './AdaptiveMenuDivider';

import { AdaptiveMenuContext } from '../AdaptiveMenu/AdaptiveMenuContext';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const renderInMenu = () =>
	render(
		<AdaptiveMenuContext.Provider
			value={{ closeToTrigger: vi.fn(), closeForLayer: vi.fn() }}
		>
			<AdaptiveMenuDivider />
		</AdaptiveMenuContext.Provider>,
	);

describe('AdaptiveMenuDivider', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("draws the desktop dropdown's divider", () => {
		renderInMenu();

		expect(Menu.Divider).toHaveBeenCalled();
		expect(Divider).not.toHaveBeenCalled();
	});

	// The phone sheet isn't a Mantine menu, so its divider is a plain one.
	it('draws a plain divider in the phone sheet', () => {
		vi.mocked(useIsMobile).mockReturnValue(true);

		renderInMenu();

		expect(Divider).toHaveBeenCalled();
		expect(Menu.Divider).not.toHaveBeenCalled();
	});

	it('fails outside an AdaptiveMenu, as its items do', () => {
		vi.mocked(useIsMobile).mockReturnValue(true);
		vi.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => render(<AdaptiveMenuDivider />)).toThrow(
			'AdaptiveMenuDivider must be used within an AdaptiveMenu',
		);
	});
});
