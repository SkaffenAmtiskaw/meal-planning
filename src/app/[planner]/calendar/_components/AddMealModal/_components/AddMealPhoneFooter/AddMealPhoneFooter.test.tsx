import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import { AddMealPhoneFooter } from './AddMealPhoneFooter';

import { AddMealSubmitButton } from '../AddMealSubmitButton/AddMealSubmitButton';

vi.mock('#calendar/_components/PhoneFormFooter/PhoneFormFooter', () => ({
	PhoneFormFooter: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('../AddMealSubmitButton/AddMealSubmitButton', () => ({
	AddMealSubmitButton: vi.fn(() => null),
}));

describe('AddMealPhoneFooter', () => {
	it('shows only a full-width Add Meal, with the save in progress', () => {
		render(<AddMealPhoneFooter saving />);

		expect(vi.mocked(AddMealSubmitButton).mock.lastCall?.[0]).toEqual({
			saving: true,
			fullWidth: true,
		});
	});
});
