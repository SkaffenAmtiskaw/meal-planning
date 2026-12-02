/**
 * Shared mock for @/_actions/calendar/_utils/markSavedItemsUsed.
 *
 * Usage in a test file:
 *   vi.mock('@/_actions/calendar/_utils/markSavedItemsUsed', async () => await import('#mocks/@/_actions/calendar/_utils/markSavedItemsUsed'))
 *
 * Default implementations survive `vi.resetAllMocks()`.
 */

import { vi } from 'vitest';

export const markSavedItemsUsed = vi.fn(async () => {});
