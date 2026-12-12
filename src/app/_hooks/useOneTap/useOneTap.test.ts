import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { client } from '@/_auth/client';

import { useOneTap } from './useOneTap';

vi.mock('@/_auth/client', async () => await import('#mocks/@/_auth/client'));

const emptySession = () =>
	({ data: null, isPending: false }) as unknown as ReturnType<
		typeof client.useSession
	>;

describe('use one tap', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('calls oneTap once on mount', () => {
		renderHook(() => useOneTap());

		expect(client.oneTap).toHaveBeenCalledOnce();
	});

	test('does not call oneTap again when the session changes between renders', () => {
		vi.mocked(client.useSession).mockReturnValue(emptySession());
		const { rerender } = renderHook(() => useOneTap());

		vi.mocked(client.useSession).mockReturnValue(emptySession());
		rerender();

		expect(client.oneTap).toHaveBeenCalledOnce();
	});

	test('does not read the session', () => {
		renderHook(() => useOneTap());

		expect(client.useSession).not.toHaveBeenCalled();
	});
});
