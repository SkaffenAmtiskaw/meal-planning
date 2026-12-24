import { mergeTests } from '@playwright/test';

import { test as clientIp } from './clientIp';
import { test as databaseConnections } from './databaseConnections';
import { test as interactivePages } from './interactivePages';

// The test specs import: each test gets its own client IP and page loads that wait until the page is interactive,
// and each worker its database connections.
export const test = mergeTests(databaseConnections, clientIp, interactivePages);
