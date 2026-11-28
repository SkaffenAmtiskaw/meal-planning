import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useOpenNote } from './useOpenNote';

const beans = { _id: 'beans' };
const pico = { _id: 'pico' };

describe('useOpenNote', () => {
	it('starts with no note open', () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		expect(result.current[0]).toBeNull();
	});

	it("opening a dish's note closes any other", () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		act(() => result.current[1].openNote('beans'));
		act(() => result.current[1].openNote('pico'));

		expect(result.current[0]).toBe('pico');
	});

	it('closes the open note', () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		act(() => result.current[1].openNote('beans'));
		act(() => result.current[1].closeNote());

		expect(result.current[0]).toBeNull();
	});

	it('remembers the dish whose note just closed, until another note opens', () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));
		expect(result.current[2]).toBeNull();

		act(() => result.current[1].openNote('beans'));
		act(() => result.current[1].closeNote());
		expect(result.current[2]).toBe('beans');

		act(() => result.current[1].openNote('pico'));
		expect(result.current[2]).toBeNull();
	});

	it('closes the note once its dish leaves the list, and opens no other', () => {
		const { result, rerender } = renderHook(
			({ dishes }) => useOpenNote(dishes),
			{ initialProps: { dishes: [beans, pico] } },
		);

		act(() => result.current[1].openNote('beans'));
		rerender({ dishes: [pico] });

		expect(result.current[0]).toBeNull();
	});
});
