/**
 * Stands in for `DatePickerPopover` when a test mocks `@/_components`, so a
 * caller's test reads the props it gives the picker from
 * `vi.mocked(DatePickerPopover).mock.lastCall` rather than opening it.
 *
 * Usage in a test file:
 *   vi.mock('@/_components', async () => await import('#mocks/@/_components/DatePickerPopover'));
 */

import { vi } from 'vitest';

import type { DatePickerPopoverProps } from '@/_components';

export const DatePickerPopover = vi.fn(
	(_props: DatePickerPopoverProps) => null,
);
