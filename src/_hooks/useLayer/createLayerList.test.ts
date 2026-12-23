import { describe, expect, it, vi } from 'vitest';

import { createLayerList } from './createLayerList';
import type { OpenLayer } from './types';

const layer = (
	id: string,
	parentId: string | null = null,
	close = vi.fn(),
): OpenLayer => ({
	id,
	parentId,
	showsBar: false,
	zIndex: 200,
	boxRef: { current: null },
	close,
});

const ids = (list: ReturnType<typeof createLayerList>) =>
	list.getState().layers.map((open) => open.id);

describe('createLayerList', () => {
	describe('order', () => {
		it('keeps layers in the order they opened', () => {
			const list = createLayerList();

			list.open(layer('modal'));
			list.open(layer('picker'));

			expect(ids(list)).toEqual(['modal', 'picker']);
		});

		// React runs an inner component's effects before its parent's.
		it('puts a layer before the layers drawn inside it that joined first', () => {
			const list = createLayerList();

			list.open(layer('question', 'modal'));
			list.open(layer('modal'));

			expect(ids(list)).toEqual(['modal', 'question']);
		});

		it('puts a layer before what is drawn inside the layers drawn inside it', () => {
			const list = createLayerList();

			list.open(layer('picker', 'sheet'));
			list.open(layer('sheet', 'modal'));
			list.open(layer('modal'));

			expect(ids(list)).toEqual(['modal', 'sheet', 'picker']);
		});

		it('removes a layer once it closes', () => {
			const list = createLayerList();
			list.open(layer('modal'));
			const closePicker = list.open(layer('picker'));

			closePicker();

			expect(ids(list)).toEqual(['modal']);
		});
	});

	describe('subscribers', () => {
		it('hears each change, and stops once unsubscribed', () => {
			const list = createLayerList();
			const listener = vi.fn();
			const unsubscribe = list.subscribe(listener);

			const close = list.open(layer('modal'));
			unsubscribe();
			close();

			expect(listener).toHaveBeenCalledOnce();
		});

		it('keeps the same state until something changes', () => {
			const list = createLayerList();
			const before = list.getState();

			list.click();

			expect(list.getState()).toBe(before);
		});
	});

	describe('Esc', () => {
		it('closes only the top layer', () => {
			const list = createLayerList();
			const modal = layer('modal');
			const picker = layer('picker');
			list.open(modal);
			list.open(picker);

			list.pressEscape();

			expect(picker.close).toHaveBeenCalledOnce();
			expect(modal.close).not.toHaveBeenCalled();
		});

		it('runs the newest Esc hold of the top layer, rather than closing it', () => {
			const list = createLayerList();
			const modal = layer('modal');
			const older = vi.fn();
			const newer = vi.fn();
			list.open(modal);
			list.hold({ layerId: 'modal', kind: 'escape', onEscape: older });
			list.hold({ layerId: 'modal', kind: 'escape', onEscape: newer });

			list.pressEscape();

			expect(newer).toHaveBeenCalledOnce();
			expect(older).not.toHaveBeenCalled();
			expect(modal.close).not.toHaveBeenCalled();
		});

		it('does nothing for an Esc hold with no handler, leaving Esc to the content', () => {
			const list = createLayerList();
			const modal = layer('modal');
			list.open(modal);
			list.hold({ layerId: 'modal', kind: 'escape' });

			list.pressEscape();

			expect(modal.close).not.toHaveBeenCalled();
		});

		it('ignores the holds of a layer under the top one', () => {
			const list = createLayerList();
			const onEscape = vi.fn();
			const picker = layer('picker');
			list.open(layer('modal'));
			list.hold({ layerId: 'modal', kind: 'escape', onEscape });
			list.open(picker);

			list.pressEscape();

			expect(picker.close).toHaveBeenCalledOnce();
			expect(onEscape).not.toHaveBeenCalled();
		});

		it('runs the top layer’s close override in place of its close', () => {
			const list = createLayerList();
			const modal = layer('modal');
			const onClose = vi.fn();
			list.open(modal);
			list.hold({ layerId: 'modal', kind: 'close', onClose });

			list.pressEscape();

			expect(onClose).toHaveBeenCalledOnce();
			expect(modal.close).not.toHaveBeenCalled();
		});

		it('runs an Esc hold ahead of a close override', () => {
			const list = createLayerList();
			const onClose = vi.fn();
			const onEscape = vi.fn();
			list.open(layer('modal'));
			list.hold({ layerId: 'modal', kind: 'close', onClose });
			list.hold({ layerId: 'modal', kind: 'escape', onEscape });

			list.pressEscape();

			expect(onEscape).toHaveBeenCalledOnce();
			expect(onClose).not.toHaveBeenCalled();
		});

		it('goes to the page’s newest Esc hold while no layer is open', () => {
			const list = createLayerList();
			const onEscape = vi.fn();
			list.hold({ layerId: null, kind: 'escape', onEscape });

			list.pressEscape();

			expect(onEscape).toHaveBeenCalledOnce();
		});

		it('passes the page’s holds by while a layer is open', () => {
			const list = createLayerList();
			const onEscape = vi.fn();
			list.hold({ layerId: null, kind: 'escape', onEscape });
			list.open(layer('modal'));

			list.pressEscape();

			expect(onEscape).not.toHaveBeenCalled();
		});

		it('does nothing with nothing open', () => {
			expect(() => createLayerList().pressEscape()).not.toThrow();
		});

		it('stops a hold that has been removed', () => {
			const list = createLayerList();
			const modal = layer('modal');
			list.open(modal);
			const release = list.hold({ layerId: 'modal', kind: 'escape' });

			release();
			list.pressEscape();

			expect(modal.close).toHaveBeenCalledOnce();
		});
	});

	describe('close', () => {
		it('runs the layer’s newest close override', () => {
			const list = createLayerList();
			const older = vi.fn();
			const newer = vi.fn();
			list.open(layer('modal'));
			list.hold({ layerId: 'modal', kind: 'close', onClose: older });
			list.hold({ layerId: 'modal', kind: 'close', onClose: newer });

			list.close('modal');

			expect(newer).toHaveBeenCalledOnce();
			expect(older).not.toHaveBeenCalled();
		});

		it('runs the layer’s own close with no override', () => {
			const list = createLayerList();
			const modal = layer('modal');
			list.open(modal);

			list.close('modal');

			expect(modal.close).toHaveBeenCalledOnce();
		});

		it('does nothing for a layer that has left the list', () => {
			expect(() => createLayerList().close('gone')).not.toThrow();
		});
	});

	// Mantine's popover closes when the button goes down, before the click reaches the backdrop under it.
	describe('waiting for the click that closed a layer', () => {
		it('waits from a layer closing mid-press until the click lands', () => {
			const list = createLayerList();
			list.open(layer('modal'));
			const closePicker = list.open(layer('picker'));

			list.pointerDown();
			closePicker();
			expect(list.getState().waitingForClick).toBe(true);

			list.pointerUp();
			list.click();
			expect(list.getState().waitingForClick).toBe(false);
		});

		it('stops waiting at the next press when the press that closed a layer never became a click', () => {
			const list = createLayerList();
			const closePicker = list.open(layer('picker'));
			list.pointerDown();
			closePicker();
			list.pointerUp();

			list.pointerDown();

			expect(list.getState().waitingForClick).toBe(false);
		});

		it('doesn’t wait when a layer closes with no press, such as on Esc', () => {
			const list = createLayerList();
			const closePicker = list.open(layer('picker'));

			closePicker();

			expect(list.getState().waitingForClick).toBe(false);
		});
	});
});
