import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Button, type ButtonProps } from '@mantine/core';

import { BusyButton } from './BusyButton';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

// Renders what the button put before its label, which the Button mock leaves out.
const renderLeftSection = () => {
	// Mantine's polymorphic Button types its mock's calls as never.
	const [props] = vi.mocked(Button).mock.lastCall as unknown as [ButtonProps];
	render(props.leftSection);
};

describe('BusyButton', () => {
	it('runs its click while not busy', () => {
		const onClick = vi.fn();
		render(
			<BusyButton busy={false} onClick={onClick}>
				Move to…
			</BusyButton>,
		);

		fireEvent.click(screen.getByRole('button', { name: 'Move to…' }));
		renderLeftSection();

		expect(onClick).toHaveBeenCalled();
		expect(screen.queryByTestId('loader')).toBeNull();
	});

	it('shows a spinner and ignores clicks while busy, without being disabled', () => {
		const onClick = vi.fn();
		render(
			<BusyButton busy onClick={onClick}>
				Move to…
			</BusyButton>,
		);
		const button = screen.getByRole('button', { name: 'Move to…' });

		fireEvent.click(button);
		renderLeftSection();

		expect(onClick).not.toHaveBeenCalled();
		expect(screen.getByTestId('loader')).toBeDefined();
		expect(button.hasAttribute('disabled')).toBe(false);
		expect(button.getAttribute('aria-disabled')).toBe('true');
	});

	it("doesn't submit its form while busy", () => {
		const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
		render(
			<form onSubmit={onSubmit}>
				<BusyButton busy type="submit">
					Save
				</BusyButton>
			</form>,
		);

		fireEvent.click(screen.getByRole('button', { name: 'Save' }));

		expect(onSubmit).not.toHaveBeenCalled();
	});
});
