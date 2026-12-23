import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useCloseOverride } from './useCloseOverride';
import { useHold } from './useHold';

vi.mock('./useHold', () => ({ useHold: vi.fn() }));

describe('useCloseOverride', () => {
	it('overrides the layer’s close, with its handler', () => {
		const onClose = vi.fn();
		renderHook(() => useCloseOverride(true, onClose));

		expect(useHold).toHaveBeenLastCalledWith(true, 'close', onClose);
	});
});
