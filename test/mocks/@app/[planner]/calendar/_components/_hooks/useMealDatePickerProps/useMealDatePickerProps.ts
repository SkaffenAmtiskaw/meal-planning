/**
 * Shared mock for #calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps.
 *
 * Usage in a test file:
 *   vi.mock('#calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps', async () =>
 *     await import('#mocks/@app/[planner]/calendar/_components/_hooks/useMealDatePickerProps/useMealDatePickerProps')
 *   );
 *
 * It returns only the title it's given, so a picker's test can check which
 * title it asked for.
 */

import { vi } from 'vitest';

export const useMealDatePickerProps = vi.fn(
	(title: string, _mealDate: string) => ({ title }),
);
