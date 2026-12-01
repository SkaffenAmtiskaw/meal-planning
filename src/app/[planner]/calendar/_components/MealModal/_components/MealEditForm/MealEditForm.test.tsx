import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ReactNode } from 'react';

import {
	MealFormProvider,
	mealToFormValues,
	useMealForm,
} from '#calendar/_components/_hooks/useMealForm';
import { MealDate } from '#calendar/_components/MealDate/MealDate';
import { MealForm } from '#calendar/_components/MealForm';
import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { makeMealValues } from '#fixtures/dish';

import { MealEditForm } from './MealEditForm';

import { MealEditFooter } from './_components/MealEditFooter/MealEditFooter';
import { withNoteDraft } from './_utils/withNoteDraft';

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
vi.mock(
	'#calendar/_components/_hooks/useMealForm',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealForm'
		),
);
vi.mock('#calendar/_components/MealForm', () => ({
	MealForm: vi.fn(({ footer }: { footer: ReactNode }) => footer),
}));
vi.mock('#calendar/_components/MealDate/MealDate', () => ({
	MealDate: vi.fn(() => null),
}));
vi.mock('./_components/MealEditFooter/MealEditFooter', () => ({
	MealEditFooter: vi.fn(() => null),
}));
vi.mock('./_utils/withNoteDraft', () => ({
	withNoteDraft: vi.fn(() => makeMealValues()),
}));
vi.mock('@/_components', () => ({
	ModalShellHeader: vi.fn(
		({ below, onClose }: { below?: ReactNode; onClose: () => void }) => (
			<div>
				{below}
				<button type="button" onClick={onClose}>
					Close
				</button>
			</div>
		),
	),
}));

const meal = makeCalendarMeal({ date: '2026-11-24' });
const draft = { dishId: 'dish-1', text: 'less salt' };
const props = { meal, noteDraft: draft, onCancel: vi.fn() };

describe('MealEditForm', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('starts a form from the meal as stored, with the note being typed, and gives it to the meal form', () => {
		const stored = makeMealValues({ date: '2026-11-24' });
		const start = makeMealValues({ date: '2026-11-24', mealName: 'Dinner' });
		vi.mocked(mealToFormValues).mockReturnValueOnce(stored);
		vi.mocked(withNoteDraft).mockReturnValueOnce(start);
		render(<MealEditForm {...props} />);

		expect(mealToFormValues).toHaveBeenCalledWith(meal);
		expect(withNoteDraft).toHaveBeenCalledWith(stored, draft);
		expect(useMealForm).toHaveBeenCalledWith(start);
		expect(vi.mocked(MealFormProvider).mock.lastCall?.[0].form).toBe(
			vi.mocked(useMealForm).mock.results[0].value,
		);
	});

	it("shows the form's date under the title", () => {
		const form = useMealForm(makeMealValues());
		vi.mocked(useMealForm).mockReturnValueOnce({
			...form,
			values: makeMealValues({ date: '2026-11-26' }),
		});
		render(<MealEditForm {...props} />);

		expect(MealDate).toHaveBeenLastCalledWith(
			{ date: '2026-11-26' },
			undefined,
		);
	});

	it('saves nothing yet (coverage only, no logic)', () => {
		render(<MealEditForm {...props} />);

		vi.mocked(MealForm).mock.lastCall?.[0].submit.onSubmit(
			makeMealValues() as never,
		);
	});

	it('cancels from Close in the header and from the footer', () => {
		render(<MealEditForm {...props} />);

		fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		expect(props.onCancel).toHaveBeenCalledTimes(1);
		expect(vi.mocked(MealEditFooter).mock.lastCall?.[0].onCancel).toBe(
			props.onCancel,
		);
	});
});
