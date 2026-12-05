import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { updateRecipeNotes } from '@/_actions/library';
import { useCanWrite } from '@/app/[planner]/_components';

import { InlineNotesEditor } from './InlineNotesEditor';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

vi.mock(
	'@/_actions/library',
	async () => await import('#mocks/@/_actions/library'),
);

const defaultProps = {
	plannerId: 'planner-1',
	recipeId: 'recipe-1',
	notes: 'Best served at midnight',
};

describe('InlineNotesEditor', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCanWrite).mockReturnValue(true);
	});

	it('editing starts empty when there are no notes', () => {
		render(<InlineNotesEditor {...defaultProps} notes={undefined} />);
		fireEvent.click(screen.getByTestId('notes-edit-button'));
		const textarea = screen.getByTestId(
			'notes-textarea',
		) as HTMLTextAreaElement;
		expect(textarea.value).toBe('');
	});

	it('save calls updateRecipeNotes with the edited notes', () => {
		render(<InlineNotesEditor {...defaultProps} />);
		fireEvent.click(screen.getByTestId('notes-edit-button'));
		fireEvent.change(screen.getByTestId('notes-textarea'), {
			target: { value: 'Updated notes' },
		});
		fireEvent.click(screen.getByTestId('notes-save-button'));

		expect(updateRecipeNotes).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			recipeId: 'recipe-1',
			notes: 'Updated notes',
		});
	});
});
