import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useEscapeLayer } from '@/_hooks';

import { useLinkMode } from './useLinkMode';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const dishes = [{ key: 'a' }, { key: 'b' }];

// Presses Esc as the escape layer would, through the `onEscape` the hook gave it.
const pressEscape = () =>
	act(() => vi.mocked(useEscapeLayer).mock.lastCall?.[1]?.());

describe('useLinkMode', () => {
	it('starts with no dish being linked, and tracks the one entered', () => {
		const { result } = renderHook(() => useLinkMode(dishes));
		expect(result.current[0]).toBeNull();

		act(() => result.current[1].enterLinking('b'));

		expect(result.current[0]).toBe('b');
	});

	it('leaves link mode on exit', () => {
		const { result } = renderHook(() => useLinkMode(dishes));
		act(() => result.current[1].enterLinking('a'));

		act(() => result.current[1].exitLinking());

		expect(result.current[0]).toBeNull();
	});

	it('leaves link mode once the dish being linked is gone', () => {
		const { result, rerender } = renderHook(
			({ current }) => useLinkMode(current),
			{ initialProps: { current: dishes } },
		);
		act(() => result.current[1].enterLinking('a'));

		rerender({ current: [dishes[1]] });

		expect(result.current[0]).toBeNull();
	});

	it('leaves link mode on Esc', () => {
		const { result } = renderHook(() => useLinkMode(dishes));
		act(() => result.current[1].enterLinking('a'));

		pressEscape();

		expect(result.current[0]).toBeNull();
	});

	it('takes Esc from the frame only while a dish is being linked', () => {
		const { result } = renderHook(() => useLinkMode(dishes));
		expect(useEscapeLayer).toHaveBeenLastCalledWith(
			false,
			expect.any(Function),
		);

		act(() => result.current[1].enterLinking('a'));
		expect(useEscapeLayer).toHaveBeenLastCalledWith(true, expect.any(Function));

		act(() => result.current[1].exitLinking());
		expect(useEscapeLayer).toHaveBeenLastCalledWith(
			false,
			expect.any(Function),
		);
	});
});
