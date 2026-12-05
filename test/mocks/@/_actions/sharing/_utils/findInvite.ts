/**
 * Shared mock for @/_actions/sharing/_utils/findInvite.
 *
 * Usage in a test file:
 *   vi.mock('./_utils/findInvite', async () => await import('#mocks/@/_actions/sharing/_utils/findInvite'))
 *
 * Use `vi.mocked(findInvite).mockResolvedValue({ status: 'valid', invite })` etc. to set what it finds.
 */

import { vi } from 'vitest';

export const findInvite = vi.fn();
