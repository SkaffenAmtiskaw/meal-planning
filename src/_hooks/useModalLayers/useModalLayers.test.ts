import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useModalLayers } from './useModalLayers';

describe('useModalLayers', () => {
	it('leaves both closes on while no layer holds one', () => {
		const { result } = renderHook(() => useModalLayers());

		expect(result.current.rootProps).toEqual({
			closeOnEscape: true,
			closeOnClickOutside: true,
		});
	});

	it('holds off a close until every layer holding it releases', () => {
		const { result } = renderHook(() => useModalLayers());

		let releaseFirst = () => {};
		let releaseSecond = () => {};
		act(() => {
			releaseFirst = result.current.register('escape');
			releaseSecond = result.current.register('escape');
		});
		expect(result.current.rootProps.closeOnEscape).toBe(false);

		act(() => releaseFirst());
		expect(result.current.rootProps.closeOnEscape).toBe(false);

		act(() => releaseSecond());
		expect(result.current.rootProps.closeOnEscape).toBe(true);
	});

	it('holds off only the close a layer holds', () => {
		const { result } = renderHook(() => useModalLayers());

		act(() => {
			result.current.register('outsideClick');
		});

		expect(result.current.rootProps).toEqual({
			closeOnEscape: true,
			closeOnClickOutside: false,
		});
	});
});
