import { beforeEach, describe, expect, it, vi } from 'vitest';

import { reportError } from '@/_reporting/reportError';

import { reportAuthFailures } from './reportAuthFailures';

vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

describe('reportAuthFailures', () => {
	const data = { user: { email: 'user@example.com' }, url: 'https://foo.com' };

	beforeEach(() => {
		vi.mocked(reportError).mockClear();
	});

	it('reports a failure once and rethrows its error', async () => {
		const error = new Error('Send refused');
		const send = reportAuthFailures(vi.fn().mockRejectedValueOnce(error));

		await expect(send(data)).rejects.toBe(error);

		expect(reportError).toHaveBeenCalledTimes(1);
		expect(reportError).toHaveBeenCalledWith(error);
	});

	it('passes on its arguments and the result, and reports nothing when it works', async () => {
		const lookUp = vi.fn().mockResolvedValueOnce('found');
		const request = new Request('https://app.example.com');

		const result = await reportAuthFailures(lookUp)(data, request);

		expect(result).toBe('found');
		expect(lookUp).toHaveBeenCalledWith(data, request);
		expect(reportError).not.toHaveBeenCalled();
	});
});
