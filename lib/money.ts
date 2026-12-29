/** "$4.50" for 450. */
export const formatCents = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** "$8" for 800, and "$4.50" for 450. */
export const formatShort = (cents: number) => (cents % 100 ? formatCents(cents) : `$${cents / 100}`);
