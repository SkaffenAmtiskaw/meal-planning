import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Modal } from '@mantine/core';

import { useEscapeLayers } from '@/_hooks';

import { ModalShell } from './ModalShell';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock('@/_hooks', async () => await import('#mocks/@/_hooks'));

const rootProps = () => vi.mocked(Modal.Root).mock.lastCall?.[0];

describe('ModalShell', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('closes on Esc while no layer inside is open', () => {
		render(
			<ModalShell opened onClose={vi.fn()}>
				content
			</ModalShell>,
		);

		expect(rootProps()?.closeOnEscape).toBe(true);
	});

	it('leaves Esc to a layer open inside it, such as a picker or link mode', () => {
		vi.mocked(useEscapeLayers).mockReturnValueOnce({
			anyOpen: true,
			register: vi.fn(),
		});

		render(
			<ModalShell opened onClose={vi.fn()}>
				content
			</ModalShell>,
		);

		expect(rootProps()?.closeOnEscape).toBe(false);
	});
});
