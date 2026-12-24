import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDisclosure } from '@mantine/hooks';

import { useIsMobile } from '@/_hooks';
import { useJumpPlace } from '@/_jumpKey';
import { CreatePlannerModal } from '@/app/_components/CreatePlannerModal';

import { PlannerListActions } from './PlannerListActions';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@mantine/hooks', async () => await import('#mocks/@mantine/hooks'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('@/_jumpKey', () => ({
	useJumpPlace: vi.fn(() => ({ current: null })),
}));
vi.mock('@/app/_components/CreatePlannerModal', () => ({
	CreatePlannerModal: vi.fn(() => null),
}));

describe('PlannerListActions', () => {
	const mockOpen = vi.fn();
	const mockClose = vi.fn();

	beforeAll(() => {
		vi.mocked(useDisclosure).mockImplementation(() => [
			false,
			{ open: mockOpen, close: mockClose, toggle: vi.fn(), set: vi.fn() },
		]);
	});

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('opens modal when new planner button is clicked', () => {
		render(<PlannerListActions />);

		fireEvent.click(screen.getByTestId('new-planner-button'));

		expect(mockOpen).toHaveBeenCalled();
	});

	it('opens modal when FAB is clicked', () => {
		render(<PlannerListActions />);

		fireEvent.click(screen.getByTestId('new-planner-fab'));

		expect(mockOpen).toHaveBeenCalled();
	});

	it.each([
		['goes to the floating button on a phone', true],
		['passes over it on desktop, where it is hidden', false],
	])('F6 %s', (_name, isMobile) => {
		vi.mocked(useIsMobile).mockReturnValueOnce(isMobile);

		render(<PlannerListActions />);

		expect(useJumpPlace).toHaveBeenCalledWith(isMobile);
	});

	it('calls close when CreatePlannerModal requests close', () => {
		render(<PlannerListActions />);

		const onClose = vi.mocked(CreatePlannerModal).mock.calls[0][0].onClose;

		onClose();

		expect(mockClose).toHaveBeenCalled();
	});
});
