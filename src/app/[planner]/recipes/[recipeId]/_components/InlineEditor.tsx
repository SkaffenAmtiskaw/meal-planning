'use client';

import { type ReactNode, useState } from 'react';

import { ActionIcon, Group, Stack, Text } from '@mantine/core';
import { IconCheck, IconPencil, IconX } from '@tabler/icons-react';

import { useAsyncStatus, useEditMode } from '@/_hooks';
import type { ActionResult } from '@/_utils/actionResult';
import { useCanWrite } from '@/app/[planner]/_components';

type Props<T> = {
	label: string;
	// Starts each button's test id, such as "tags" for "tags-edit-button".
	testIdPrefix: string;
	value: T;
	save: (draft: T) => Promise<ActionResult>;
	renderField: (draft: T, setDraft: (draft: T) => void) => ReactNode;
	// What shows when not editing.
	children: ReactNode;
};

/**
 * Edits one field of a recipe in place, behind a pencil that members who
 * can't write don't see. A failed save leaves it open with the edit and the
 * reason under the header.
 */
export const InlineEditor = <T,>({
	label,
	testIdPrefix,
	value,
	save,
	renderField,
	children,
}: Props<T>) => {
	const canWrite = useCanWrite();
	const [editing, { enterEditing, exitEditing }] = useEditMode();
	const { status, error, run, reset } = useAsyncStatus();
	const saving = status === 'loading';
	// The edit in progress. View mode draws from `value`, so a server refresh
	// shows there, and each edit starts from the value as it is then.
	const [draft, setDraft] = useState(value);

	const handleEdit = () => {
		setDraft(value);
		enterEditing();
	};

	const handleSave = () => run(() => save(draft), exitEditing);

	const handleCancel = () => {
		exitEditing();
		reset();
	};

	return (
		<Stack gap={4}>
			<Group gap="xs" align="center">
				<Text fw={600} size="sm">
					{label}
				</Text>
				{canWrite && !editing && (
					<ActionIcon
						data-testid={`${testIdPrefix}-edit-button`}
						onClick={handleEdit}
						size="xs"
						variant="subtle"
					>
						<IconPencil size={14} />
					</ActionIcon>
				)}
				{editing && (
					<>
						<ActionIcon
							data-testid={`${testIdPrefix}-save-button`}
							disabled={saving}
							onClick={handleSave}
							size="xs"
							variant="subtle"
						>
							<IconCheck size={14} />
						</ActionIcon>
						<ActionIcon
							data-testid={`${testIdPrefix}-cancel-button`}
							disabled={saving}
							onClick={handleCancel}
							size="xs"
							variant="subtle"
						>
							<IconX size={14} />
						</ActionIcon>
					</>
				)}
			</Group>
			{error && (
				<Text c="red" data-testid="save-error" size="xs">
					{error}
				</Text>
			)}
			{editing ? renderField(draft, setDraft) : children}
		</Stack>
	);
};
