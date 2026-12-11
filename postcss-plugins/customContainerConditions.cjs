const customNamePattern = require("./customNamePattern.cjs");

/**
 * A container query can't read a CSS variable, and postcss-custom-media rewrites only `@media`, so CSS modules name a
 * container's widths with a condition name, such as `@container dish (--dish-one-line)`, and this swaps each name for
 * its condition. The conditions come from a `containerConditions.cjs` beside the code that reads them.
 */
module.exports = (conditions) => ({
	postcssPlugin: "custom-container-conditions",
	Once(root) {
		root.walkAtRules("container", (atRule) => {
			atRule.params = atRule.params.replace(
				customNamePattern,
				(name, bareName) => conditions[bareName] ?? name,
			);
		});
	},
});
module.exports.postcss = true;
