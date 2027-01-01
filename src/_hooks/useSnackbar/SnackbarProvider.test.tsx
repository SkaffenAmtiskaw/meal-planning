import {
	act,
	fireEvent,
	render,
	renderHook,
	screen,
	within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
	createContext,
	type ReactNode,
	useContext,
	useLayoutEffect,
	useState,
	useSyncExternalStore,
} from 'react';

import { SnackbarProvider } from './SnackbarProvider';
import { SnackbarSlot } from './SnackbarSlot';
import { useSnackbar } from './useSnackbar';
import type { SnackbarContextValue } from './types';

// Stands in for the list of open layers: the id of the layer with the bar's place.
const barLayer = vi.hoisted(() => {
	const listeners = new Set<() => void>();
	let id: string | null = null;
	return {
		get: () => id,
		set: (next: string | null) => {
			id = next;
			for (const listener of listeners) {
				listener();
			}
		},
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
	};
});

vi.mock('@mantine/core', async () => await import('#mocks/@mantine/core'));
// The layer a slot is in.
const LayerIdContext = createContext<string | null>(null);

vi.mock('@/_hooks/useLayer', () => {
	// The same function every render, as the real hook gives.
	const getBarLayer = () => {
		const id = barLayer.get();
		const box = document.querySelector(`[data-testid="${id}"]`);
		return id === null ? null : { id, boxRef: { current: box } };
	};
	return {
		useBarLayer: () => ({
			barLayerId: useSyncExternalStore(barLayer.subscribe, barLayer.get),
			getBarLayer,
		}),
		useLayerId: () => useContext(LayerIdContext),
	};
});
vi.mock('@/_jumpKey', () => ({
	JumpKeyHint: () => 'F6',
	useJumpPlace: () => ({ current: null }),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
	<SnackbarProvider>{children}</SnackbarProvider>
);

const renderSnackbar = () =>
	renderHook(() => useSnackbar(), { wrapper }).result;

// The page's bar is drawn last, after anything a test renders inside the provider.
const pageBar = () =>
	screen.getAllByTestId('snackbar-root').at(-1) as HTMLElement;

let snackbar: SnackbarContextValue;
// Opens these layers, lowest first, and closes any other.
let setLayers: (ids: string[]) => void;
const setModalOpen = (open: boolean) => setLayers(open ? ['modal'] : []);

// Stands in for the modals and sheets drawn through ModalShell and BottomSheet: a box with a slot for each one that's open.
function LayersWithSlots() {
	snackbar = useSnackbar();
	const [ids, setIds] = useState<string[]>([]);
	setLayers = setIds;
	// As useLayer does, layers join and leave the list in a layout effect.
	useLayoutEffect(() => barLayer.set(ids.at(-1) ?? null), [ids]);
	return ids.map((id) => (
		<LayerIdContext key={id} value={id}>
			<div data-testid={id}>
				{/* Ahead of the layer's own control, so focus reaches Date only by passing over this bar. */}
				<SnackbarSlot />
				<button type="button">Date</button>
			</div>
		</LayerIdContext>
	));
}

const renderWithLayers = () =>
	render(
		<SnackbarProvider>
			<LayersWithSlots />
		</SnackbarProvider>,
	);

const modal = () => screen.getByTestId('modal');

// What a screen reader is told to read out, wherever the bar is.
const readOut = () =>
	[...screen.getAllByRole('status'), ...screen.getAllByRole('alert')]
		.map((region) => region.textContent)
		.join('');

// Resolves an action's run by hand, so a test sees the button while it's working.
const pendingRun = () => {
	let finish = () => {};
	const run = vi.fn(
		() =>
			new Promise<void>((resolve) => {
				finish = resolve;
			}),
	);
	return { run, finish: () => finish() };
};

describe('SnackbarProvider', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		barLayer.set(null);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('shows no bar until a message is shown', () => {
		renderSnackbar();

		expect(screen.getByRole('status').textContent).toBe('');
		expect(screen.getByRole('alert').textContent).toBe('');
	});

	it('reads out a success politely and shows it for 4 seconds', () => {
		const result = renderSnackbar();

		act(() => result.current.show({ message: 'Added to Fri, Nov 27' }));

		expect(screen.getByRole('status').textContent).toBe('Added to Fri, Nov 27');
		expect(screen.getByRole('alert').textContent).toBe('');
		act(() => vi.advanceTimersByTime(3999));
		expect(screen.queryByText('Added to Fri, Nov 27')).not.toBeNull();

		act(() => vi.advanceTimersByTime(1));
		expect(screen.queryByText('Added to Fri, Nov 27')).toBeNull();
	});

	it('keeps a success with a button until × closes it', () => {
		const result = renderSnackbar();

		act(() =>
			result.current.show({
				message: 'Moved to Fri, Sep 25',
				action: { label: 'Undo', run: vi.fn(async () => {}) },
				onClose: vi.fn(),
			}),
		);
		act(() => vi.advanceTimersByTime(60_000));

		expect(screen.getByRole('status').textContent).toBe(
			'Moved to Fri, Sep 25F6UndoClose',
		);

		fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		expect(screen.queryByText('Moved to Fri, Sep 25')).toBeNull();
	});

	it('reads out a failure at once and keeps it until × closes it', () => {
		const result = renderSnackbar();

		act(() =>
			result.current.show({
				message: "Couldn't move this meal. Try again.",
				tone: 'failure',
				onClose: vi.fn(),
			}),
		);
		act(() => vi.advanceTimersByTime(60_000));

		expect(screen.getByRole('alert').textContent).toContain(
			"Couldn't move this meal. Try again.",
		);
		expect(screen.getByRole('status').textContent).toBe('');

		fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		expect(
			screen.queryByText("Couldn't move this meal. Try again."),
		).toBeNull();
	});

	it('reads out a failure’s F6 hint, button and × with its message, in that order', () => {
		const result = renderSnackbar();

		act(() =>
			result.current.show({
				message: "Couldn't undo the delete.",
				tone: 'failure',
				action: { label: 'Try again', run: vi.fn(async () => {}) },
				onClose: vi.fn(),
			}),
		);

		expect(screen.getByRole('alert').textContent).toBe(
			"Couldn't undo the delete.F6Try againClose",
		);
	});

	it('replaces a failure with the next message', () => {
		const result = renderSnackbar();
		act(() =>
			result.current.show({
				message: "Couldn't move this meal.",
				tone: 'failure',
				onClose: vi.fn(),
			}),
		);

		act(() => result.current.show({ message: 'Added to Fri, Nov 27' }));

		expect(screen.queryByText("Couldn't move this meal.")).toBeNull();
		expect(screen.getByRole('status').textContent).toBe('Added to Fri, Nov 27');
	});

	it('replaces the message showing, and gives the new one its full time', () => {
		const result = renderSnackbar();
		act(() => result.current.show({ message: 'Moved to Mon, Nov 23' }));
		act(() => vi.advanceTimersByTime(3000));

		act(() => result.current.show({ message: 'Added to Fri, Nov 27' }));

		expect(screen.getByRole('status').textContent).toBe('Added to Fri, Nov 27');
		act(() => vi.advanceTimersByTime(3999));
		expect(screen.queryByText('Added to Fri, Nov 27')).not.toBeNull();
	});

	it('ends a success with no button after 4 seconds even with the pointer and focus on it', () => {
		const result = renderSnackbar();
		act(() => result.current.show({ message: 'Added to Fri, Nov 27' }));

		fireEvent.pointerEnter(screen.getByText('Added to Fri, Nov 27'));
		fireEvent.focus(screen.getByText('Added to Fri, Nov 27'));
		act(() => vi.advanceTimersByTime(4000));

		expect(screen.queryByText('Added to Fri, Nov 27')).toBeNull();
	});

	describe('slots', () => {
		it('draws the bar in the slot of the layer with its place and reads it out there', () => {
			renderWithLayers();
			act(() => setModalOpen(true));

			act(() => snackbar.show({ message: 'Moved to Fri, Sep 25' }));

			expect(within(modal()).getByRole('status').textContent).toBe(
				'Moved to Fri, Sep 25',
			);
			expect(within(pageBar()).queryByText('Moved to Fri, Sep 25')).toBeNull();
		});

		it('draws nothing in the slot of a layer under the one with the bar’s place', () => {
			renderWithLayers();
			act(() => setModalOpen(true));
			act(() => barLayer.set('question'));

			act(() => snackbar.show({ message: 'Moved to Fri, Sep 25' }));

			expect(within(modal()).queryByText('Moved to Fri, Sep 25')).toBeNull();
			expect(within(pageBar()).queryByText('Moved to Fri, Sep 25')).toBeNull();
		});

		it('moves the bar to the page when the slot closes, outside the live regions', () => {
			renderWithLayers();
			act(() => setModalOpen(true));
			act(() => snackbar.show({ message: 'Moved to Fri, Sep 25' }));

			act(() => setModalOpen(false));

			expect(
				within(pageBar()).queryByText('Moved to Fri, Sep 25'),
			).not.toBeNull();
			expect(within(pageBar()).getByRole('status').textContent).toBe('');
		});

		it('reads out from the page a message shown as its slot closes', () => {
			renderWithLayers();
			act(() => setModalOpen(true));

			act(() => {
				snackbar.show({ message: 'Added to Fri, Nov 27' });
				setModalOpen(false);
			});

			expect(within(pageBar()).getByRole('status').textContent).toBe(
				'Added to Fri, Nov 27',
			);
		});

		it('moves the bar into a slot that opens, outside its live regions', () => {
			renderWithLayers();
			act(() => snackbar.show({ message: 'Added to Fri, Nov 27' }));

			act(() => setModalOpen(true));

			expect(
				within(modal()).queryByText('Added to Fri, Nov 27'),
			).not.toBeNull();
			expect(within(modal()).getByRole('status').textContent).toBe('');
			expect(within(pageBar()).queryByText('Added to Fri, Nov 27')).toBeNull();
		});

		it('moves the bar from one sheet to the next, such as from ⋯ to Duplicate to, without reading it out again', () => {
			renderWithLayers();
			act(() => snackbar.show({ message: 'Moved to Fri, Sep 25' }));
			act(() => setLayers(['more']));

			act(() => setLayers(['duplicate']));

			expect(
				within(screen.getByTestId('duplicate')).queryByText(
					'Moved to Fri, Sep 25',
				),
			).not.toBeNull();
			expect(readOut()).toBe('');
		});

		it('moves the bar from a form to a sheet over it and back, without reading it out again', () => {
			renderWithLayers();
			act(() => setLayers(['form']));
			act(() => snackbar.show({ message: 'Moved to Fri, Sep 25' }));
			const form = () => within(screen.getByTestId('form'));
			expect(readOut()).toBe('Moved to Fri, Sep 25');

			act(() => setLayers(['form', 'date']));

			expect(
				within(screen.getByTestId('date')).queryByText('Moved to Fri, Sep 25'),
			).not.toBeNull();
			expect(form().queryByText('Moved to Fri, Sep 25')).toBeNull();
			expect(readOut()).toBe('');

			act(() => setLayers(['form']));

			expect(form().queryByText('Moved to Fri, Sep 25')).not.toBeNull();
			expect(readOut()).toBe('');
		});

		it('ends a message with no button 4 seconds after it first showed, even once it has moved into a sheet', () => {
			renderWithLayers();
			act(() => snackbar.show({ message: 'Changes saved.' }));
			act(() => vi.advanceTimersByTime(3000));

			act(() => setLayers(['more']));

			act(() => vi.advanceTimersByTime(999));
			expect(screen.queryByText('Changes saved.')).not.toBeNull();
			act(() => vi.advanceTimersByTime(1));
			expect(screen.queryByText('Changes saved.')).toBeNull();
		});
	});

	describe('onClose', () => {
		const onClose = vi.fn();
		const returnFocus = vi.fn();
		const failure = {
			message: "Couldn't undo the delete.",
			tone: 'failure',
			onClose,
			returnFocus,
		} as const;
		const pressClose = () =>
			fireEvent.click(screen.getByRole('button', { name: 'Close' }));

		beforeEach(() => {
			vi.resetAllMocks();
		});

		it('runs when × is pressed, and returnFocus doesn’t', () => {
			const result = renderSnackbar();
			act(() => result.current.show(failure));

			pressClose();

			expect(onClose).toHaveBeenCalledTimes(1);
			expect(returnFocus).not.toHaveBeenCalled();
		});

		it('doesn’t run while a layer has a place for the bar, and focus goes to that layer’s own control', () => {
			renderWithLayers();
			act(() => setModalOpen(true));
			act(() => snackbar.show(failure));

			pressClose();

			expect(onClose).not.toHaveBeenCalled();
			expect(document.activeElement).toBe(
				screen.getByRole('button', { name: 'Date' }),
			);
		});

		it('sends focus back to the button that made the change while it’s in the layer', () => {
			renderWithLayers();
			act(() => setModalOpen(true));
			const moveTo = document.createElement('button');
			modal().append(moveTo);
			act(() => snackbar.show({ ...failure, origin: { current: moveTo } }));

			pressClose();

			expect(document.activeElement).toBe(moveTo);
		});

		it('runs once the layer the bar was shown in has closed', () => {
			renderWithLayers();
			act(() => setModalOpen(true));
			act(() => snackbar.show(failure));
			act(() => setModalOpen(false));

			pressClose();

			expect(onClose).toHaveBeenCalledOnce();
		});

		it('doesn’t run when the bar’s button is pressed and its result replaces the bar', async () => {
			const result = renderSnackbar();
			const tryAgain = async () =>
				result.current.show({ message: 'Restored Dinner' });
			act(() =>
				result.current.show({
					...failure,
					action: { label: 'Try again', run: tryAgain },
				}),
			);

			await act(async () => {
				fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
			});

			expect(screen.getByRole('status').textContent).toBe('Restored Dinner');
			expect(onClose).not.toHaveBeenCalled();
		});

		it('doesn’t run when another message replaces the bar', () => {
			const result = renderSnackbar();
			act(() => result.current.show(failure));

			act(() => result.current.show({ message: 'Added to Fri, Nov 27' }));

			expect(onClose).not.toHaveBeenCalled();
		});

		it('doesn’t run when the user leaves the page', () => {
			const { unmount } = renderWithLayers();
			act(() => snackbar.show(failure));

			unmount();

			expect(onClose).not.toHaveBeenCalled();
		});
	});

	describe('the bar’s button', () => {
		// Shows a message with Undo wherever the bar draws now, then presses Undo and has it fail.
		const failUndo = async () => {
			act(() =>
				snackbar.show({
					message: 'Moved to Fri, Sep 25',
					action: {
						label: 'Undo',
						run: async () =>
							snackbar.show({
								message: "Couldn't undo the move.",
								tone: 'failure',
								action: { label: 'Try again', run: vi.fn(async () => {}) },
								onClose: vi.fn(),
							}),
					},
					onClose: vi.fn(),
				}),
			);
			await act(async () => {
				fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
			});
		};

		it('shows it’s working, and doesn’t run again, until its result shows, even once its action has finished', async () => {
			const { run, finish } = pendingRun();
			const result = renderSnackbar();
			act(() =>
				result.current.show({
					message: 'Moved to Fri, Sep 25',
					action: { label: 'Undo', run },
					onClose: vi.fn(),
				}),
			);
			const undo = screen.getByRole('button', { name: 'Undo' });
			expect(undo.getAttribute('aria-disabled')).toBeNull();

			fireEvent.click(undo);
			await act(async () => finish());

			expect(undo.getAttribute('aria-disabled')).toBe('true');
			fireEvent.click(undo);
			expect(run).toHaveBeenCalledTimes(1);

			act(() => result.current.show({ message: 'Moved back to Thu, Sep 24' }));

			expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
		});

		it('still shows it’s working, and doesn’t run again, when a modal closes and the bar moves to the page', () => {
			const { run } = pendingRun();
			renderWithLayers();
			act(() => setModalOpen(true));
			act(() =>
				snackbar.show({
					message: 'Moved to Fri, Sep 25',
					action: { label: 'Undo', run },
					onClose: vi.fn(),
				}),
			);
			fireEvent.click(within(modal()).getByRole('button', { name: 'Undo' }));

			act(() => setModalOpen(false));

			const undo = within(pageBar()).getByRole('button', { name: 'Undo' });
			expect(undo.getAttribute('aria-disabled')).toBe('true');
			fireEvent.click(undo);
			expect(run).toHaveBeenCalledTimes(1);
		});

		it('still shows it’s working, and doesn’t run again, when a modal opens and the bar moves into it', () => {
			const { run } = pendingRun();
			renderWithLayers();
			act(() =>
				snackbar.show({
					message: "Couldn't undo the move.",
					tone: 'failure',
					action: { label: 'Try again', run },
					onClose: vi.fn(),
				}),
			);
			fireEvent.click(
				within(pageBar()).getByRole('button', { name: 'Try again' }),
			);

			act(() => setModalOpen(true));

			const tryAgain = within(modal()).getByRole('button', {
				name: 'Try again',
			});
			expect(tryAgain.getAttribute('aria-disabled')).toBe('true');
			fireEvent.click(tryAgain);
			expect(run).toHaveBeenCalledTimes(1);
		});

		it('shows only its own message’s work when that message replaces one still working', async () => {
			const first = pendingRun();
			const second = pendingRun();
			const result = renderSnackbar();
			const showWithUndo = (message: string, run: () => Promise<void>) =>
				act(() =>
					result.current.show({
						message,
						action: { label: 'Undo', run },
						onClose: vi.fn(),
					}),
				);
			const undo = () => screen.getByRole('button', { name: 'Undo' });
			showWithUndo('Moved to Fri, Sep 25', first.run);
			fireEvent.click(undo());

			showWithUndo('Deleted Dinner', second.run);

			expect(undo().getAttribute('aria-disabled')).toBeNull();

			fireEvent.click(undo());
			await act(async () => first.finish());

			expect(second.run).toHaveBeenCalledTimes(1);
			expect(undo().getAttribute('aria-disabled')).toBe('true');
		});

		it('passes focus to the next message’s button when its action shows one', async () => {
			renderWithLayers();

			await failUndo();

			expect(document.activeElement).toBe(
				screen.getByRole('button', { name: 'Try again' }),
			);
		});

		it('gives a message shown by anything else no focus', () => {
			const result = renderSnackbar();

			act(() =>
				result.current.show({
					message: 'Moved to Fri, Sep 25',
					action: { label: 'Undo', run: vi.fn(async () => {}) },
					onClose: vi.fn(),
				}),
			);

			expect(document.activeElement).toBe(document.body);
		});

		it('sends focus where the new message says when its action shows a message with no button, such as the day an Undo put a meal back on', async () => {
			const result = renderSnackbar();
			const toOldDay = vi.fn();
			const undo = vi.fn(async () => {
				result.current.show({
					message: 'Moved back to Thu, Sep 24',
					returnFocus: toOldDay,
				});
			});
			act(() =>
				result.current.show({
					message: 'Moved to Fri, Sep 25',
					action: { label: 'Undo', run: undo },
					onClose: vi.fn(),
				}),
			);

			await act(async () => {
				fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
			});

			expect(toOldDay).toHaveBeenCalledTimes(1);
			expect(screen.getByRole('status').textContent).toBe(
				'Moved back to Thu, Sep 24',
			);
		});

		it('leaves focus alone for a message shown with no button press before it', () => {
			const result = renderSnackbar();
			const returnFocus = vi.fn();
			act(() =>
				result.current.show({ message: 'Moved to Fri, Sep 25', returnFocus }),
			);

			act(() => result.current.show({ message: 'Added to Fri, Nov 27' }));

			expect(returnFocus).not.toHaveBeenCalled();
		});

		it('leaves focus where × put it when its action shows a message with no button after ×', async () => {
			const { run: work, finish } = pendingRun();
			const result = renderSnackbar();
			const toDay = vi.fn();
			const toRestoredMeal = vi.fn();
			const undo = async () => {
				await work();
				result.current.show({
					message: 'Restored Dinner',
					returnFocus: toRestoredMeal,
				});
			};
			act(() =>
				result.current.show({
					message: 'Deleted Dinner',
					action: { label: 'Undo', run: undo },
					onClose: toDay,
				}),
			);
			fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
			fireEvent.click(screen.getByRole('button', { name: 'Close' }));
			expect(screen.queryByText('Deleted Dinner')).toBeNull();

			await act(async () => finish());

			expect(screen.getByRole('status').textContent).toBe('Restored Dinner');
			expect(toRestoredMeal).not.toHaveBeenCalled();
			expect(toDay).toHaveBeenCalledTimes(1);
		});

		it('gives the next message’s button no focus when its action shows one after ×', async () => {
			const { run: work, finish } = pendingRun();
			const result = renderSnackbar();
			const undo = async () => {
				await work();
				result.current.show({
					message: "Couldn't undo the delete.",
					tone: 'failure',
					action: { label: 'Try again', run: vi.fn(async () => {}) },
					onClose: vi.fn(),
				});
			};
			act(() =>
				result.current.show({
					message: 'Deleted Dinner',
					action: { label: 'Undo', run: undo },
					onClose: vi.fn(),
				}),
			);
			fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
			fireEvent.click(screen.getByRole('button', { name: 'Close' }));
			expect(screen.queryByText('Deleted Dinner')).toBeNull();

			await act(async () => finish());

			expect(
				screen.queryByRole('button', { name: 'Try again' }),
			).not.toBeNull();
			expect(document.activeElement).toBe(document.body);
		});

		describe('Undo pressed in a sheet', () => {
			const toMeal = vi.fn();
			const sheet = () => screen.getByTestId('more');

			// Opens the sheet with "Deleted Dinner" in it and presses Undo, which saves until `finishUndo`.
			const pressUndoInSheet = (onResult: () => void) => {
				const { run: save, finish } = pendingRun();
				renderWithLayers();
				act(() => setLayers(['more']));
				act(() =>
					snackbar.show({
						message: 'Deleted Dinner',
						action: {
							label: 'Undo',
							run: async () => {
								await save();
								onResult();
							},
						},
						onClose: vi.fn(),
					}),
				);
				fireEvent.click(within(sheet()).getByRole('button', { name: 'Undo' }));
				return { finishUndo: () => act(async () => finish()) };
			};

			const showRestored = () =>
				snackbar.show({ message: 'Restored Dinner', returnFocus: toMeal });

			beforeEach(() => {
				vi.resetAllMocks();
			});

			it('keeps focus in a sheet that stays open, and leaves the page behind it alone, even once it closes', async () => {
				const { finishUndo } = pressUndoInSheet(showRestored);

				await finishUndo();

				expect(within(sheet()).queryByText('Restored Dinner')).not.toBeNull();
				expect(document.activeElement).toBe(
					within(sheet()).getByRole('button', { name: 'Date' }),
				);

				act(() => setLayers([]));
				expect(toMeal).not.toHaveBeenCalled();
			});

			it('runs the page’s focus step when the sheet goes as the result shows, such as with the card of the meal an Undo moved', async () => {
				const { finishUndo } = pressUndoInSheet(() => {
					showRestored();
					setLayers([]);
				});

				await finishUndo();

				expect(within(pageBar()).queryByText('Restored Dinner')).not.toBeNull();
				expect(toMeal).toHaveBeenCalledOnce();
			});

			it('runs the page’s focus step when the sheet closed before the Undo finished', async () => {
				const { finishUndo } = pressUndoInSheet(showRestored);
				act(() => setLayers([]));
				expect(toMeal).not.toHaveBeenCalled();

				await finishUndo();

				expect(toMeal).toHaveBeenCalledOnce();
			});

			it('puts focus on Try again in the sheet when it fails, and keeps focus in the sheet once Try again works', async () => {
				const { finishUndo } = pressUndoInSheet(() =>
					snackbar.show({
						message: "Couldn't undo the delete.",
						tone: 'failure',
						action: { label: 'Try again', run: async () => showRestored() },
						onClose: vi.fn(),
					}),
				);

				await finishUndo();

				const tryAgain = within(sheet()).getByRole('button', {
					name: 'Try again',
				});
				expect(document.activeElement).toBe(tryAgain);

				await act(async () => {
					fireEvent.click(tryAgain);
				});

				expect(within(sheet()).queryByText('Restored Dinner')).not.toBeNull();
				expect(document.activeElement).toBe(
					within(sheet()).getByRole('button', { name: 'Date' }),
				);
				expect(toMeal).not.toHaveBeenCalled();
			});
		});

		describe('Try again, which took focus when it first showed', () => {
			const failUndoThenLeaveTryAgain = async () => {
				await failUndo();
				expect(document.activeElement).toBe(
					screen.getByRole('button', { name: 'Try again' }),
				);
				act(() => (document.activeElement as HTMLElement).blur());
			};

			it('takes no focus when the bar moves from a layer to the page', async () => {
				renderWithLayers();
				act(() => setModalOpen(true));
				await failUndoThenLeaveTryAgain();

				act(() => setModalOpen(false));

				expect(within(pageBar()).queryByText('Try again')).not.toBeNull();
				expect(document.activeElement).toBe(document.body);
			});

			it('takes no focus when the bar comes back to the page from a modal', async () => {
				renderWithLayers();
				await failUndoThenLeaveTryAgain();

				act(() => setModalOpen(true));
				expect(within(modal()).queryByText('Try again')).not.toBeNull();
				expect(document.activeElement).toBe(document.body);

				act(() => setModalOpen(false));
				expect(within(pageBar()).queryByText('Try again')).not.toBeNull();
				expect(document.activeElement).toBe(document.body);
			});

			it('takes no focus when the bar comes back to a modal from a question over it', async () => {
				renderWithLayers();
				act(() => setModalOpen(true));
				await failUndoThenLeaveTryAgain();

				act(() => barLayer.set('question'));
				expect(screen.queryByText('Try again')).toBeNull();

				act(() => barLayer.set('modal'));
				expect(within(modal()).queryByText('Try again')).not.toBeNull();
				expect(document.activeElement).toBe(document.body);
			});
		});
	});
});
