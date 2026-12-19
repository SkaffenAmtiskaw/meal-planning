import { render } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { notFound } from 'next/navigation';

import { checkAuthOrRedirect } from '@/_actions/auth/checkAuthOrRedirect';

import { PlannerProvider } from './_components';

const mockCheckAuthOrRedirect = vi.mocked(checkAuthOrRedirect);

vi.mock(
	'@/_actions/auth/checkAuthOrRedirect',
	async () => await import('#mocks/@/_actions/auth/checkAuthOrRedirect'),
);

vi.mock('next/navigation', async () => await import('#mocks/next/navigation'));

vi.mock('@/app/_components/Header', () => ({
	Header: ({ children }: { children?: React.ReactNode }) => children || null,
}));

vi.mock('@/app/_components/PageFrame', () => ({
	PageFrame: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('./_components', async () => {
	const React = await import('react');
	return {
		PlannerLayout: ({ children }: { children: React.ReactNode }) =>
			React.createElement(React.Fragment, null, children),
		PlannerProvider: vi.fn(() => null),
		BurgerToggle: () => null,
	};
});

vi.mock('./_components/NavbarServer', () => ({
	NavbarServer: () => null,
}));

import Layout from './layout';

const plannerId = '507f1f77bcf86cd799439011';
const params = Promise.resolve({ planner: plannerId });

describe('planner layout', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	test('calls notFound when unauthorized', async () => {
		mockCheckAuthOrRedirect.mockResolvedValue({ type: 'unauthorized' });

		await expect(Layout({ children: null, params })).rejects.toThrow();

		expect(vi.mocked(notFound)).toHaveBeenCalled();
	});

	test('throws when there is a system error', async () => {
		const dbError = new Error('DB connection timeout');
		mockCheckAuthOrRedirect.mockResolvedValue({
			type: 'error',
			error: dbError,
		});

		await expect(Layout({ children: null, params })).rejects.toThrow(
			'DB connection timeout',
		);
	});

	test('rejects a malformed planner id without checking auth', async () => {
		await expect(
			Layout({
				children: null,
				params: Promise.resolve({ planner: 'zzzzzzzzzzzzzzzzzzzzzzzz' }),
			}),
		).rejects.toThrow('Id is invalid');

		expect(mockCheckAuthOrRedirect).not.toHaveBeenCalled();
	});

	test('passes planner id to the access check', async () => {
		mockCheckAuthOrRedirect.mockResolvedValue({
			type: 'authorized',
			accessLevel: 'owner',
		} as never);

		await Layout({ children: null, params });

		expect(mockCheckAuthOrRedirect).toHaveBeenCalledWith(plannerId, 'read');
	});

	test('passes accessLevel to PlannerProvider when authorized', async () => {
		mockCheckAuthOrRedirect.mockResolvedValue({
			type: 'authorized',
			accessLevel: 'owner',
		} as never);

		render(await Layout({ children: null, params }));

		const calls = vi.mocked(PlannerProvider).mock.calls;
		expect(calls[0][0]).toEqual(
			expect.objectContaining({ accessLevel: 'owner' }),
		);
	});
});
