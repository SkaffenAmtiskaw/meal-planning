import { act, render, screen } from '@testing-library/react';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { Drawer } from '@mantine/core';

import { type SwipeDirection, useEscapeLayer, useSwipe } from '@/_hooks';

import { BottomSheet } from './BottomSheet';
import type { BottomSheetNaming } from './types';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

// Swipes the handle and header the way the swipe hook reports it.
function swipe(direction: SwipeDirection): void {
	act(() => vi.mocked(useSwipe).mock.lastCall?.[0].onSwipe(direction));
}

describe('BottomSheet', () => {
	it('closes on a down swipe', () => {
		const onClose = vi.fn();
		render(
			<BottomSheet opened onClose={onClose} title="Jump to date">
				Content
			</BottomSheet>,
		);

		swipe('down');

		expect(onClose).toHaveBeenCalledOnce();
	});

	it.each<SwipeDirection>([
		'left',
		'right',
	])('stays open on a %s swipe', (direction) => {
		const onClose = vi.fn();
		render(
			<BottomSheet opened onClose={onClose} title="Jump to date">
				Content
			</BottomSheet>,
		);

		swipe(direction);

		expect(onClose).not.toHaveBeenCalled();
	});

	it('names a sheet with a title by its title from the moment it opens', () => {
		render(
			<BottomSheet opened onClose={vi.fn()} title="Duplicate to">
				Content
			</BottomSheet>,
		);

		expect(screen.getByRole('dialog', { name: 'Duplicate to' })).toBeTruthy();
	});

	it('names a sheet with a header of its own by its label', () => {
		render(
			<BottomSheet
				opened
				onClose={vi.fn()}
				header={<p>Dinner - Meatless</p>}
				label="Actions for Dinner - Meatless"
			>
				Content
			</BottomSheet>,
		);

		expect(
			screen.getByRole('dialog', { name: 'Actions for Dinner - Meatless' }),
		).toBeTruthy();
	});

	it('swipes from a header of its own', () => {
		render(
			<BottomSheet
				opened
				onClose={vi.fn()}
				header={<p>Dinner - Meatless</p>}
				label="Actions for Dinner - Meatless"
			>
				Content
			</BottomSheet>,
		);
		const swipeRef = vi.mocked(useSwipe).mock.results.at(-1)?.value;

		expect(swipeRef).toHaveBeenCalledWith(
			screen.getByText('Dinner - Meatless').parentElement,
		);
	});

	// `pnpm check:types` runs this check; Vitest only runs the test.
	it('takes a header of its own only with a label', () => {
		expectTypeOf<{
			header: ReactNode;
			label: string;
		}>().toExtend<BottomSheetNaming>();
		expectTypeOf<{ header: ReactNode }>().not.toExtend<BottomSheetNaming>();
	});

	it.each([
		{ restoreFocus: undefined, returnFocus: true },
		{ restoreFocus: false, returnFocus: false },
	])('returns focus on close unless told not to (restoreFocus: $restoreFocus)', ({
		restoreFocus,
		returnFocus,
	}) => {
		render(
			<BottomSheet
				opened
				onClose={vi.fn()}
				title="Duplicate to"
				restoreFocus={restoreFocus}
			>
				Content
			</BottomSheet>,
		);

		expect(vi.mocked(Drawer.Root).mock.lastCall?.[0].returnFocus).toBe(
			returnFocus,
		);
	});

	it.each([
		true,
		false,
	])('closes on Esc through the layer stack only while open (open: %s)', (opened) => {
		const onClose = vi.fn();
		render(
			<BottomSheet opened={opened} onClose={onClose} title="Jump to date">
				Content
			</BottomSheet>,
		);

		expect(useEscapeLayer).toHaveBeenLastCalledWith(opened, onClose);
	});
});
