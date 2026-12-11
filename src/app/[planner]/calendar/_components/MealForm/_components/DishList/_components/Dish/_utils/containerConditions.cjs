/**
 * The widths the dish's size container switches at, read in a CSS module as `@container dish (--dish-one-line)`.
 * A container query can't read a CSS variable or a custom media name, so postcss.config.cjs lists this file and the
 * build swaps each name for its condition. `em` here is the dish box's font size.
 */
module.exports = {
	// Measured on the dish's box, inside its border and padding.
	'--dish-one-line': '(width >= 32em)',
};
