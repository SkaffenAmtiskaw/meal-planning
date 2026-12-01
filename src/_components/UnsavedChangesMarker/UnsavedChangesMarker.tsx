import { ColorSwatch, Group, Text } from '@mantine/core';

// Sits beside a form's buttons while it holds edits that aren't saved yet.
export const UnsavedChangesMarker = () => (
	<Group gap={8} wrap="nowrap">
		<ColorSwatch
			color="var(--mantine-color-ember-5)"
			size={8}
			withShadow={false}
			aria-hidden
		/>
		<Text size="sm" c="var(--text-muted)">
			Unsaved changes
		</Text>
	</Group>
);
