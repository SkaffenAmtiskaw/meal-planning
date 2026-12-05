/**
 * Shared mock for `FormFeedbackAlert`, for a test that mocks `@/_components`.
 *
 * Usage, with the other parts of `@/_components` the test needs:
 *   vi.mock('@/_components', async () => ({
 *     ...(await import('#mocks/@/_components/FormFeedbackAlert')),
 *     SubmitButton: vi.fn(() => null),
 *   }));
 *
 * It draws the message in `data-testid="form-feedback-alert"` when there is
 * one, and nothing otherwise.
 */

import { vi } from 'vitest';

export const FormFeedbackAlert = vi.fn(
	({ errorMessage }: { errorMessage: string | undefined }) =>
		errorMessage ? (
			<div data-testid="form-feedback-alert">{errorMessage}</div>
		) : null,
);
