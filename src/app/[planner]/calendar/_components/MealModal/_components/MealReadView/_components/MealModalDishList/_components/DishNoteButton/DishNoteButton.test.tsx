import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ButtonHTMLAttributes } from 'react';

import { PillButton } from '@/_components';

import { DishNoteButton } from './DishNoteButton';

vi.mock('@/_components', () => ({
	PillButton: vi.fn(
		({
			variant: _variant,
			...props
		}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string }) => (
			<button type="button" {...props} />
		),
	),
}));

const onClick = vi.fn();

describe('DishNoteButton', () => {
	it.each([
		{ hasNote: true, label: 'Edit note', variant: 'outline' },
		{ hasNote: false, label: 'Add note', variant: 'dashed' },
	])('reads "$label" with a $variant outline and opens the note', ({
		hasNote,
		label,
		variant,
	}) => {
		onClick.mockClear();
		render(<DishNoteButton hasNote={hasNote} onClick={onClick} />);

		fireEvent.click(screen.getByRole('button', { name: label }));

		expect(vi.mocked(PillButton).mock.lastCall?.[0].variant).toBe(variant);
		expect(onClick).toHaveBeenCalledTimes(1);
	});
});
