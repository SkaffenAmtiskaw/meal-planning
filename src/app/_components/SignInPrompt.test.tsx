import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { SignInPrompt } from './SignInPrompt';

vi.mock('./AuthLayout', () => ({
	AuthLayoutRoot: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	),
	AuthLayoutHeader: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	),
}));

vi.mock('./SignInFlow', () => ({
	SignInFlow: () => <button type="button">Sign In</button>,
}));

vi.mock('../_hooks/useOneTap/OneTapSignInWrapper', () => ({
	OneTapSignInWrapper: ({ children }: { children: React.ReactNode }) => (
		<div data-testid="one-tap">{children}</div>
	),
}));

describe('sign in prompt', () => {
	test('renders the sign in message', () => {
		render(<SignInPrompt />);

		expect(
			screen.getByText('In order to use the meal planner, you must sign in.'),
		).toBeDefined();
	});

	test('renders the sign in button', () => {
		render(<SignInPrompt />);

		expect(screen.getByRole('button', { name: /sign in/i })).toBeDefined();
	});

	test('starts One Tap', () => {
		render(<SignInPrompt />);

		expect(screen.getByTestId('one-tap')).toBeDefined();
	});
});
