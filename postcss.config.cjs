module.exports = {
	plugins: [
		require("postcss-preset-mantine"),
		require("./postcss-plugins/mantineCustomMedia.cjs"),
		// The package is an ES module, so require returns its namespace.
		require("postcss-custom-media").default,
		require("./postcss-plugins/customContainerConditions.cjs")(
			require("./src/app/[planner]/calendar/_components/MealForm/_components/DishList/_components/Dish/_utils/containerConditions.cjs"),
		),
		// Last, so it sees every name the plugins above left unswapped.
		require("./postcss-plugins/unknownCustomNames.cjs"),
	],
};
