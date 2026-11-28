import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Modal } from '@mantine/core';

import { ModalLayersProvider, useModalLayers } from '@/_hooks';

import { ModalShell } from './ModalShell';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const rootProps = () => vi.mocked(Modal.Root).mock.lastCall?.[0];

const withLayers = (rootProps: {
	closeOnEscape: boolean;
	closeOnClickOutside: boolean;
}) =>
	vi.mocked(useModalLayers).mockReturnValueOnce({
		rootProps,
		register: vi.fn(),
	});

const renderShell = () =>
	render(
		<ModalShell opened onClose={vi.fn()}>
			content
		</ModalShell>,
	);

describe('ModalShell', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('closes on Esc and on a click outside while no layer inside holds either', () => {
		renderShell();

		expect(rootProps()?.closeOnEscape).toBe(true);
		expect(rootProps()?.closeOnClickOutside).toBe(true);
	});

	it('lets the layers inside it register their holds', () => {
		const register = vi.fn();
		vi.mocked(useModalLayers).mockReturnValueOnce({
			rootProps: { closeOnEscape: true, closeOnClickOutside: true },
			register,
		});

		renderShell();

		expect(vi.mocked(ModalLayersProvider).mock.lastCall?.[0].value).toBe(
			register,
		);
	});

	it('leaves Esc to a layer open inside it, such as a picker or link mode', () => {
		withLayers({ closeOnEscape: false, closeOnClickOutside: true });

		renderShell();

		expect(rootProps()?.closeOnEscape).toBe(false);
		expect(rootProps()?.closeOnClickOutside).toBe(true);
	});

	it('stays open on a click outside while a layer inside holds it, such as a note being edited', () => {
		withLayers({ closeOnEscape: true, closeOnClickOutside: false });

		renderShell();

		expect(rootProps()?.closeOnEscape).toBe(true);
		expect(rootProps()?.closeOnClickOutside).toBe(false);
	});
});
