import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useEscapeLayer, useOutsideClickLayer } from '@/_hooks';
import type { ActionResult } from '@/_utils/actionResult';

import { DishNoteEditor } from './DishNoteEditor';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@mantine/form', async () => await import('#mocks/@mantine/form'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const save = vi.fn<(note: string) => Promise<ActionResult>>();
const onCancel = vi.fn();
const onSaved = vi.fn();

const renderEditor = () =>
	render(
		<DishNoteEditor
			label="Note for Refried Beans"
			note="Two cans of pintos."
			save={save}
			onCancel={onCancel}
			onSaved={onSaved}
		/>,
	);

const box = () =>
	screen.getByRole('textbox', { name: 'Note for Refried Beans' });
const pressEsc = () =>
	act(() => vi.mocked(useEscapeLayer).mock.lastCall?.[1]?.());

// A save that stays running until the test resolves it.
const pendingSave = () => {
	let finish: (result: ActionResult) => void = () => {};
	save.mockImplementationOnce(
		() =>
			new Promise((resolve) => {
				finish = resolve;
			}),
	);
	return (result: ActionResult) => act(async () => finish(result));
};

describe('DishNoteEditor', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		save.mockResolvedValue({ ok: true, data: undefined });
	});

	it('holds off the modal closing on Esc or a click outside while open', () => {
		renderEditor();

		expect(useEscapeLayer).toHaveBeenLastCalledWith(true, expect.any(Function));
		expect(useOutsideClickLayer).toHaveBeenLastCalledWith(true);
	});

	it('starts from the note, or empty for a dish with no note', () => {
		const { rerender } = renderEditor();
		expect(box()).toHaveProperty('value', 'Two cans of pintos.');

		rerender(
			<DishNoteEditor
				label="Note for Refried Beans"
				note={undefined}
				save={save}
				onCancel={onCancel}
				onSaved={onSaved}
			/>,
		);
		expect(box()).toHaveProperty('value', '');
	});

	it('puts the cursor after the note, so typing adds to it', () => {
		renderEditor();

		expect(box()).toHaveProperty(
			'selectionStart',
			'Two cans of pintos.'.length,
		);
	});

	it('cancels on Cancel', () => {
		renderEditor();

		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onCancel).toHaveBeenCalledOnce();
	});

	it('cancels on Esc', () => {
		renderEditor();

		pressEsc();

		expect(onCancel).toHaveBeenCalledOnce();
	});

	it('saves the typed note and calls onSaved once it succeeds', async () => {
		renderEditor();

		fireEvent.change(box(), { target: { value: 'Two cans, rinsed.' } });
		await act(async () => {
			fireEvent.click(screen.getByRole('button', { name: 'Save note' }));
		});

		expect(save).toHaveBeenCalledWith('Two cans, rinsed.');
		expect(onSaved).toHaveBeenCalledOnce();
	});

	it('ignores Esc and Cancel while a save is running', async () => {
		const finish = pendingSave();
		renderEditor();

		fireEvent.click(screen.getByRole('button', { name: 'Save note' }));
		pressEsc();
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(onCancel).not.toHaveBeenCalled();
		await finish({ ok: true, data: undefined });
	});

	it('shows why a save failed and stays open', async () => {
		save.mockResolvedValueOnce({ ok: false, error: 'Dish not found' });
		renderEditor();

		await act(async () => {
			fireEvent.click(screen.getByRole('button', { name: 'Save note' }));
		});

		expect(screen.getByRole('alert').textContent).toBe('Dish not found');
		expect(onSaved).not.toHaveBeenCalled();
	});
});
