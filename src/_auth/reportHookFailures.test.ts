import { beforeEach, describe, expect, it, vi } from 'vitest';

import { reportError } from '@/_reporting/reportError';

import { reportHookFailures } from './reportHookFailures';

vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

describe('reportHookFailures', () => {
	const data = { user: { email: 'user@example.com' }, url: 'https://foo.com' };

	beforeEach(() => {
		vi.mocked(reportError).mockClear();
	});

	it('reports a failed hook once and rethrows its error', async () => {
		const error = new Error('Send refused');
		const hook = reportHookFailures(vi.fn().mockRejectedValueOnce(error));

		await expect(hook(data)).rejects.toBe(error);

		expect(reportError).toHaveBeenCalledTimes(1);
		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('passes its arguments to the hook and reports nothing when it works', async () => {
		const send = vi.fn().mockResolvedValueOnce(undefined);
		const request = new Request('https://app.example.com');

		await reportHookFailures(send)(data, request);

		expect(send).toHaveBeenCalledWith(data, request);
		expect(reportError).not.toHaveBeenCalled();
	});
});
