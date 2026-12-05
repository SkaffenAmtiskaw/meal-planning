import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { act } from 'react';

import { Menu } from '@mantine/core';

import { AdaptiveMenu } from './AdaptiveMenu';
import type { AdaptiveMenuTrigger } from './types';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

const renderTrigger = vi.fn(({ opened }: AdaptiveMenuTrigger) => (
	<button type="button" data-opened={opened}>
		More actions
	</button>
));

const renderMenu = () =>
	render(
		<AdaptiveMenu renderTrigger={renderTrigger}>
			<button type="button">Duplicate…</button>
		</AdaptiveMenu>,
	);

// Opens or closes the menu the way Mantine's Menu reports it, as a click on the trigger or an item does.
const setOpened = (opened: boolean) =>
	act(() => vi.mocked(Menu).mock.lastCall?.[0].onChange?.(opened));

describe('AdaptiveMenu', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('shows its items only while open', () => {
		renderMenu();
		expect(screen.queryByRole('button', { name: 'Duplicate…' })).toBeNull();

		setOpened(true);
		expect(screen.getByRole('button', { name: 'Duplicate…' })).toBeTruthy();

		setOpened(false);
		expect(screen.queryByRole('button', { name: 'Duplicate…' })).toBeNull();
	});

	it('tells its trigger whether it is open', () => {
		renderMenu();
		const trigger = screen.getByRole('button', { name: 'More actions' });
		expect(trigger.dataset.opened).toBe('false');

		setOpened(true);

		expect(trigger.dataset.opened).toBe('true');
	});

	it("leaves opening to Mantine's target on desktop, so one click doesn't toggle the menu twice", () => {
		renderMenu();

		act(() => renderTrigger.mock.lastCall?.[0].onClick());

		expect(screen.queryByRole('button', { name: 'Duplicate…' })).toBeNull();
	});
});
