import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NO_SESSION_MESSAGE } from '@/_actions/user/noSessionError';
import { reportError } from '@/_reporting/reportError';

import { reportUnexpectedError } from './reportUnexpectedError';

vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

describe('reportUnexpectedError', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("leaves out getUser's no-session error", async () => {
		await reportUnexpectedError(new Error(NO_SESSION_MESSAGE));

		expect(reportError).not.toHaveBeenCalled();
	});

	it('reports any other error', async () => {
		const error = new Error('Database down');

		await reportUnexpectedError(error);

		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('reports a thrown value that is not an Error', async () => {
		await reportUnexpectedError(NO_SESSION_MESSAGE);

		expect(reportError).toHaveBeenCalledWith(NO_SESSION_MESSAGE);
	});
});
