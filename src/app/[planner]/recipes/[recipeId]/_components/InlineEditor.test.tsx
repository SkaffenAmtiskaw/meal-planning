import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, vi } from 'vitest';

import { it } from '#test';
import { useCanWrite } from '@/app/[planner]/_components';

import { InlineEditor } from './InlineEditor';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'@/app/[planner]/_components',
	async () => await import('#mocks/@/app/[planner]/_components'),
);

const save = vi.fn();

const Editor = ({ value = 'saved' }: { value?: string }) => (
	<InlineEditor
		label="Field"
		testIdPrefix="field"
		value={value}
		save={save}
		renderField={(draft, setDraft) => (
			<input
				data-testid="field-input"
				onChange={(e) => setDraft(e.currentTarget.value)}
				value={draft}
			/>
		)}
	>
		<span data-testid="field-view">{value}</span>
	</InlineEditor>
);

const startEditing = () =>
	fireEvent.click(screen.getByTestId('field-edit-button'));

const type = (text: string) =>
	fireEvent.change(screen.getByTestId('field-input'), {
		target: { value: text },
	});

const input = () => screen.getByTestId('field-input') as HTMLInputElement;

describe('InlineEditor', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useCanWrite).mockReturnValue(true);
		save.mockResolvedValue({ ok: true, data: undefined });
	});

	it.byAccessLevels(
		'shows the edit button to members who can write',
		({ accessLevel, expect }) => {
			vi.mocked(useCanWrite).mockReturnValue(accessLevel !== 'read');
			render(<Editor />);

			expect(screen.queryByTestId('field-edit-button'))
				.atMinLevel('write')
				.toBeTruthy();
		},
	);

	it('shows the view and no save or cancel buttons until editing', () => {
		render(<Editor />);
		expect(screen.getByTestId('field-view')).toBeDefined();
		expect(screen.queryByTestId('field-input')).toBeNull();
		expect(screen.queryByTestId('field-save-button')).toBeNull();
		expect(screen.queryByTestId('field-cancel-button')).toBeNull();
	});

	it('clicking edit swaps the view for the field and the save and cancel buttons', () => {
		render(<Editor />);
		startEditing();
		expect(screen.queryByTestId('field-view')).toBeNull();
		expect(screen.getByTestId('field-save-button')).toBeDefined();
		expect(screen.getByTestId('field-cancel-button')).toBeDefined();
		expect(screen.queryByTestId('field-edit-button')).toBeNull();
	});

	it('editing starts from the current value', () => {
		const { rerender } = render(<Editor />);
		rerender(<Editor value="refreshed" />);
		startEditing();
		expect(input().value).toBe('refreshed');
	});

	it('an edit in progress survives a value change', () => {
		const { rerender } = render(<Editor />);
		startEditing();
		type('typed');
		rerender(<Editor value="refreshed" />);
		expect(input().value).toBe('typed');
	});

	it('reopening after cancel drops the cancelled edit', () => {
		render(<Editor />);
		startEditing();
		type('typed');
		fireEvent.click(screen.getByTestId('field-cancel-button'));
		expect(screen.getByTestId('field-view')).toBeDefined();
		startEditing();
		expect(input().value).toBe('saved');
	});

	it('save sends the edit and closes the field', async () => {
		render(<Editor />);
		startEditing();
		type('typed');
		fireEvent.click(screen.getByTestId('field-save-button'));

		expect(save).toHaveBeenCalledWith('typed');
		await waitFor(() => {
			expect(screen.queryByTestId('field-input')).toBeNull();
		});
	});

	it('a failed save shows the reason and keeps the edit open', async () => {
		save.mockResolvedValueOnce({ ok: false, error: 'Unauthorized' });
		render(<Editor />);
		startEditing();
		type('typed');
		fireEvent.click(screen.getByTestId('field-save-button'));

		await waitFor(() => {
			expect(screen.getByTestId('save-error').textContent).toBe('Unauthorized');
		});
		expect(input().value).toBe('typed');
	});

	it('cancel clears the reason a save failed', async () => {
		save.mockResolvedValueOnce({ ok: false, error: 'Unauthorized' });
		render(<Editor />);
		startEditing();
		fireEvent.click(screen.getByTestId('field-save-button'));
		await waitFor(() => {
			expect(screen.getByTestId('save-error')).toBeDefined();
		});

		fireEvent.click(screen.getByTestId('field-cancel-button'));
		expect(screen.queryByTestId('save-error')).toBeNull();
	});
});
