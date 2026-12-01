import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useOpenNote } from './useOpenNote';

const beans = { _id: 'beans' };
const pico = { _id: 'pico' };

describe('useOpenNote', () => {
	it('starts with no note open', () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		expect(result.current.draft).toBeNull();
	});

	it("opens a dish's note with the text it starts from", () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		act(() => result.current.openNote('beans', 'Two cans of pintos.'));

		expect(result.current.draft).toEqual({
			dishId: 'beans',
			text: 'Two cans of pintos.',
		});
	});

	it('holds the text typed into the open note', () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		act(() => result.current.openNote('beans', 'Two cans of pintos.'));
		act(() => result.current.setText('Two cans, rinsed.'));

		expect(result.current.draft).toEqual({
			dishId: 'beans',
			text: 'Two cans, rinsed.',
		});
	});

	it("opening a dish's note closes any other, and starts from its own text", () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		act(() => result.current.openNote('beans', 'Two cans of pintos.'));
		act(() => result.current.setText('Two cans, rinsed.'));
		act(() => result.current.openNote('pico', ''));

		expect(result.current.draft).toEqual({ dishId: 'pico', text: '' });
	});

	it('closes the open note', () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));

		act(() => result.current.openNote('beans', ''));
		act(() => result.current.closeNote());

		expect(result.current.draft).toBeNull();
	});

	it('remembers the dish whose note just closed, until another note opens', () => {
		const { result } = renderHook(() => useOpenNote([beans, pico]));
		expect(result.current.closedDishId).toBeNull();

		act(() => result.current.openNote('beans', ''));
		act(() => result.current.closeNote());
		expect(result.current.closedDishId).toBe('beans');

		act(() => result.current.openNote('pico', ''));
		expect(result.current.closedDishId).toBeNull();
	});

	it('closes the note once its dish leaves the list, and opens no other', () => {
		const { result, rerender } = renderHook(
			({ dishes }) => useOpenNote(dishes),
			{ initialProps: { dishes: [beans, pico] } },
		);

		act(() => result.current.openNote('beans', ''));
		rerender({ dishes: [pico] });

		expect(result.current.draft).toBeNull();
		expect(result.current.closedDishId).toBeNull();
	});
});
