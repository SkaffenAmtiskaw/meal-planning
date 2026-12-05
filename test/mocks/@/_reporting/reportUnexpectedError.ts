/**
 * Shared mock for @/_reporting/reportUnexpectedError.
 *
 * Usage in a test file:
 *   vi.mock('@/_reporting/reportUnexpectedError', async () => await import('#mocks/@/_reporting/reportUnexpectedError'));
 *
 * Assert with `expect(reportUnexpectedError).toHaveBeenCalledWith(error)` for any caught error,
 * expected or not: which errors are left out is reportUnexpectedError's own test.
 */

import { vi } from 'vitest';

export const reportUnexpectedError = vi.fn(async (_error: unknown) => {});
