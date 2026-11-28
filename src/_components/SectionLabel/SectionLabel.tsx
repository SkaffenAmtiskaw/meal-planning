import type { ReactNode } from 'react';

import { Text } from '@mantine/core';

export const SectionLabel = ({ children }: { children: ReactNode }) => (
	<Text size="xs" fw={700} tt="uppercase" lts="0.08em" c="var(--text-muted)">
		{children}
	</Text>
);
