import { vi } from 'vitest';

import { useWindowEvent } from '@mantine/hooks';

/**
 * Runs the latest window listener for an event's type, as the window would. For
 * a test that mocks `@mantine/hooks`, whose `useWindowEvent` listens to nothing.
 */
export const runWindowListener = (event: Event) => {
	const listener = vi
		.mocked(useWindowEvent)
		.mock.calls.filter(([type]) => type === event.type)
		.at(-1)?.[1] as ((event: Event) => void) | undefined;
	listener?.call(window, event);
};
