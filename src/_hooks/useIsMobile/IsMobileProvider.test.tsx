import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { useMantineTheme } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import { IsMobileContext } from './IsMobileContext';
import { IsMobileProvider } from './IsMobileProvider';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));

function ShowIsMobile() {
	return <span>{String(useContext(IsMobileContext))}</span>;
}

describe('IsMobileProvider', () => {
	beforeEach(() => {
		vi.resetAllMocks();
		vi.mocked(useMantineTheme).mockReturnValue({
			breakpoints: { sm: '48em' },
		} as ReturnType<typeof useMantineTheme>);
	});

	it("starts from the server's guess until the window is measured", () => {
		render(
			<IsMobileProvider guess={true}>
				<ShowIsMobile />
			</IsMobileProvider>,
		);

		expect(useMediaQuery).toHaveBeenCalledWith('(max-width: 48em)', true);
	});

	it('gives its children the value from useMediaQuery', () => {
		vi.mocked(useMediaQuery).mockReturnValue(true);

		render(
			<IsMobileProvider guess={false}>
				<ShowIsMobile />
				<ShowIsMobile />
			</IsMobileProvider>,
		);

		expect(screen.getAllByText('true')).toHaveLength(2);
		expect(useMediaQuery).toHaveBeenCalledTimes(1);
	});
});
