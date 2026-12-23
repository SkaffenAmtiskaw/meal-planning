import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Combobox, Pill, useCombobox } from '@mantine/core';

import { addTag } from '@/_actions/library';
import { useLayer } from '@/_hooks';
import { TAG_COLORS } from '@/_theme/colors';

import { TagCombobox } from './TagCombobox';

vi.mock('@/_theme/colors', async () => await import('#mocks/@/_theme/colors'));

vi.mock(
	'@/_actions/library',
	async () => await import('#mocks/@/_actions/library'),
);

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock('@/_utils/catchify', () => ({
	catchify: vi.fn((fn: () => Promise<unknown>) =>
		fn()
			.then((result) => [result, null])
			.catch((error) => [null, error]),
	),
}));

const defaultProps = {
	plannerId: 'planner-123',
	tags: [
		{ _id: 'tag-1', name: 'Spicy', color: 'rosewood' },
		{ _id: 'tag-2', name: 'Sweet', color: 'steel' },
	],
	value: [] as string[],
	onChange: vi.fn(),
};

const getOnOptionSubmit = () => {
	const latestCall = vi.mocked(Combobox).mock.calls.at(-1);
	return latestCall?.[0].onOptionSubmit as ((val: string) => void) | undefined;
};

describe('TagCombobox', () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it('shows empty state when no options match search', () => {
		render(<TagCombobox {...defaultProps} value={['tag-1', 'tag-2']} />);
		expect(screen.getByTestId('empty')).toBeDefined();
	});

	it('calls onChange with tag added when an option is selected', () => {
		const onChange = vi.fn();
		render(<TagCombobox {...defaultProps} onChange={onChange} />);

		const onOptionSubmit = getOnOptionSubmit();
		onOptionSubmit?.('tag-1');

		expect(onChange).toHaveBeenCalledWith(['tag-1']);
	});

	it('calls onChange with tag removed when a pill remove is clicked', () => {
		const onChange = vi.fn();
		render(
			<TagCombobox {...defaultProps} value={['tag-1']} onChange={onChange} />,
		);
		fireEvent.click(screen.getByTestId('pill-remove'));
		expect(onChange).toHaveBeenCalledWith([]);
	});

	it('calls onChange without last tag on Backspace when search is empty', () => {
		const onChange = vi.fn();
		render(
			<TagCombobox
				{...defaultProps}
				value={['tag-1', 'tag-2']}
				onChange={onChange}
			/>,
		);
		const input = screen.getByTestId('tag-input');
		fireEvent.keyDown(input, { key: 'Backspace' });
		expect(onChange).toHaveBeenCalledWith(['tag-1']);
	});

	it('opens dropdown on input focus and closes on blur', () => {
		render(<TagCombobox {...defaultProps} />);

		const comboboxResult = vi.mocked(useCombobox).mock.results[0].value;

		const input = screen.getByTestId('tag-input');
		fireEvent.focus(input);
		expect(comboboxResult.openDropdown).toHaveBeenCalled();
		fireEvent.blur(input);
		expect(comboboxResult.closeDropdown).toHaveBeenCalled();
	});

	it('does not remove tag on Backspace when search has content', () => {
		const onChange = vi.fn();
		render(
			<TagCombobox {...defaultProps} value={['tag-1']} onChange={onChange} />,
		);
		const input = screen.getByTestId('tag-input');
		fireEvent.change(input, { target: { value: 'abc' } });
		fireEvent.keyDown(input, { key: 'Backspace' });
		expect(onChange).not.toHaveBeenCalled();
	});

	it('shows create option when search does not match any tag exactly', () => {
		render(<TagCombobox {...defaultProps} />);
		const input = screen.getByTestId('tag-input');
		fireEvent.change(input, { target: { value: 'New Tag' } });
		expect(screen.getByTestId('option-__create__')).toBeDefined();
	});

	it('does not show create option when search exactly matches an existing tag', () => {
		render(<TagCombobox {...defaultProps} />);
		const input = screen.getByTestId('tag-input');
		fireEvent.change(input, { target: { value: 'Spicy' } });
		expect(screen.queryByTestId('option-__create__')).toBeNull();
	});

	it('creates a new tag and adds it to selection on __create__ submit', async () => {
		const onChange = vi.fn();
		const newTag = { _id: 'tag-3', name: 'Umami', color: 'fern' as const };
		vi.mocked(addTag).mockResolvedValueOnce({
			ok: true as const,
			data: newTag,
		});

		render(<TagCombobox {...defaultProps} onChange={onChange} />);
		const input = screen.getByTestId('tag-input');
		fireEvent.change(input, { target: { value: 'Umami' } });

		const onOptionSubmit = getOnOptionSubmit();
		await act(async () => {
			onOptionSubmit?.('__create__');
		});

		expect(addTag).toHaveBeenCalledWith({
			plannerId: 'planner-123',
			name: 'Umami',
		});
		expect(onChange).toHaveBeenCalledWith(['tag-3']);
	});

	it('offers a tag that arrives in new tags', () => {
		const { rerender } = render(<TagCombobox {...defaultProps} />);

		rerender(
			<TagCombobox
				{...defaultProps}
				tags={[
					...defaultProps.tags,
					{ _id: 'tag-3', name: 'Zesty', color: 'rosewood' },
				]}
			/>,
		);

		expect(screen.getByTestId('option-tag-3')).toBeDefined();
	});

	it('shows a pill for a selected tag once tags includes it', () => {
		const { rerender } = render(
			<TagCombobox {...defaultProps} value={['tag-3']} />,
		);
		expect(screen.queryByText('Zesty')).toBeNull();

		rerender(
			<TagCombobox
				{...defaultProps}
				value={['tag-3']}
				tags={[
					...defaultProps.tags,
					{ _id: 'tag-3', name: 'Zesty', color: 'rosewood' },
				]}
			/>,
		);

		expect(screen.getByText('Zesty')).toBeDefined();
	});

	it('shows error message when addTag returns an error result', async () => {
		vi.mocked(addTag).mockResolvedValueOnce({
			ok: false as const,
			error: 'Unauthorized',
		});

		render(<TagCombobox {...defaultProps} />);
		const input = screen.getByTestId('tag-input');
		fireEvent.change(input, { target: { value: 'Fail' } });

		const onOptionSubmit = getOnOptionSubmit();
		await act(async () => {
			onOptionSubmit?.('__create__');
		});

		expect(screen.getByTestId('tag-create-error')).toBeDefined();
	});

	it('shows error message when addTag throws unexpectedly', async () => {
		vi.mocked(addTag).mockRejectedValueOnce(new Error('Network failure'));

		render(<TagCombobox {...defaultProps} />);
		const input = screen.getByTestId('tag-input');
		fireEvent.change(input, { target: { value: 'Fail' } });

		const onOptionSubmit = getOnOptionSubmit();
		await act(async () => {
			onOptionSubmit?.('__create__');
		});

		expect(screen.getByTestId('tag-create-error')).toBeDefined();
	});

	it('joins the list of open layers while its list is open, and closes when the list closes it', () => {
		const closeDropdown = vi.fn();
		const combobox = vi.mocked(useCombobox)();
		vi.mocked(useCombobox).mockReturnValue({
			...combobox,
			dropdownOpened: true,
			closeDropdown,
		});

		render(<TagCombobox {...defaultProps} />);

		const options = vi.mocked(useLayer).mock.lastCall?.[0];
		expect(options?.opened).toBe(true);
		expect(vi.mocked(Combobox).mock.lastCall?.[0]).toMatchObject({
			closeOnEscape: false,
			closeOnClickOutside: true,
			zIndex: 200,
			onDismiss: options?.onClose,
		});
		act(() => options?.onClose());
		expect(closeDropdown).toHaveBeenCalled();
	});

	it('passes TAG_COLORS style for known tag colors', () => {
		render(
			<TagCombobox
				{...defaultProps}
				tags={[{ _id: 'tag-fern', name: 'Fern', color: 'fern' }]}
				value={['tag-fern']}
			/>,
		);
		expect(Pill).toHaveBeenCalledWith(
			expect.objectContaining({
				style: expect.objectContaining({
					backgroundColor: TAG_COLORS.fern.bg,
					color: TAG_COLORS.fern.text,
					border: `1px solid ${TAG_COLORS.fern.border}`,
				}),
			}),
			undefined,
		);
	});

	it('passes fallback background style for unknown color', () => {
		render(
			<TagCombobox
				{...defaultProps}
				tags={[{ _id: 'tag-x', name: 'Custom', color: 'turquoise' }]}
				value={['tag-x']}
			/>,
		);
		expect(Pill).toHaveBeenCalledWith(
			expect.objectContaining({
				style: expect.objectContaining({
					backgroundColor: 'turquoise',
				}),
			}),
			undefined,
		);
	});
});
