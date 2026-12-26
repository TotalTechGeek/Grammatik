// @ts-check

// A grammar's actions are written by its author and run over lists as long as the input makes them, so none of the
// engine's limits apply.
export const UNLIMITED = { maxArrayLength: Infinity, maxStringLength: Infinity, maxIterations: Infinity, maxRuleDepth: Infinity }
