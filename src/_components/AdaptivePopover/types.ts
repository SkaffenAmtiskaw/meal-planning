/**
 * What a screen reader calls the popover or sheet. A popover with a title
 * shows it at its top and is named by it, and the sheet on phones shows the
 * same title. One with no title on desktop takes the name its caller gives,
 * such as its button's name, and its sheet on phones has a title of its own.
 */
export type AdaptivePopoverNaming =
	| { title: string; name?: never; sheetTitle?: never }
	| { title?: never; name: string; sheetTitle: string };
