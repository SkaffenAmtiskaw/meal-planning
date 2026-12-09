module.exports = {
	plugins: [
		require("postcss-preset-mantine"),
		require("./postcss-plugins/mantineCustomMedia.cjs"),
		// The package is an ES module, so require returns its namespace.
		require("postcss-custom-media").default,
	],
};
