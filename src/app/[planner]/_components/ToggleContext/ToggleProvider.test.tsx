import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useContext } from 'react';

import { useDisclosure } from '@mantine/hooks';

import { ToggleContext } from './ToggleContext';
import { ToggleProvider } from './ToggleProvider';

vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));

describe('ToggleProvider', () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it('provides opened state and toggle function via context', () => {
		const mockToggle = vi.fn();
		vi.mocked(useDisclosure).mockReturnValueOnce([
			true,
			{ open: vi.fn(), close: vi.fn(), toggle: mockToggle, set: vi.fn() },
		]);

		const { result } = renderHook(() => useContext(ToggleContext), {
			wrapper: ToggleProvider,
		});

		expect(result.current).toEqual({ opened: true, toggle: mockToggle });
	});
});
