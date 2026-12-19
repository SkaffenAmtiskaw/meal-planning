/**
 * better-auth's own collections (user, account, session, verification, rateLimit) are reached only
 * through these functions, so better-auth stays the only code that knows how its data is stored.
 */
export { addAuthUserPassword } from './addPassword';
export { changeAuthUserEmail } from './changeEmail';
export { deleteAuthUser } from './delete';
export { findAuthUser } from './find';
export { getAuthUserEmailStatus } from './getEmailStatus';
export { linkAuthUserAccount } from './linkAccount';
