import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { client } from '@/_auth/client';

import { useOneTap } from './useOneTap';

vi.mock('@/_auth/client', async () => await import('#mocks/@/_auth/client'));

describe('use one tap', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('calls oneTap once on mount', () => {
		renderHook(() => useOneTap());

		expect(client.oneTap).toHaveBeenCalledOnce();
	});

	test('does not call oneTap again on a re-render', () => {
		const { rerender } = renderHook(() => useOneTap());

		rerender();

		expect(client.oneTap).toHaveBeenCalledOnce();
	});

	test('does not read the session', () => {
		renderHook(() => useOneTap());

		expect(client.useSession).not.toHaveBeenCalled();
	});
});
