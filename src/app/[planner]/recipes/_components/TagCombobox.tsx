'use client';

import { useState } from 'react';

import { Combobox, Pill, PillsInput, Text, useCombobox } from '@mantine/core';

import { addTag } from '@/_actions/library';
import { LayerProvider, useLayer } from '@/_hooks';
import { TAG_COLORS } from '@/_theme/colors';
import type { TagColor } from '@/_theme/types';
import { catchify } from '@/_utils/catchify';

import type { TagOption } from './types';

interface Props {
	plannerId: string;
	tags: TagOption[];
	value: string[];
	onChange: (value: string[]) => void;
	label?: string;
}

export const TagCombobox = ({
	plannerId,
	tags,
	value,
	onChange,
	label,
}: Props) => {
	const [search, setSearch] = useState('');
	const [createError, setCreateError] = useState<string | null>(null);

	const getPillStyle = (color: string) => {
		const tagColor = TAG_COLORS[color as TagColor];
		if (tagColor) {
			return {
				backgroundColor: tagColor.bg,
				color: tagColor.text,
				border: `1px solid ${tagColor.border}`,
			};
		}
		return { backgroundColor: color };
	};

	const combobox = useCombobox({
		onDropdownClose: () => combobox.resetSelectedOption(),
		onDropdownOpen: () => combobox.updateSelectedOptionIndex('active'),
	});
	const layer = useLayer({
		opened: combobox.dropdownOpened,
		onClose: () => combobox.closeDropdown(),
	});

	const selectedTags = tags.filter((t) => value.includes(t._id));
	const filteredOptions = tags.filter(
		(t) =>
			!value.includes(t._id) &&
			t.name.toLowerCase().includes(search.toLowerCase().trim()),
	);

	const exactMatch = tags.some(
		(t) => t.name.toLowerCase() === search.toLowerCase().trim(),
	);
	const showCreate = search.trim().length > 0 && !exactMatch;

	const handleSelect = (tagId: string) => {
		onChange([...value, tagId]);
		setSearch('');
		combobox.closeDropdown();
	};

	const handleCreate = async () => {
		const name = search.trim();
		const [result, error] = await catchify(() => addTag({ plannerId, name }));
		if (error || !result) {
			setCreateError('Failed to create tag');
			return;
		}
		if (!result.ok) {
			setCreateError(result.error);
			return;
		}
		onChange([...value, result.data._id]);
		setSearch('');
		combobox.closeDropdown();
		setCreateError(null);
	};

	const handleRemove = (tagId: string) => {
		onChange(value.filter((id) => id !== tagId));
	};

	const pills = selectedTags.map((tag) => (
		<Pill
			key={tag._id}
			withRemoveButton
			onRemove={() => handleRemove(tag._id)}
			style={getPillStyle(tag.color)}
		>
			{tag.name}
		</Pill>
	));

	return (
		<>
			<Combobox
				{...layer.props}
				onDismiss={layer.close}
				store={combobox}
				onOptionSubmit={(val) => {
					if (val === '__create__') {
						handleCreate();
					} else {
						handleSelect(val);
					}
				}}
			>
				<Combobox.DropdownTarget>
					<PillsInput label={label} onClick={() => combobox.openDropdown()}>
						<Pill.Group>
							{pills}
							<Combobox.EventsTarget>
								<PillsInput.Field
									data-testid="tag-input"
									value={search}
									placeholder="Search or create tags"
									onChange={(e) => {
										setSearch(e.currentTarget.value);
										combobox.openDropdown();
										combobox.updateSelectedOptionIndex();
									}}
									onFocus={() => combobox.openDropdown()}
									onBlur={() => combobox.closeDropdown()}
									onKeyDown={(e) => {
										if (
											e.key === 'Backspace' &&
											search.length === 0 &&
											value.length > 0
										) {
											onChange(value.slice(0, -1));
										}
									}}
								/>
							</Combobox.EventsTarget>
						</Pill.Group>
					</PillsInput>
				</Combobox.DropdownTarget>

				<Combobox.Dropdown>
					<LayerProvider value={layer}>
						<Combobox.Options>
							{showCreate && (
								<Combobox.Option value="__create__">
									+ Create &ldquo;{search.trim()}&rdquo;
								</Combobox.Option>
							)}
							{filteredOptions.length > 0
								? filteredOptions.map((tag) => (
										<Combobox.Option key={tag._id} value={tag._id}>
											{tag.name}
										</Combobox.Option>
									))
								: !showCreate && (
										<Combobox.Empty data-testid="empty">
											No tags found
										</Combobox.Empty>
									)}
						</Combobox.Options>
					</LayerProvider>
				</Combobox.Dropdown>
			</Combobox>
			{createError && (
				<Text c="red" data-testid="tag-create-error" size="xs">
					{createError}
				</Text>
			)}
		</>
	);
};
