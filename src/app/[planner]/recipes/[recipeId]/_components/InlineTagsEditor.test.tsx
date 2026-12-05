import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { updateRecipeTags } from '@/_actions/library';
import { useCanWrite } from '@/app/[planner]/_components';

import { InlineTagsEditor } from './InlineTagsEditor';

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

vi.mock(
	'@/app/[planner]/_components/Tag/Tag',
	async () => await import('#mocks/@/app/[planner]/_components/Tag/Tag'),
);

let capturedOnChange: ((value: string[]) => void) | undefined;

vi.mock('../../_components/TagCombobox', () => ({
	TagCombobox: vi.fn(({ value, onChange }) => {
		capturedOnChange = onChange;
		return <div data-testid="tag-combobox" data-value={value.join(',')} />;
	}),
}));

const defaultProps = {
	plannerId: 'planner-1',
	recipeId: 'recipe-1',
	tagIds: ['tag-1'],
	availableTags: [
		{ _id: 'tag-1', name: 'Spicy', color: 'tangerine' },
		{ _id: 'tag-2', name: 'Sweet', color: 'steel' },
	],
};

describe('InlineTagsEditor', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		capturedOnChange = undefined;
		vi.mocked(useCanWrite).mockReturnValue(true);
	});

	it('shows a pill for each of the recipe tags', () => {
		render(<InlineTagsEditor {...defaultProps} tagIds={['tag-2']} />);
		expect(screen.getByText('Sweet')).toBeDefined();
		expect(screen.queryByText('Spicy')).toBeNull();
	});

	it('does not render a pill for an unknown tag id', () => {
		render(<InlineTagsEditor {...defaultProps} tagIds={['unknown-id']} />);
		expect(screen.getByTestId('tags').children).toHaveLength(0);
	});

	it('save calls updateRecipeTags with the edited tags', () => {
		render(<InlineTagsEditor {...defaultProps} />);
		fireEvent.click(screen.getByTestId('tags-edit-button'));
		act(() => {
			capturedOnChange?.(['tag-1', 'tag-2']);
		});
		fireEvent.click(screen.getByTestId('tags-save-button'));

		expect(updateRecipeTags).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			recipeId: 'recipe-1',
			tags: ['tag-1', 'tag-2'],
		});
	});
});
