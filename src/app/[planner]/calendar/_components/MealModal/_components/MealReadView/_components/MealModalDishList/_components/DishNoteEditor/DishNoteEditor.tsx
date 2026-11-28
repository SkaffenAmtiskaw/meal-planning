'use client';

import { useEffect, useRef } from 'react';

import { Button, Group, Stack, Textarea } from '@mantine/core';
import { useForm } from '@mantine/form';

import { useAsyncStatus, useEscapeLayer, useOutsideClickLayer } from '@/_hooks';
import type { ActionResult } from '@/_utils/actionResult';

type Props = {
	// Names the box for screen readers, such as "Note for Refried Beans".
	label: string;
	note: string | undefined;
	save: (note: string) => Promise<ActionResult>;
	onCancel: () => void;
	onSaved: () => void;
};

/**
 * Edits one note in place. It closes only through its callbacks, and a failed
 * save leaves it open with the typed text and the reason under the box.
 */
export const DishNoteEditor = ({
	label,
	note,
	save,
	onCancel,
	onSaved,
}: Props) => {
	const form = useForm({
		mode: 'uncontrolled',
		initialValues: { note: note ?? '' },
	});
	const { status, error, run } = useAsyncStatus();
	const saving = status === 'loading';

	// A save already sent can't be called back, so Cancel waits for it.
	const cancel = () => {
		if (!saving) {
			onCancel();
		}
	};
	useEscapeLayer(true, cancel);
	useOutsideClickLayer(true);

	// A focused textarea starts with the cursor before its text, so typing would go in front of the note.
	const boxRef = useRef<HTMLTextAreaElement>(null);
	useEffect(() => {
		const box = boxRef.current;
		box?.setSelectionRange(box.value.length, box.value.length);
	}, []);

	return (
		<form
			onSubmit={form.onSubmit((values) =>
				run(() => save(values.note), onSaved),
			)}
		>
			<Stack gap="xs">
				<Textarea
					key={form.key('note')}
					{...form.getInputProps('note')}
					ref={boxRef}
					aria-label={label}
					autosize
					minRows={3}
					autoFocus
					error={error}
					// Focus stays on Save note, so the reason a save failed is announced as it appears.
					errorProps={{ role: 'alert' }}
				/>
				<Group justify="flex-end" gap="xs">
					<Button variant="subtle" onClick={cancel} disabled={saving}>
						Cancel
					</Button>
					<Button type="submit" variant="cta" loading={saving}>
						Save note
					</Button>
				</Group>
			</Stack>
		</form>
	);
};
