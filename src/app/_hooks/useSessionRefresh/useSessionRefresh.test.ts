import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { client } from '@/_auth/client';

import { useSessionRefresh } from './useSessionRefresh';

vi.mock('@/_auth/client', async () => await import('#mocks/@/_auth/client'));

describe('use session refresh', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test('subscribes to the session', () => {
		renderHook(() => useSessionRefresh());

		expect(client.useSession).toHaveBeenCalled();
	});
});
