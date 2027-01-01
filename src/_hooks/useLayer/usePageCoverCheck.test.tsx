import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { ReactNode } from 'react';

import { createLayerList } from './createLayerList';
import { LayersContext } from './LayersContext';
import { usePageCoverCheck } from './usePageCoverCheck';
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
	renderHook(() => usePageCoverCheck(), { wrapper: inApp }).result.current;

describe('usePageCoverCheck', () => {
	beforeEach(() => {
		list = createLayerList();
	});

	it('finds the page uncovered while nothing is open', () => {
		expect(takeCheck()()).toBe(false);
	});

	it('finds the page covered by a layer under a dropdown, until that layer closes', () => {
		const isPageCovered = takeCheck();

		const closeModal = open('modal', true);
		const closeDropdown = open('dropdown', false);
		expect(isPageCovered()).toBe(true);

		closeDropdown();
		closeModal();
		expect(isPageCovered()).toBe(false);
	});

	it("doesn't count a layer with no place for the snackbar, such as a dropdown", () => {
		const isPageCovered = takeCheck();

		open('dropdown', false);

		expect(isPageCovered()).toBe(false);
	});
});
