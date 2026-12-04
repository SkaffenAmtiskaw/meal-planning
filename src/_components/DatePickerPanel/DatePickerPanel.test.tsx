import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DatePickerPanel } from './DatePickerPanel';

import { DatePickerGrid } from '../DatePickerGrid';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('../DatePickerGrid', () => ({
	DatePickerGrid: vi.fn(() => <div data-testid="grid" />),
}));
vi.mock('./_components/TodayFooter/TodayFooter', () => ({
	TodayFooter: vi.fn(() => <div data-testid="today-footer" />),
}));
vi.mock('./_components/DateShortcutCards/DateShortcutCards', () => ({
	DateShortcutCards: vi.fn(() => <div data-testid="shortcut-cards" />),
}));

const SHORTCUTS = [{ label: 'Next day', date: '2026-11-30' }];

// Whether the grid was told to focus its selected day when the picker opens.
const gridFocusesSelected = () =>
	vi.mocked(DatePickerGrid).mock.lastCall?.[0].autoFocusSelected;

describe('DatePickerPanel', () => {
	it('lays out the cards, divider, grid, hint and Today footer in that order', () => {
		const { container } = render(
			<DatePickerPanel
				value={null}
				onChange={vi.fn()}
				shortcuts={SHORTCUTS}
				hint="Dots mark days that already have meals."
				withTodayFooter
			/>,
		);

		const parts = [
			screen.getByTestId('shortcut-cards'),
			screen.getByRole('separator'),
			screen.getByTestId('grid'),
			screen.getByText('Dots mark days that already have meals.'),
			screen.getByTestId('today-footer'),
		];
		const all = [...(container.querySelectorAll('*') as NodeListOf<Element>)];
		const positions = parts.map((part) => all.indexOf(part));
		expect(positions).toEqual([...positions].sort((a, b) => a - b));
	});

	it('leaves out every optional part by default', () => {
		render(<DatePickerPanel value={null} onChange={vi.fn()} />);

		expect(screen.queryByTestId('shortcut-cards')).toBeNull();
		expect(screen.queryByRole('separator')).toBeNull();
		expect(screen.queryByTestId('today-footer')).toBeNull();
	});

	it('focuses the selected day first when there are no cards', () => {
		render(<DatePickerPanel value="2026-11-29" onChange={vi.fn()} />);

		expect(gridFocusesSelected()).toBe(true);
	});

	it('leaves first focus to the cards when there are some', () => {
		render(
			<DatePickerPanel
				value="2026-11-29"
				onChange={vi.fn()}
				shortcuts={SHORTCUTS}
			/>,
		);

		expect(gridFocusesSelected()).toBe(false);
	});
});
