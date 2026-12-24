import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { ReactNode } from 'react';

import { createLayerList } from './createLayerList';
import { LayersContext } from './LayersContext';
import { useTopLayer } from './useTopLayer';
import type { LayerList } from './types';

let list: LayerList;

const inApp = ({ children }: { children: ReactNode }) => (
	<LayersContext.Provider value={list}>{children}</LayersContext.Provider>
);

const open = (id: string, showsBar: boolean) =>
	list.open({
		id,
		parentId: null,
		showsBar,
		zIndex: 200,
		boxRef: { current: null },
		close: () => {},
	});

// The function as a caller took it before anything opened, so each test also shows that it answers for now.
const takeGetTopLayer = () =>
	renderHook(() => useTopLayer(), { wrapper: inApp }).result.current;

describe('useTopLayer', () => {
	beforeEach(() => {
		list = createLayerList();
	});

	it('is the page while no layer is open', () => {
		expect(takeGetTopLayer()()).toBeNull();
	});

	it('is the last layer opened, even one with no place for the bar, until it closes', () => {
		const getTopLayer = takeGetTopLayer();

		open('modal', true);
		const closePicker = open('picker', false);
		expect(getTopLayer()?.id).toBe('picker');

		closePicker();
		expect(getTopLayer()?.id).toBe('modal');
	});
});
