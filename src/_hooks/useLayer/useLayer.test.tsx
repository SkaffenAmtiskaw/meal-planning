import { act, render, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { createLayerList } from './createLayerList';
import { LayerProvider } from './LayerProvider';
import { LayersContext } from './LayersContext';
import { useLayer } from './useLayer';
import type { Layer, LayerList, LayerOptions } from './types';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

// The mock's level for modals, which the list starts from.
const BASE = 200;

let list: LayerList;

const inApp = ({ children }: { children: ReactNode }) => (
	<LayersContext.Provider value={list}>{children}</LayersContext.Provider>
);

const renderLayer = (options: Partial<LayerOptions> = {}) =>
	renderHook(
		(props: Partial<LayerOptions>) =>
			useLayer({ opened: true, onClose: vi.fn(), ...props }),
		{ wrapper: inApp, initialProps: options },
	);

const openIds = () => list.getState().layers.map((open) => open.id);

describe('useLayer', () => {
	beforeEach(() => {
		list = createLayerList();
	});

	describe('joining the list', () => {
		it('joins while open', () => {
			const { result } = renderLayer();

			expect(openIds()).toEqual([result.current.id]);
		});

		it('stays out while closed', () => {
			renderLayer({ opened: false });

			expect(openIds()).toEqual([]);
		});

		it('leaves as its close starts', () => {
			const { rerender } = renderLayer();

			rerender({ opened: false });

			expect(openIds()).toEqual([]);
		});

		it('keeps its place in the list when it gets a new onClose', () => {
			const first = renderLayer();
			const second = renderLayer();

			first.rerender({ onClose: vi.fn() });

			expect(openIds()).toEqual([
				first.result.current.id,
				second.result.current.id,
			]);
		});

		it('closes with the latest onClose', () => {
			const latest = vi.fn();
			const { rerender } = renderLayer();
			rerender({ onClose: latest });

			act(() => list.pressEscape());

			expect(latest).toHaveBeenCalledOnce();
		});

		it('passes showsBar to the list', () => {
			renderLayer({ showsBar: true });

			expect(list.getState().layers[0]?.showsBar).toBe(true);
		});

		it('gives the list the box its ref is attached to', () => {
			const { result } = renderLayer();
			const box = document.createElement('div');

			result.current.boxRef.current = box;

			expect(list.getState().layers[0]?.boxRef.current).toBe(box);
		});

		it('passes its zIndex to the list', () => {
			renderLayer();
			renderLayer();

			expect(list.getState().layers.map((open) => open.zIndex)).toEqual([
				BASE,
				BASE + 1,
			]);
		});

		// A redraw just after a Mantine modal opens changes when its body is linked as its description, and so what a screen reader hears.
		it('draws once as it opens, since joining the list changes nothing it draws', () => {
			let renders = 0;
			renderHook(
				() => {
					renders += 1;
					return useLayer({ opened: true, onClose: vi.fn() });
				},
				{ wrapper: inApp },
			);

			expect(renders).toBe(1);
		});

		// React runs the question's effects before the modal's.
		it('counts a layer drawn inside another as on top when both open in the same commit', () => {
			const question: { current?: Layer } = {};
			const Question = () => {
				question.current = useLayer({ opened: true, onClose: vi.fn() });
				return null;
			};
			const Modal = () => {
				const layer = useLayer({ opened: true, onClose: vi.fn() });
				return (
					<LayerProvider value={layer}>
						<Question />
					</LayerProvider>
				);
			};

			render(<Modal />, { wrapper: inApp });

			expect(openIds().at(-1)).toBe(question.current?.id);
		});
	});

	describe('props', () => {
		it('leaves Esc to the list', () => {
			const { result } = renderLayer();

			expect(result.current.props.closeOnEscape).toBe(false);
		});

		it('stacks a layer that opens later above the ones before it', () => {
			const first = renderLayer();
			const second = renderLayer();

			expect(first.result.current.props.zIndex).toBe(BASE);
			expect(second.result.current.props.zIndex).toBe(BASE + 1);
		});

		it('keeps its zIndex when a layer under it closes', () => {
			const first = renderLayer();
			const second = renderLayer();

			first.rerender({ opened: false });

			expect(second.result.current.props.zIndex).toBe(BASE + 1);
		});

		it('stacks a layer that opens after one under the top has closed above the top', () => {
			const first = renderLayer();
			renderLayer();
			first.rerender({ opened: false });

			const third = renderLayer();

			expect(third.result.current.props.zIndex).toBe(BASE + 2);
		});

		it('stacks a layer drawn inside another above it when both open in the same commit', () => {
			const question: { current?: Layer } = {};
			const Question = () => {
				question.current = useLayer({ opened: true, onClose: vi.fn() });
				return null;
			};
			const Modal = () => {
				const layer = useLayer({ opened: true, onClose: vi.fn() });
				return (
					<LayerProvider value={layer}>
						<Question />
					</LayerProvider>
				);
			};

			render(<Modal />, { wrapper: inApp });

			expect(question.current?.props.zIndex).toBe(BASE + 1);
		});

		it('takes a new zIndex when it opens again', () => {
			const first = renderLayer();
			first.rerender({ opened: false });
			renderLayer();

			first.rerender({ opened: true });

			expect(first.result.current.props.zIndex).toBe(BASE + 1);
		});

		it('keeps its zIndex while it fades out', () => {
			renderLayer();
			const { result, rerender } = renderLayer();

			rerender({ opened: false });

			expect(result.current.props.zIndex).toBe(BASE + 1);
		});

		it('closes on a click outside only while on top', () => {
			const first = renderLayer();
			const second = renderLayer();

			expect(first.result.current.props.closeOnClickOutside).toBe(false);
			expect(second.result.current.props.closeOnClickOutside).toBe(true);
		});

		it('stays open on a click outside while its content holds it', () => {
			const { result } = renderLayer();

			act(() => {
				list.hold({ layerId: result.current.id, kind: 'outsideClick' });
			});

			expect(result.current.props.closeOnClickOutside).toBe(false);
		});

		it('stays open on a click outside until the click that closed the layer over it lands', () => {
			const { result } = renderLayer();
			const picker = renderLayer();

			act(() => {
				list.pointerDown();
				picker.rerender({ opened: false });
			});
			expect(result.current.props.closeOnClickOutside).toBe(false);

			act(() => list.click());
			expect(result.current.props.closeOnClickOutside).toBe(true);
		});
	});

	it('closes through its content’s close override', () => {
		const onClose = vi.fn();
		const override = vi.fn();
		const { result } = renderLayer({ onClose });
		act(() => {
			list.hold({
				layerId: result.current.id,
				kind: 'close',
				onClose: override,
			});
		});

		result.current.close();

		expect(override).toHaveBeenCalledOnce();
		expect(onClose).not.toHaveBeenCalled();
	});
});
