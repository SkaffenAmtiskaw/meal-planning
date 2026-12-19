import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppShellNavbar } from '@mantine/core';

import { PageFrame } from './PageFrame';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('./_components/MainContent', () => ({
	MainContent: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('./_components/SkipLink', () => ({ SkipLink: () => null }));

describe('PageFrame', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('puts the navbar in the app shell when there is one', () => {
		render(
			<PageFrame header="header" navbar={<div data-testid="navbar" />}>
				content
			</PageFrame>,
		);

		expect(AppShellNavbar).toHaveBeenCalled();
		expect(screen.getByTestId('navbar')).toBeDefined();
	});

	it('leaves the navbar region out when there is no navbar', () => {
		render(<PageFrame header="header">content</PageFrame>);

		expect(AppShellNavbar).not.toHaveBeenCalled();
	});
});
