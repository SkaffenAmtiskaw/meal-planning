import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { JumpKeyContext } from './JumpKeyContext';
import { useJumpPlace } from './useJumpPlace';

vi.mock('@/_hooks/useLayer', () => ({ useLayerId: () => 'modal' }));

const removePlace = vi.fn();
const addPlace = vi.fn(() => removePlace);

const wrapper = ({ children }: { children: ReactNode }) => (
	<JumpKeyContext.Provider value={{ addPlace }}>
		{children}
	</JumpKeyContext.Provider>
);

const renderPlace = (active: boolean) =>
	renderHook((props) => useJumpPlace(props.active), {
		wrapper,
		initialProps: { active },
	});

describe('useJumpPlace', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('signs its box up in the layer it is drawn in', () => {
		const { result } = renderPlace(true);

		expect(addPlace).toHaveBeenCalledExactlyOnceWith({
			layerId: 'modal',
			boxRef: result.current,
		});
	});

	it('signs up only while active', () => {
		const { rerender } = renderPlace(false);
		expect(addPlace).not.toHaveBeenCalled();

		rerender({ active: true });
		expect(addPlace).toHaveBeenCalledOnce();
		expect(removePlace).not.toHaveBeenCalled();

		rerender({ active: false });
		expect(removePlace).toHaveBeenCalledOnce();
	});

	it('signs out when it leaves the page', () => {
		const { unmount } = renderPlace(true);

		unmount();

		expect(removePlace).toHaveBeenCalledOnce();
	});

	it('throws outside a JumpKeyProvider', () => {
		expect(() => renderHook(() => useJumpPlace(true))).toThrow(
			'useJumpPlace must be used inside JumpKeyProvider',
		);
	});
});
