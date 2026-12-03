import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BusyButton } from '@/_components';

import { SaveChangesButton } from './SaveChangesButton';

vi.mock('@/_components', () => ({ BusyButton: vi.fn(() => null) }));

const buttonProps = () => vi.mocked(BusyButton).mock.lastCall?.[0];

describe('SaveChangesButton', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('submits once it can save, in the size its footer gives it', () => {
		render(<SaveChangesButton canSave running={null} fullWidth />);

		expect(buttonProps()).toMatchObject({
			type: 'submit',
			fullWidth: true,
			disabled: false,
			busy: false,
		});
	});

	it('is held back while there is nothing it can save', () => {
		render(<SaveChangesButton canSave={false} running={null} />);

		expect(buttonProps()?.disabled).toBe(true);
	});

	it('shows busy while it saves', () => {
		render(<SaveChangesButton canSave running="save" />);

		expect(buttonProps()?.busy).toBe(true);
	});

	it('is held back while a delete runs', () => {
		render(<SaveChangesButton canSave running="delete" />);

		expect(buttonProps()?.disabled).toBe(true);
	});
});
