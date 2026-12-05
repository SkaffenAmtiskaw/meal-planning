import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Divider, Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenuDivider } from './AdaptiveMenuDivider';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

describe('AdaptiveMenuDivider', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("draws the desktop dropdown's divider", () => {
		render(<AdaptiveMenuDivider />);

		expect(Menu.Divider).toHaveBeenCalled();
		expect(Divider).not.toHaveBeenCalled();
	});

	// The phone sheet isn't a Mantine menu, so its divider is a plain one.
	it('draws a plain divider in the phone sheet', () => {
		vi.mocked(useIsMobile).mockReturnValue(true);

		render(<AdaptiveMenuDivider />);

		expect(Divider).toHaveBeenCalled();
		expect(Menu.Divider).not.toHaveBeenCalled();
	});
});
