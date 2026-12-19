/**
 * Shared mock for @/app/_hooks/useSendVerificationEmail/useSendVerificationEmail.
 *
 * Usage in a test file, with the path the module under test imports the hook by:
 *   vi.mock('../_hooks/useSendVerificationEmail/useSendVerificationEmail', async () =>
 *     await import('#mocks/@/app/_hooks/useSendVerificationEmail/useSendVerificationEmail'));
 *
 * Every render gets the same `send`, which resolves to true, so a test reads or overrides it through the hook:
 *   const { send } = vi.mocked(useSendVerificationEmail)();
 *   vi.mocked(send).mockResolvedValueOnce(false);
 * The defaults survive `vi.resetAllMocks()`.
 */

import { vi } from 'vitest';

const send = vi.fn(async (_email: string) => true);

export const useSendVerificationEmail = vi.fn(() => ({
	send,
	loading: false,
	error: null as string | null,
}));
