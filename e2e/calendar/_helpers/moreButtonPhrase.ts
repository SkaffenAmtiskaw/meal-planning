/**
 * What a screen reader hears when focus lands on a list card's ⋯ button. On
 * desktop it opens a menu, and on a phone a sheet, which is a dialog. While
 * the card saves a move, the button is disabled.
 */
export const moreButtonPhrase = (
	mealName: string,
	popup: 'menu' | 'dialog',
	{ disabled = false } = {},
): string =>
	[
		`button, More actions for ${mealName}`,
		...(disabled ? ['disabled'] : []),
		'not expanded',
		`has popup ${popup}`,
	].join(', ');
