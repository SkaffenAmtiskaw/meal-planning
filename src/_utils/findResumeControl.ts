// What Tab can reach. A negative tabindex takes an element out of the Tab order.
const CONTROLS = [
	'a[href]',
	'button',
	'input',
	'select',
	'textarea',
	'[tabindex]',
]
	.map(
		(control) => `${control}:not(:disabled, [type="hidden"], [tabindex^="-"])`,
	)
	.join(', ');

/**
 * The control where a user carries on in a box: a modal's after something else in
 * it had focus, or one that floats over the page as the jump key goes to it.
 * It's the one marked `data-autofocus`, which is where focus starts when a modal
 * opens, or else the first one after the box's header, if it has one. The header
 * is left out because its first control usually closes the modal. Controls
 * inside `skip` don't count. With no such control, it's the box itself, so focus
 * stays in the modal.
 */
export const findResumeControl = (
	box: HTMLElement,
	skip: HTMLElement | null,
): HTMLElement => {
	const usable = [...box.querySelectorAll<HTMLElement>(CONTROLS)].filter(
		(control) => !skip?.contains(control),
	);
	const header = box.querySelector('header');
	const isAfterHeader = (control: HTMLElement) =>
		!header ||
		(!header.contains(control) &&
			Boolean(
				header.compareDocumentPosition(control) &
					Node.DOCUMENT_POSITION_FOLLOWING,
			));

	return (
		usable.find((control) => control.hasAttribute('data-autofocus')) ??
		usable.find(isAfterHeader) ??
		box
	);
};
