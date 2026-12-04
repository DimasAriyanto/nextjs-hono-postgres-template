/**
 * True when Postgres rejected a statement because of a foreign key (SQLSTATE 23503).
 * Drizzle wraps the driver error, so the code may sit on `cause`.
 */
export function isForeignKeyViolation(error: unknown): boolean {
	const code = (value: unknown) => (value as { code?: unknown } | undefined)?.code;

	return code(error) === '23503' || code((error as { cause?: unknown } | undefined)?.cause) === '23503';
}
