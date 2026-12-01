/**
 * Puts the cursor in a dish's row, on the control its row marks with
 * `data-dish-focus`: the name field on a computer, or the expand arrow on a
 * phone, where focusing the name would open the saved list and the keyboard.
 */
export const focusDish = (key: string) =>
	document
		.querySelector<HTMLElement>(`[data-dish-key="${key}"] [data-dish-focus]`)
		?.focus();
