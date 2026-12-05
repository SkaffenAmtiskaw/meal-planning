'use client';

import { useState } from 'react';

import { Button, Group, Stack, Textarea, TextInput } from '@mantine/core';
import { schemaResolver, useForm } from '@mantine/form';

import { addBookmark, editBookmark } from '@/_actions/library';
import { zBookmarkInput } from '@/_actions/library/bookmarkInput';
import { FormFeedbackAlert, SubmitButton } from '@/_components';
import { useFormFeedback } from '@/_hooks';
import type { BookmarkInterface } from '@/_models/types';

import { TagCombobox } from '../TagCombobox';
import type { TagOption } from '../types';

// Tags are controlled via useState and plannerId comes from props; both are merged in handleSubmit.
const zFormFields = zBookmarkInput.omit({ tags: true, plannerId: true });

type Props = {
	plannerId: string;
	tags: TagOption[];
	item?: BookmarkInterface;
	onCancel: () => void;
	onSuccess: () => void;
};

export const BookmarkForm = ({
	item,
	plannerId,
	tags,
	onCancel,
	onSuccess,
}: Props) => {
	const [selectedTags, setSelectedTags] = useState<string[]>(item?.tags ?? []);

	const { status, countdown, errorMessage, wrap } = useFormFeedback();

	const form = useForm({
		mode: 'uncontrolled',
		validate: schemaResolver(zFormFields),
		initialValues: {
			name: item?.name ?? '',
			url: item?.url ?? '',
			notes: item?.notes ?? '',
		},
	});

	const handleSubmit = form.onSubmit(
		wrap(async (values) => {
			const payload = { ...values, tags: selectedTags, plannerId };

			if (item) {
				return editBookmark({ ...payload, _id: item._id });
			}

			return addBookmark(payload);
		}, onSuccess),
	);

	return (
		<form onSubmit={handleSubmit} data-testid="bookmark-form">
			<Stack>
				<FormFeedbackAlert errorMessage={errorMessage} />
				<TextInput
					label="Name"
					key={form.key('name')}
					withAsterisk
					{...form.getInputProps('name')}
				/>
				<TextInput
					label="URL"
					key={form.key('url')}
					withAsterisk
					{...form.getInputProps('url')}
				/>
				<Textarea
					label="Notes"
					key={form.key('notes')}
					{...form.getInputProps('notes')}
				/>
				<TagCombobox
					label="Tags"
					plannerId={plannerId}
					tags={tags}
					value={selectedTags}
					onChange={setSelectedTags}
				/>
				<Group justify="flex-end">
					<Button variant="subtle" onClick={onCancel}>
						Cancel
					</Button>
					<SubmitButton
						status={status}
						countdown={countdown}
						label={item ? 'Save' : 'Add Bookmark'}
					/>
				</Group>
			</Stack>
		</form>
	);
};
