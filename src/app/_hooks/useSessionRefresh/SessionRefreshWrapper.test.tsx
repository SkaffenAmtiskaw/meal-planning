import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { SessionRefreshWrapper } from './SessionRefreshWrapper';
import { useSessionRefresh } from './useSessionRefresh';

vi.mock('./useSessionRefresh', () => ({ useSessionRefresh: vi.fn() }));

describe('session refresh wrapper', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('renders children', () => {
		render(
			<SessionRefreshWrapper>
				<div>Cinderella&apos;s Pantry</div>
			</SessionRefreshWrapper>,
		);

		expect(screen.getByText("Cinderella's Pantry")).toBeDefined();
	});

	test('calls useSessionRefresh', () => {
		render(
			<SessionRefreshWrapper>
				<span />
			</SessionRefreshWrapper>,
		);

		expect(useSessionRefresh).toHaveBeenCalledOnce();
	});
});
