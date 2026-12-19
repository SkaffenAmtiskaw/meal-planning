import { afterEach, describe, expect, test, vi } from 'vitest';

import { betterAuth } from 'better-auth';

import { getAuthUserEmailStatus } from '@/_auth/users';
import { reportError } from '@/_reporting/reportError';

import { emailStatus } from './emailStatus';

vi.mock('@/_auth/users', async () => await import('#mocks/@/_auth/users'));
vi.mock(
	'@/_reporting/reportError',
	async () => await import('#mocks/@/_reporting/reportError'),
);

// The real better-auth, because its rate limiter is what enforces the plugin's rule. It's on only in production
// unless it's turned on here, and with no database it keeps its counts in memory.
const auth = betterAuth({
	baseURL: 'http://localhost:3000',
	secret: 'unit-test-secret-at-least-32-characters',
	plugins: [emailStatus()],
	rateLimit: { enabled: true },
});

const checkEmail = async (body: unknown, ip: string) =>
	await auth.handler(
		new Request('http://localhost:3000/api/auth/check-email-status', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip },
			body: JSON.stringify(body),
		}),
	);

describe('emailStatus', () => {
	afterEach(() => {
		vi.resetAllMocks();
	});

	test.each([
		'new',
		'has-password',
		'social-only',
	] as const)('answers "%s" from the auth users module', async (status) => {
		vi.mocked(getAuthUserEmailStatus).mockResolvedValueOnce(status);

		const response = await checkEmail(
			{ email: 'user@example.com' },
			'203.0.113.1',
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ status });
	});

	test("looks the email up with the route's own better-auth context", async () => {
		await checkEmail({ email: 'user@example.com' }, '203.0.113.2');

		const [[instance, email]] = vi.mocked(getAuthUserEmailStatus).mock.calls;
		const { internalAdapter } = await instance.$context;
		expect(internalAdapter).toBe((await auth.$context).internalAdapter);
		expect(email).toBe('user@example.com');
	});

	test('refuses an email that is not a string, without looking it up', async () => {
		const response = await checkEmail({ email: { $ne: null } }, '203.0.113.3');

		expect(response.status).toBe(400);
		expect(getAuthUserEmailStatus).not.toHaveBeenCalled();
	});

	test('reports a failed lookup, which better-auth would otherwise only log', async () => {
		const error = new Error('DB failure');
		vi.mocked(getAuthUserEmailStatus).mockRejectedValueOnce(error);

		const response = await checkEmail(
			{ email: 'user@example.com' },
			'203.0.113.6',
		);

		expect(response.status).toBe(500);
		expect(reportError).toHaveBeenCalledWith(error);
	});

	test('answers 10 checks from one IP, refuses the 11th, and still answers another IP', async () => {
		const statuses: number[] = [];
		for (let check = 1; check <= 11; check++) {
			const { status } = await checkEmail(
				{ email: `user-${check}@example.com` },
				'203.0.113.4',
			);
			statuses.push(status);
		}
		const otherVisitor = await checkEmail(
			{ email: 'user@example.com' },
			'203.0.113.5',
		);

		expect(statuses).toEqual([...Array(10).fill(200), 429]);
		expect(otherVisitor.status).toBe(200);
		expect(getAuthUserEmailStatus).toHaveBeenCalledTimes(11);
	});
});
