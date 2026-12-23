import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { createElement, type ReactNode } from 'react';

import { createLayerList } from './createLayerList';
import { LayersContext } from './LayersContext';
import { useBarLayer } from './useBarLayer';
import type { LayerList } from './types';

let list: LayerList;

const inApp = ({ children }: { children: ReactNode }) =>
	createElement(LayersContext.Provider, { value: list }, children);

const open = (id: string, showsBar: boolean) =>
	list.open({
		id,
		parentId: null,
		showsBar,
		zIndex: 200,
		boxRef: { current: null },
		close: () => {},
	});

const renderBarLayer = () =>
	renderHook(() => useBarLayer(), { wrapper: inApp }).result;

describe('useBarLayer', () => {
	beforeEach(() => {
		list = createLayerList();
	});

	it('is the page while no layer is open', () => {
		const result = renderBarLayer();

		expect(result.current.barLayerId).toBeNull();
		expect(result.current.getBarLayer()).toBeNull();
	});

	it('is the highest open layer with a place for the bar', () => {
		const result = renderBarLayer();

		act(() => {
			open('modal', true);
			open('question', true);
		});

		expect(result.current.barLayerId).toBe('question');
		expect(result.current.getBarLayer()?.id).toBe('question');
	});

	it('passes over a layer with no place for the bar, such as a picker', () => {
		const result = renderBarLayer();

		act(() => {
			open('modal', true);
			open('picker', false);
		});

		expect(result.current.barLayerId).toBe('modal');
	});

	it('knows a layer has closed before the next render does', () => {
		const result = renderBarLayer();
		let close = () => {};
		act(() => {
			close = open('modal', true);
		});

		act(() => {
			close();

			expect(result.current.barLayerId).toBe('modal');
			expect(result.current.getBarLayer()).toBeNull();
		});
	});
});
