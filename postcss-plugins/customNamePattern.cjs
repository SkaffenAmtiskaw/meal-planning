/**
 * A custom name in a query's parentheses, such as `(--dish-one-line)`, with the bare name captured. The plugins that
 * swap names and the check for names left unswapped share it, so a name the swap can't see is one the check can't miss.
 */
module.exports = /\(\s*(--[\w-]+)\s*\)/g;
