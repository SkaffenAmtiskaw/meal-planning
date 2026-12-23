import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Modal } from '@mantine/core';

import { makeLayer } from '#mocks/@/_hooks';
import { LayerProvider, SnackbarSlot, useLayer } from '@/_hooks';

import { ModalShell } from './ModalShell';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const rootProps = () => vi.mocked(Modal.Root).mock.lastCall?.[0];

const renderShell = (onClose = vi.fn()) =>
	render(
		<ModalShell opened onClose={onClose}>
			content
		</ModalShell>,
	);

describe('ModalShell', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('joins the list of open layers while open', () => {
		const onClose = vi.fn();

		renderShell(onClose);

		expect(useLayer).toHaveBeenLastCalledWith({
			opened: true,
			onClose,
			showsBar: true,
		});
	});

	// So a close override in its content runs on a click outside too.
	it('closes through its layer', () => {
		const close = vi.fn();
		vi.mocked(useLayer).mockReturnValueOnce(makeLayer(close));

		renderShell();

		expect(rootProps()?.onClose).toBe(close);
	});

	// The whole box, since a modal's footer sits outside its body.
	it('gives its layer the box its content is in', () => {
		const layer = makeLayer(vi.fn());
		vi.mocked(useLayer).mockReturnValueOnce(layer);

		renderShell();

		expect(layer.boxRef.current).toBe(screen.getByTestId('modal-content'));
	});

	it('tells its content which layer it’s in', () => {
		renderShell();

		expect(vi.mocked(LayerProvider).mock.lastCall?.[0].value).toBe(
			vi.mocked(useLayer).mock.results.at(-1)?.value,
		);
	});

	it.each([
		{ blurred: false, blur: undefined },
		{ blurred: true, blur: 2 },
	])('blurs the page behind it only when asked ($blurred)', ({
		blurred,
		blur,
	}) => {
		render(
			<ModalShell opened blurred={blurred} onClose={vi.fn()}>
				content
			</ModalShell>,
		);

		expect(vi.mocked(Modal.Overlay).mock.lastCall?.[0].blur).toBe(blur);
	});

	it('gives the bar a slot inside the box while it’s open', () => {
		renderShell();

		expect(SnackbarSlot).toHaveBeenCalled();
	});

	it('takes the bar’s slot away as soon as it closes, while the box fades out', () => {
		// Mantine keeps the box drawn while it fades out, which the mock leaves out.
		vi.mocked(Modal.Root).mockImplementationOnce(({ children }) => (
			<>{children}</>
		));

		render(
			<ModalShell opened={false} onClose={vi.fn()}>
				content
			</ModalShell>,
		);

		expect(SnackbarSlot).not.toHaveBeenCalled();
	});
});
