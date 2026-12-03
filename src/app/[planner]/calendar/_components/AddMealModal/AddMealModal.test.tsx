import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { ModalShell } from '@/_components';
import { useSnackbar } from '@/_hooks';

import { AddMealModal } from './AddMealModal';

import { useMealFormModalProps } from '../_hooks/useMealFormModalProps';
import { AddMealModalContent } from './_components/AddMealModalContent/AddMealModalContent';

vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));
vi.mock('../_hooks/useMealFormModalProps', () => ({
	useMealFormModalProps: () => ({ size: 1180, fullScreen: true }),
}));
vi.mock('@/_components', () => ({
	ModalShell: vi.fn(({ children }: { children: ReactNode }) => children),
}));
vi.mock('./_components/AddMealModalContent/AddMealModalContent', () => ({
	AddMealModalContent: vi.fn(() => <div data-testid="add-meal-content" />),
}));

const shellProps = () => vi.mocked(ModalShell).mock.lastCall?.[0];
const contentProps = () => vi.mocked(AddMealModalContent).mock.lastCall?.[0];
const content = () => screen.queryByTestId('add-meal-content');

const props = { data: {}, close: vi.fn(), plannerId: 'planner-1' };

describe('AddMealModal', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('is closed and shows nothing while it has no data', () => {
		render(<AddMealModal {...props} data={null} />);

		expect(shellProps()?.opened).toBe(false);
		expect(content()).toBeNull();
	});

	it('opens with its content on the date it was opened with', () => {
		render(<AddMealModal {...props} data={{ initialDate: '2026-11-27' }} />);

		expect(shellProps()?.opened).toBe(true);
		expect(contentProps()).toMatchObject({
			initialDate: '2026-11-27',
			plannerId: 'planner-1',
		});
	});

	it('takes its content away on close, so the next open starts afresh', () => {
		const { rerender } = render(<AddMealModal {...props} />);
		const first = content();

		rerender(<AddMealModal {...props} data={null} />);
		expect(content()).toBeNull();

		rerender(<AddMealModal {...props} data={{ initialDate: '2026-11-29' }} />);
		expect(content()).not.toBe(first);
	});

	it('closes after a save, and confirms it with the date the meal was saved on', () => {
		const show = vi.fn();
		vi.mocked(useSnackbar).mockReturnValue({ show });
		render(<AddMealModal {...props} />);

		act(() =>
			contentProps()?.onSuccess({
				date: '2026-11-27',
				mealName: 'Taco Night',
				dishes: [],
			}),
		);

		expect(props.close).toHaveBeenCalledTimes(1);
		expect(show).toHaveBeenCalledWith({ message: 'Added to Fri, Nov 27' });
	});

	it('closes on Cancel with no confirmation', () => {
		const show = vi.fn();
		vi.mocked(useSnackbar).mockReturnValue({ show });
		render(<AddMealModal {...props} />);

		act(() => contentProps()?.onCancel());

		expect(props.close).toHaveBeenCalledTimes(1);
		expect(show).not.toHaveBeenCalled();
	});

	it("takes the meal form's box", () => {
		render(<AddMealModal {...props} />);

		expect(shellProps()).toMatchObject(useMealFormModalProps());
	});
});
