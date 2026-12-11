const customNamePattern = require("./customNamePattern.cjs");

/**
 * The plugins that swap custom media and container condition names leave a name they don't know in place, and a
 * browser never matches it, so a mistyped name would switch nothing with no error. Any name still in an `@media` or
 * `@container` query once every plugin has run fails the build, so this is listed last.
 */
module.exports = () => ({
	postcssPlugin: "unknown-custom-names",
	OnceExit(root) {
		root.walkAtRules(/^(media|container)$/, (atRule) => {
			const unknown = atRule.params.match(customNamePattern);
			if (unknown) {
				throw atRule.error(
					`Unknown custom name ${unknown[0]} in @${atRule.name}`,
				);
			}
		});
	},
});
module.exports.postcss = true;
