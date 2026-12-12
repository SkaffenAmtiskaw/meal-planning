/**
 * The widths the meal form's size containers switch at, read in a CSS module as `@container <container> (--<name>)`,
 * such as `@container dish (--dish-one-line)`.
 * A container query can't read a CSS variable or a custom media name, so the build swaps each name for its condition.
 * `em` here is the font size of the container queried.
 */

// The width a dish's content needs to fit on one line. The three-column switch builds on it, so the dish row, its
// panel and the form's columns move together.
const dishOneLine = '32em';

module.exports = {
	// Measured on the dish's box, inside its border and padding.
	'--dish-one-line': `(width >= ${dishOneLine})`,
	// Measured on the form's left pane. 342px is what sits beside a dish's content there: the Meal column 280px, the
	// dishes pane's `lg` padding 2 × 20px, and the dish box's `xs` padding and 1px border 2 × 11px.
	'--meal-form-three-columns': `(width >= calc(${dishOneLine} + 342px))`,
};
