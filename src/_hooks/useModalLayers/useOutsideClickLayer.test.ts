import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useLayerHold } from './useLayerHold';
import { useOutsideClickLayer } from './useOutsideClickLayer';

vi.mock('./useLayerHold', () => ({ useLayerHold: vi.fn() }));

describe('useOutsideClickLayer', () => {
	it.each([
		true,
		false,
	])('holds off the frame’s outside-click close only while open (open: %s)', (open) => {
		renderHook(() => useOutsideClickLayer(open));

		expect(useLayerHold).toHaveBeenLastCalledWith(open, 'outsideClick');
	});
});
