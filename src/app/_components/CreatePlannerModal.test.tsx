import { render } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { useRouter } from 'next/navigation';

import { ModalShell, ModalShellHeader } from '@/_components';

import { CreatePlannerForm } from './CreatePlannerForm';
import { CreatePlannerModal } from './CreatePlannerModal';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));

vi.mock('@/_components', async () => ({
	...(await import('#mocks/@/_components/ModalShell')),
	...(await import('#mocks/@/_components/ModalShellHeader')),
}));

vi.mock('next/navigation', async () => await import('#mocks/next/navigation'));

vi.mock('./CreatePlannerForm', () => ({
	CreatePlannerForm: vi.fn(() => null),
}));

describe('CreatePlannerModal', () => {
	const mockOnClose = vi.fn();
	const mockRefresh = vi.fn();

	beforeAll(() => {
		const defaultRouter = vi.mocked(useRouter)();
		vi.mocked(useRouter).mockReturnValue({
			...defaultRouter,
			refresh: mockRefresh,
		});
	});

	beforeEach(() => {
		vi.clearAllMocks();
	});

	const formProps = () => vi.mocked(CreatePlannerForm).mock.calls[0][0];

	it('draws a New Planner box that the box and its Close both close', () => {
		render(<CreatePlannerModal opened={true} onClose={mockOnClose} />);

		expect(vi.mocked(ModalShell).mock.lastCall?.[0]).toEqual(
			expect.objectContaining({
				opened: true,
				onClose: mockOnClose,
				blurred: true,
			}),
		);
		expect(vi.mocked(ModalShellHeader).mock.lastCall?.[0]).toEqual(
			expect.objectContaining({
				title: 'New Planner',
				onClose: mockOnClose,
				plainTitle: true,
			}),
		);
	});

	it('closes without refreshing after a cancel', () => {
		render(<CreatePlannerModal opened={true} onClose={mockOnClose} />);

		formProps().onCancel();

		expect(mockOnClose).toHaveBeenCalled();
		expect(mockRefresh).not.toHaveBeenCalled();
	});

	it('closes and refreshes the page after a save', () => {
		render(<CreatePlannerModal opened={true} onClose={mockOnClose} />);

		formProps().onSuccess();

		expect(mockOnClose).toHaveBeenCalled();
		expect(mockRefresh).toHaveBeenCalled();
	});
});
