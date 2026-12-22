import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { Button, Modal } from '@mantine/core';

import { expectInDomOrder } from '#test';
import { useIsMobile, useLayer } from '@/_hooks';

import { ConfirmModal } from './ConfirmModal';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

vi.mock(
	'../FormFeedbackAlert',
	async () => await import('#mocks/@/_components/FormFeedbackAlert'),
);
vi.mock('../ModalShell', () => ({
	modalTransition: { transition: 'fade', duration: 200 },
}));

const defaultProps = {
	opened: true,
	onClose: vi.fn(),
	onConfirm: vi.fn(),
	loading: false,
	title: 'Delete Item',
	message: 'Are you sure? This cannot be undone.',
};

describe('ConfirmModal', () => {
	test('renders modal content when opened', () => {
		render(<ConfirmModal {...defaultProps} />);
		expect(screen.getByRole('dialog')).toBeDefined();
		expect(screen.getByTestId('cancel-button')).toBeDefined();
		expect(screen.getByTestId('confirm-button')).toBeDefined();
	});

	test('renders title and message', () => {
		render(
			<ConfirmModal
				{...defaultProps}
				title="Delete Bookmark"
				message="Are you sure you want to delete this bookmark?"
			/>,
		);
		expect(screen.getByText('Delete Bookmark')).toBeDefined();
		expect(
			screen.getByText('Are you sure you want to delete this bookmark?'),
		).toBeDefined();
	});

	test('does not render when not opened', () => {
		render(<ConfirmModal {...defaultProps} opened={false} />);
		expect(screen.queryByRole('dialog')).toBeNull();
	});

	test('clicking cancel calls onClose', () => {
		const onClose = vi.fn();
		render(<ConfirmModal {...defaultProps} onClose={onClose} />);
		fireEvent.click(screen.getByTestId('cancel-button'));
		expect(onClose).toHaveBeenCalledOnce();
	});

	test('clicking confirm calls onConfirm', () => {
		const onConfirm = vi.fn();
		render(<ConfirmModal {...defaultProps} onConfirm={onConfirm} />);
		fireEvent.click(screen.getByTestId('confirm-button'));
		expect(onConfirm).toHaveBeenCalledOnce();
	});

	test('cancel button is disabled when loading', () => {
		render(<ConfirmModal {...defaultProps} loading />);
		expect(
			(screen.getByTestId('cancel-button') as HTMLButtonElement).disabled,
		).toBe(true);
	});

	test('confirm button is disabled when loading', () => {
		render(<ConfirmModal {...defaultProps} loading />);
		expect(
			(screen.getByTestId('confirm-button') as HTMLButtonElement).disabled,
		).toBe(true);
	});

	test('shows error alert when errorMessage is provided', () => {
		render(
			<ConfirmModal {...defaultProps} errorMessage="Something went wrong" />,
		);
		expect(screen.getByTestId('form-feedback-alert')).toBeDefined();
	});

	test('does not show error alert when errorMessage is undefined', () => {
		render(<ConfirmModal {...defaultProps} />);
		expect(screen.queryByTestId('form-feedback-alert')).toBeNull();
	});

	test('reads "Cancel" on its cancel button unless given other text', () => {
		const { rerender } = render(<ConfirmModal {...defaultProps} />);
		expect(screen.getByTestId('cancel-button').textContent).toBe('Cancel');

		rerender(
			<ConfirmModal {...defaultProps} cancelButtonText="Keep editing" />,
		);
		expect(screen.getByTestId('cancel-button').textContent).toBe(
			'Keep editing',
		);
	});

	test('leaves both buttons usable with no loading given', () => {
		const { loading: _, ...props } = defaultProps;
		render(<ConfirmModal {...props} />);
		expect(
			(screen.getByTestId('cancel-button') as HTMLButtonElement).disabled,
		).toBe(false);
		expect(
			(screen.getByTestId('confirm-button') as HTMLButtonElement).disabled,
		).toBe(false);
	});

	test('joins the list of open layers while open, which cancels it on Esc', () => {
		const onClose = vi.fn();
		render(<ConfirmModal {...defaultProps} onClose={onClose} />);

		expect(useLayer).toHaveBeenLastCalledWith({ opened: true, onClose });
	});

	test('cancels on a click outside through its layer', () => {
		const close = vi.fn();
		vi.mocked(useLayer).mockReturnValueOnce({
			id: 'layer',
			props: { closeOnEscape: false, closeOnClickOutside: true, zIndex: 200 },
			close,
		});

		render(<ConfirmModal {...defaultProps} />);

		expect(vi.mocked(Modal).mock.lastCall?.[0].onClose).toBe(close);
	});

	test('opens in the middle of the screen', () => {
		render(<ConfirmModal {...defaultProps} />);
		expect(vi.mocked(Modal).mock.lastCall?.[0].centered).toBe(true);
	});

	test('opens and closes with the same fade as every modal', () => {
		render(<ConfirmModal {...defaultProps} />);
		expect(vi.mocked(Modal).mock.lastCall?.[0].transitionProps).toEqual({
			transition: 'fade',
			duration: 200,
		});
	});

	test('has no ×, and starts focus on cancel, the choice that loses nothing', () => {
		render(<ConfirmModal {...defaultProps} />);
		expect(vi.mocked(Modal).mock.lastCall?.[0].withCloseButton).toBe(false);
		expect(vi.mocked(Button)).toHaveBeenCalledWith(
			expect.objectContaining({
				'data-testid': 'cancel-button',
				'data-autofocus': true,
			}),
			undefined,
		);
	});

	test.each([
		{ isMobile: false, order: ['cancel-button', 'confirm-button'] },
		{ isMobile: true, order: ['confirm-button', 'cancel-button'] },
	])('puts confirm first only on a phone, where the buttons stack (phone: $isMobile)', ({
		isMobile,
		order,
	}) => {
		vi.mocked(useIsMobile).mockReturnValueOnce(isMobile);
		render(<ConfirmModal {...defaultProps} />);
		expectInDomOrder(order);
	});
});
