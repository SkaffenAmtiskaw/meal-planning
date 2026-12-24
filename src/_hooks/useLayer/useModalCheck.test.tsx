import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { ReactNode } from 'react';

import { createLayerList } from './createLayerList';
import { LayersContext } from './LayersContext';
import { useModalCheck } from './useModalCheck';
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

// The check as a caller took it before anything opened, so each test also shows that it answers for now.
const takeCheck = () =>
	renderHook(() => useModalCheck(), { wrapper: inApp }).result.current;

describe('useModalCheck', () => {
	beforeEach(() => {
		list = createLayerList();
	});

	it('finds no modal while nothing is open', () => {
		expect(takeCheck()()).toBe(false);
	});

	it('finds a modal under a picker, until the modal closes', () => {
		const isModalOpen = takeCheck();

		const closeModal = open('modal', true);
		const closePicker = open('picker', false);
		expect(isModalOpen()).toBe(true);

		closePicker();
		closeModal();
		expect(isModalOpen()).toBe(false);
	});

	it("doesn't count a layer with no place for the snackbar, such as a date picker", () => {
		const isModalOpen = takeCheck();

		open('picker', false);

		expect(isModalOpen()).toBe(false);
	});
});
