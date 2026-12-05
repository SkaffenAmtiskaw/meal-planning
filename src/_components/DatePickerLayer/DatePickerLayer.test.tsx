import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DatePickerLayer } from './DatePickerLayer';

import { AdaptivePopover } from '../AdaptivePopover';
import type { AdaptivePopoverNaming } from '../AdaptivePopover';

vi.mock('../AdaptivePopover', () => ({
	AdaptivePopover: vi.fn(
		({
			onClose,
			children,
		}: {
			onClose: () => void;
			children: React.ReactNode;
		}) => (
			<div>
				<button type="button" onClick={onClose}>
					Dismiss
				</button>
				{children}
			</div>
		),
	),
}));

vi.mock('../DatePickerPanel', () => ({
	DatePickerPanel: vi.fn(
		({ onChange }: { onChange: (date: string) => void }) => (
			<input
				type="date"
				data-testid="date-picker-panel"
				onChange={(event) => onChange(event.target.value)}
			/>
		),
	),
}));

const onChange = vi.fn();
const onClose = vi.fn();

function renderLayer(
	naming: AdaptivePopoverNaming = { name: 'Date', sheetTitle: 'Jump to date' },
	restoreFocus?: boolean,
) {
	return render(
		<DatePickerLayer
			opened
			onClose={onClose}
			restoreFocus={restoreFocus}
			anchor={<button type="button">Open</button>}
			value="2024-06-15"
			onChange={onChange}
			{...naming}
		/>,
	);
}

const popoverProps = () => vi.mocked(AdaptivePopover).mock.lastCall?.[0];

describe('DatePickerLayer', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('reports the picked date, then closes', () => {
		renderLayer();

		fireEvent.change(screen.getByTestId('date-picker-panel'), {
			target: { value: '2024-07-20' },
		});

		expect(onChange).toHaveBeenCalledWith('2024-07-20');
		expect(onClose).toHaveBeenCalledTimes(1);
		expect(onChange.mock.invocationCallOrder[0]).toBeLessThan(
			onClose.mock.invocationCallOrder[0] ?? 0,
		);
	});

	it('closes when the popover or sheet asks to, such as on Esc or a click outside', () => {
		renderLayer();

		fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

		expect(onClose).toHaveBeenCalledTimes(1);
		expect(onChange).not.toHaveBeenCalled();
	});

	it('leaves focus where it is on close when told to', () => {
		renderLayer(undefined, false);

		expect(popoverProps()).toMatchObject({ restoreFocus: false });
	});

	it('names the picker by its title', () => {
		renderLayer({ title: 'Move to' });

		expect(popoverProps()).toMatchObject({ title: 'Move to' });
		expect(popoverProps()).not.toHaveProperty('name');
	});

	it("names an untitled picker by its caller's name, with the sheet's own title", () => {
		renderLayer();

		expect(popoverProps()).toMatchObject({
			name: 'Date',
			sheetTitle: 'Jump to date',
		});
		expect(popoverProps()).not.toHaveProperty('title');
	});
});
