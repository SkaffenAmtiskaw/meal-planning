// Prints the source file beside each test that `vitest related` would run for
// the given files, so the pre-commit coverage check can measure them too. A
// change to a shared hook can leave a branch in a file that uses it
// unreachable, and that file's own test is where its coverage drops.
// Usage: node scripts/relatedSources.ts <file>...

import { existsSync } from 'node:fs';
import { relative } from 'node:path';

import { createVitest } from 'vitest/node';

const vitest = await createVitest('test', {
	related: process.argv.slice(2),
	run: true,
	watch: false,
});
const specs = await vitest.getRelevantTestSpecifications();
await vitest.close();

for (const { moduleId } of specs) {
	const source = moduleId.replace(/\.test\.(tsx?)$/, '.$1');
	if (source !== moduleId && existsSync(source)) {
		console.log(relative(process.cwd(), source));
	}
}
