import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DatePickerPopover } from './DatePickerPopover';

vi.mock('../DatePickerLayer', () => ({
	DatePickerLayer: vi.fn(
		({
			opened,
			onClose,
			anchor,
		}: {
			opened: boolean;
			onClose: () => void;
			anchor: React.ReactNode;
		}) => (
			<>
				{anchor}
				{opened && (
					<div data-testid="picker">
						<button type="button" onClick={onClose}>
							Dismiss
						</button>
					</div>
				)}
			</>
		),
	),
}));

function renderPopover() {
	return render(
		<DatePickerPopover
			value="2024-06-15"
			onChange={vi.fn()}
			name="Date"
			sheetTitle="Jump to date"
			renderTrigger={({ opened, onClick }) => (
				<button type="button" data-opened={String(opened)} onClick={onClick}>
					Open
				</button>
			)}
		/>,
	);
}

const trigger = () => screen.getByRole('button', { name: 'Open' });

describe('DatePickerPopover', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('opens the picker when the trigger is clicked, and tells the trigger', () => {
		renderPopover();
		expect(screen.queryByTestId('picker')).toBeNull();
		expect(trigger().getAttribute('data-opened')).toBe('false');

		fireEvent.click(trigger());

		expect(screen.getByTestId('picker')).toBeDefined();
		expect(trigger().getAttribute('data-opened')).toBe('true');
	});

	it('closes the picker when the trigger is clicked again', () => {
		renderPopover();

		fireEvent.click(trigger());
		fireEvent.click(trigger());

		expect(screen.queryByTestId('picker')).toBeNull();
	});

	it('closes when the picker asks to, such as after a pick or on Esc', () => {
		renderPopover();
		fireEvent.click(trigger());

		fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

		expect(screen.queryByTestId('picker')).toBeNull();
	});

	it('tells screen readers its trigger opens a dialog, and whether it is open', () => {
		renderPopover();
		expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
		expect(trigger().getAttribute('aria-expanded')).toBe('false');

		fireEvent.click(trigger());

		expect(trigger().getAttribute('aria-expanded')).toBe('true');
	});
});
