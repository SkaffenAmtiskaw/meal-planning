import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useHold } from './useHold';
import { useOutsideClickHold } from './useOutsideClickHold';

vi.mock('./useHold', () => ({ useHold: vi.fn() }));

describe('useOutsideClickHold', () => {
	it('holds a click outside', () => {
		renderHook(() => useOutsideClickHold(true));

		expect(useHold).toHaveBeenLastCalledWith(true, 'outsideClick');
	});
});
