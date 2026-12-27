import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { act, createRef, type ReactNode, useContext } from 'react';

import { Menu } from '@mantine/core';

import { useIsMobile } from '@/_hooks';

import { AdaptiveMenu } from './AdaptiveMenu';
import { AdaptiveMenuContext } from './AdaptiveMenuContext';
import type { AdaptiveMenuTrigger } from './types';

import { BottomSheet } from '../BottomSheet';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('../BottomSheet', () => ({
	BottomSheet: vi.fn(
		({ opened, children }: { opened: boolean; children: ReactNode }) =>
			opened ? <div data-testid="bottom-sheet">{children}</div> : null,
	),
}));

const renderTrigger = vi.fn(({ opened, onClick }: AdaptiveMenuTrigger) => (
	<button type="button" data-opened={opened} onClick={onClick}>
		More actions
	</button>
));

// One item that only acts and one that opens a layer, each closing the menu as AdaptiveMenuItem does.
const Items = () => {
	const menu = useContext(AdaptiveMenuContext);
	return (
		<>
			<button type="button" onClick={() => menu?.closeForLayer()}>
				Duplicate…
			</button>
			<button type="button" onClick={() => menu?.closeToTrigger()}>
				Delete meal
			</button>
		</>
	);
};

const renderMenu = () =>
	render(
		<AdaptiveMenu
			renderTrigger={renderTrigger}
			sheetLabel="Actions for Dinner - Meatless"
			sheetHeader="Dinner - Meatless"
		>
			<Items />
		</AdaptiveMenu>,
	);

const trigger = () => screen.getByRole('button', { name: 'More actions' });
const item = () => screen.queryByRole('button', { name: 'Duplicate…' });
const chooseItem = (name: string) =>
	fireEvent.click(screen.getByRole('button', { name }));
const sheetProps = () => {
	const props = vi.mocked(BottomSheet).mock.lastCall?.[0];
	if (!props) throw new Error('BottomSheet was not rendered.');
	return props;
};

describe('AdaptiveMenu', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('on desktop', () => {
		// Opens or closes the menu the way Mantine's Menu reports it, as a click on the trigger or an item does.
		const setOpened = (opened: boolean) =>
			act(() => vi.mocked(Menu).mock.lastCall?.[0].onChange?.(opened));

		it('shows its items only while open', () => {
			renderMenu();
			expect(item()).toBeNull();

			setOpened(true);
			expect(item()).toBeTruthy();

			setOpened(false);
			expect(item()).toBeNull();
		});

		it('tells its trigger whether it is open', () => {
			renderMenu();
			expect(trigger().dataset.opened).toBe('false');

			setOpened(true);

			expect(trigger().dataset.opened).toBe('true');
		});

		const returnsFocus = () => vi.mocked(Menu).mock.lastCall?.[0].returnFocus;

		it('closes on Esc or a click outside with focus going back to the trigger', () => {
			renderMenu();
			setOpened(true);

			setOpened(false);

			expect(item()).toBeNull();
			expect(returnsFocus()).toBe(true);
		});

		it('closes for an item that opens a layer without sending focus back, so the layer can take it', () => {
			renderMenu();
			setOpened(true);

			chooseItem('Duplicate…');

			expect(item()).toBeNull();
			expect(returnsFocus()).toBe(false);
			expect(document.activeElement).not.toBe(trigger());
		});

		// Safari doesn't focus a button when it's clicked, so the trigger may never have had focus.
		it('closes for any other item with focus on the trigger, even if the trigger never had it', () => {
			renderMenu();
			setOpened(true);
			expect(document.activeElement).not.toBe(trigger());

			chooseItem('Delete meal');

			expect(item()).toBeNull();
			expect(document.activeElement).toBe(trigger());
		});

		it('leaves focus alone on a later close that no item caused', () => {
			renderMenu();
			setOpened(true);
			chooseItem('Delete meal');
			trigger().blur();

			setOpened(true);
			setOpened(false);

			expect(document.activeElement).not.toBe(trigger());
		});

		it("keeps the ref its trigger's caller gave it", () => {
			const callersRef = createRef<HTMLButtonElement>();
			renderTrigger.mockImplementationOnce(() => (
				<button type="button" ref={callersRef}>
					More actions
				</button>
			));

			renderMenu();

			expect(callersRef.current).toBe(trigger());
		});

		it('sends focus back again once reopened after an item that opens a layer', () => {
			renderMenu();
			setOpened(true);
			chooseItem('Duplicate…');

			setOpened(true);

			expect(returnsFocus()).toBe(true);
		});

		it("leaves opening to Mantine's target, so one click doesn't toggle the menu twice", () => {
			renderMenu();

			fireEvent.click(trigger());

			expect(item()).toBeNull();
		});
	});

	describe('on a phone', () => {
		beforeEach(() => {
			vi.mocked(useIsMobile).mockReturnValue(true);
		});

		it('opens the sheet from its trigger and marks the trigger as opening a dialog', () => {
			renderMenu();
			expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
			expect(trigger().getAttribute('aria-expanded')).toBe('false');
			expect(item()).toBeNull();

			fireEvent.click(trigger());

			expect(item()).toBeTruthy();
			expect(trigger().getAttribute('aria-expanded')).toBe('true');
			expect(trigger().dataset.opened).toBe('true');
		});

		it('closes on Cancel, with focus going back to the trigger', () => {
			renderMenu();
			fireEvent.click(trigger());

			fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

			expect(item()).toBeNull();
			expect(sheetProps().restoreFocus).toBe(true);
		});

		it('closes when the sheet asks to, such as on Esc or a tap on the dimmed page, with focus going back to the trigger', () => {
			renderMenu();
			fireEvent.click(trigger());

			act(() => sheetProps().onClose());

			expect(item()).toBeNull();
			expect(sheetProps().restoreFocus).toBe(true);
		});

		it('closes for an item that opens a layer without sending focus back, so the layer can take it', () => {
			renderMenu();
			fireEvent.click(trigger());

			chooseItem('Duplicate…');

			expect(item()).toBeNull();
			expect(sheetProps().restoreFocus).toBe(false);
			expect(document.activeElement).not.toBe(trigger());
		});

		it('closes for any other item with focus on the trigger, even if the trigger never had it', () => {
			renderMenu();
			fireEvent.click(trigger());
			expect(document.activeElement).not.toBe(trigger());

			chooseItem('Delete meal');

			expect(item()).toBeNull();
			expect(document.activeElement).toBe(trigger());
		});

		it('sends focus back again once reopened after an item that opens a layer', () => {
			renderMenu();
			fireEvent.click(trigger());
			chooseItem('Duplicate…');

			fireEvent.click(trigger());

			expect(sheetProps().restoreFocus).toBe(true);
		});
	});
});
