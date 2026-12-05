'use client';

import { Group } from '@mantine/core';

import { updateRecipeTags } from '@/_actions/library';
import type { TagColor } from '@/_theme/types';
import { byId } from '@/_utils/byId';
import { Tag } from '@/app/[planner]/_components/Tag/Tag';

import { InlineEditor } from './InlineEditor';

import { TagCombobox } from '../../_components/TagCombobox';
import type { TagOption } from '../../_components/types';

type Props = {
	plannerId: string;
	recipeId: string;
	tagIds: string[];
	availableTags: TagOption[];
};

export const InlineTagsEditor = ({
	plannerId,
	recipeId,
	tagIds,
	availableTags,
}: Props) => {
	const selectedTags = tagIds
		.map((id) => availableTags.find(byId(id)))
		.filter((t): t is TagOption => t !== undefined);

	return (
		<InlineEditor
			label="Tags"
			testIdPrefix="tags"
			value={tagIds}
			save={(draft) => updateRecipeTags({ plannerId, recipeId, tags: draft })}
			renderField={(draft, setDraft) => (
				<TagCombobox
					plannerId={plannerId}
					tags={availableTags}
					value={draft}
					onChange={setDraft}
				/>
			)}
		>
			<Group gap="xs" data-testid="tags">
				{selectedTags.map((tag) => (
					<Tag key={tag._id} color={tag.color as TagColor}>
						{tag.name}
					</Tag>
				))}
			</Group>
		</InlineEditor>
	);
};
