import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useEscapeHold } from './useEscapeHold';
import { useHold } from './useHold';

vi.mock('./useHold', () => ({ useHold: vi.fn() }));

describe('useEscapeHold', () => {
	it('holds Esc, with its handler', () => {
		const onEscape = vi.fn();
		renderHook(() => useEscapeHold(true, onEscape));

		expect(useHold).toHaveBeenLastCalledWith(true, 'escape', onEscape);
	});
});
