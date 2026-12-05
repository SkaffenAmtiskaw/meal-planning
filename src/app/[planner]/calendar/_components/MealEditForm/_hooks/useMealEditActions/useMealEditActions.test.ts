import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useDeleteMeal } from '#calendar/_components/_hooks/useDeleteMeal';
import { useMealFormSubmit } from '#calendar/_components/_hooks/useMealFormSubmit';
import { makeCalendarMeal } from '#fixtures/calendarMeal';
import { updateMeal } from '@/_actions/calendar';

import { useMealEditActions } from './useMealEditActions';

vi.mock(
	'#calendar/_components/_hooks/useMealFormSubmit',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useMealFormSubmit'
		),
);
vi.mock(
	'#calendar/_components/_hooks/useDeleteMeal',
	async () =>
		await import(
			'#mocks/@app/[planner]/calendar/_components/_hooks/useDeleteMeal'
		),
);
vi.mock(
	'@/_actions/calendar',
	async () => await import('#mocks/@/_actions/calendar'),
);

const meal = makeCalendarMeal({ date: '2026-11-24' });
const options = {
	plannerId: 'planner-1',
	meal,
	onSaved: vi.fn(),
	onDeleted: vi.fn(),
};
const input = { date: '2026-11-26', mealName: 'Dinner', dishes: [] };

const submit = {
	onSubmit: vi.fn(),
	status: 'idle' as const,
	error: null,
	reset: vi.fn(),
};
const removal = {
	deleteMeal: vi.fn(async () => undefined),
	deleting: false,
	error: null,
	reset: vi.fn(),
};

describe('useMealEditActions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMealFormSubmit).mockReturnValue(submit);
		vi.mocked(useDeleteMeal).mockReturnValue(removal);
	});

	it('saves the input over this meal, in its planner, and reports it saved', () => {
		renderHook(() => useMealEditActions(options));
		const [save, onSuccess] = vi.mocked(useMealFormSubmit).mock.lastCall ?? [];

		save?.(input);

		expect(updateMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			mealId: meal.id,
			...input,
		});
		expect(onSuccess).toBe(options.onSaved);
	});

	it('saves, first clearing a failed delete', () => {
		const { result } = renderHook(() => useMealEditActions(options));

		result.current.save(input);

		expect(removal.reset).toHaveBeenCalledOnce();
		expect(submit.onSubmit).toHaveBeenCalledWith(input);
		expect(removal.reset.mock.invocationCallOrder[0]).toBeLessThan(
			submit.onSubmit.mock.invocationCallOrder[0],
		);
	});

	it('deletes this meal in its planner, first clearing a failed save, and reports the delete', () => {
		const { result } = renderHook(() => useMealEditActions(options));

		result.current.remove();

		expect(useDeleteMeal).toHaveBeenCalledWith({
			plannerId: 'planner-1',
			meal,
			onDeleted: options.onDeleted,
		});
		expect(submit.reset).toHaveBeenCalledOnce();
		expect(removal.deleteMeal).toHaveBeenCalledOnce();
		expect(submit.reset.mock.invocationCallOrder[0]).toBeLessThan(
			removal.deleteMeal.mock.invocationCallOrder[0],
		);
	});

	it.each([
		{ saving: true, deleting: false, running: 'save' },
		{ saving: false, deleting: true, running: 'delete' },
		{ saving: false, deleting: false, running: null },
	] as const)('says which action is running (save running: $saving, delete running: $deleting)', ({
		saving,
		deleting,
		running,
	}) => {
		vi.mocked(useMealFormSubmit).mockReturnValue({
			...submit,
			status: saving ? 'loading' : 'idle',
		});
		vi.mocked(useDeleteMeal).mockReturnValue({ ...removal, deleting });
		const { result } = renderHook(() => useMealEditActions(options));

		expect(result.current.running).toBe(running);
	});

	it.each([
		{ saveError: 'Save failed', deleteError: null, shown: 'Save failed' },
		{ saveError: null, deleteError: 'Delete failed', shown: 'Delete failed' },
		{ saveError: null, deleteError: null, shown: null },
	])("gives the failed action's error (save: $saveError, delete: $deleteError)", ({
		saveError,
		deleteError,
		shown,
	}) => {
		vi.mocked(useMealFormSubmit).mockReturnValue({
			...submit,
			error: saveError,
		});
		vi.mocked(useDeleteMeal).mockReturnValue({
			...removal,
			error: deleteError,
		});
		const { result } = renderHook(() => useMealEditActions(options));

		expect(result.current.error).toBe(shown);
	});
});
