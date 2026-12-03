// The helpers the routine check scripts share, such as vercelDeployCheck.ts.
// It uses Node's built-in modules only, because the scripts that import it run
// in workflow jobs with no `pnpm install` beside a secret (see docs/ci.md).
// Usage: const { fail, required, readReported } = routineCheck('errors:check');

import { existsSync, readFileSync } from 'node:fs';

// `command` is the pnpm script that runs the check, which starts each error
// message so a workflow log shows which check failed.
export const routineCheck = (command: string) => {
	// Prints the message and stops the run.
	const fail = (message: string): never => {
		console.error(`${command}: ${message}`);
		process.exit(1);
	};

	// The env var's value, or a stop if it isn't set.
	const required = (name: string): string =>
		process.env[name] || fail(`${name} isn't set`);

	// The reported list a workflow restores from its cache, or a stop if the
	// file is missing, isn't JSON or fails `isValid`, whose failure message
	// names the list's shape.
	const readReported = <T>(
		path: string,
		isValid: (list: unknown) => list is T,
		shape: string,
	): T => {
		if (!existsSync(path)) {
			return fail(`the reported list ${path} doesn't exist`);
		}
		let list: unknown;
		try {
			list = JSON.parse(readFileSync(path, 'utf8'));
		} catch {
			return fail(`the reported list ${path} isn't valid JSON`);
		}
		if (!isValid(list)) {
			return fail(`the reported list ${path} isn't ${shape}`);
		}
		return list;
	};

	return { fail, required, readReported };
};
