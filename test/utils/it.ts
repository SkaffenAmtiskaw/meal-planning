import { it as baseIt } from 'vitest';
import type { Assertion, TestContext } from 'vitest';

import { ACCESS_LEVELS, type AccessLevel as Level } from '@/_models/user';

const LEVELS_ASCENDING = [...ACCESS_LEVELS].reverse();

type EnhancedAssertion<T> = Assertion<T> & {
	onlyAtLevel: (assertionLevel: Level) => EnhancedAssertion<T>;
	atMinLevel: (assertionLevel: Level) => EnhancedAssertion<T>;
	atMaxLevel: (assertionLevel: Level) => EnhancedAssertion<T>;
};

type CustomExpect = <T>(value: T) => EnhancedAssertion<T>;

type AccessLevelTestContext = Omit<TestContext, 'expect'> & {
	accessLevel: Level;
	expect: CustomExpect;
};

const byAccessLevels = (
	name: string,
	fn: (context: AccessLevelTestContext) => void | Promise<void>,
) => {
	for (const testLevel of LEVELS_ASCENDING) {
		baseIt(`${name} - ${testLevel}`, async ({ expect, ...context }) => {
			const extendedExpect: CustomExpect = <T>(
				value: T,
			): EnhancedAssertion<T> => {
				const assertion = expect(value);

				return Object.assign(assertion, {
					onlyAtLevel: (assertionLevel: Level) =>
						assertionLevel === testLevel ? assertion : assertion.not,
					atMinLevel: (assertionLevel: Level) =>
						LEVELS_ASCENDING.indexOf(testLevel) >=
						LEVELS_ASCENDING.indexOf(assertionLevel)
							? assertion
							: assertion.not,
					atMaxLevel: (assertionLevel: Level) =>
						LEVELS_ASCENDING.indexOf(testLevel) <=
						LEVELS_ASCENDING.indexOf(assertionLevel)
							? assertion
							: assertion.not,
				}) as unknown as EnhancedAssertion<T>;
			};

			await fn({ ...context, accessLevel: testLevel, expect: extendedExpect });
		});
	}
};

export const it = Object.assign(baseIt, { byAccessLevels });
