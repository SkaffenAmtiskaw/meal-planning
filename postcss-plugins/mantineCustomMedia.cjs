const { DEFAULT_THEME } = require("@mantine/core");

/**
 * A media query can't read a CSS variable, so CSS modules name Mantine's breakpoints with custom media, such as
 * `@media (--mantine-sm-and-below)`, and postcss-custom-media turns each name into its query.
 * The config can't load the app's theme, so these are Mantine's defaults: a breakpoint the theme overrides needs changing here too.
 * min-width and max-width include the breakpoint itself, so the queries that leave it out use range syntax.
 */
function queriesFor(name, width) {
	return {
		[`--mantine-${name}-and-below`]: `(max-width: ${width})`,
		[`--mantine-${name}-and-above`]: `(min-width: ${width})`,
		[`--mantine-below-${name}`]: `(width < ${width})`,
		[`--mantine-above-${name}`]: `(width > ${width})`,
	};
}

const customMedia = Object.entries(DEFAULT_THEME.breakpoints).flatMap(
	([name, width]) => Object.entries(queriesFor(name, width)),
);

/**
 * Adds the custom media to each file, ahead of postcss-custom-media, which reads only a file's own definitions.
 * postcss-custom-media leaves a name it doesn't know in place, and a browser never matches it, so a mistyped name
 * would switch nothing off with no error. Any name still there once every plugin has run fails the build.
 */
module.exports = () => ({
	postcssPlugin: "mantine-custom-media",
	Once(root, { AtRule }) {
		root.prepend(
			customMedia.map(
				([name, query]) =>
					new AtRule({ name: "custom-media", params: `${name} ${query}` }),
			),
		);
	},
	OnceExit(root) {
		root.walkAtRules("media", (atRule) => {
			const unknown = atRule.params.match(/\(\s*--[\w-]+\s*\)/);
			if (unknown) {
				throw atRule.error(`Unknown custom media name ${unknown[0]}`);
			}
		});
	},
});
module.exports.postcss = true;
