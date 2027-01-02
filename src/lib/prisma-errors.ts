type PrismaErrorLike = Readonly<{
  code?: string;
  meta?: Readonly<{
    target?: string[] | string;
  }>;
}>;

const asPrismaError = (error: unknown): PrismaErrorLike | null => {
  if (typeof error !== 'object' || error === null) return null;
  if (!('code' in error)) return null;

  return error as PrismaErrorLike;
};

/**
 * Checks whether an unknown caught value is a Prisma error with the given code.
 *
 * Safe to call with anything: non-object values and objects without a `code`
 * property simply return `false`, so it can be used in `catch` blocks without
 * an extra `instanceof` check.
 *
 * @param error - The caught value to inspect.
 * @param code - Prisma error code to match, for example `P2002` for unique constraint violations.
 * @returns `true` when the error exposes the given Prisma code.
 *
 * @example
 * try {
 *   await prisma.category.create({ data: { name: 'Burgers', slug: 'burgers' } });
 * } catch (error) {
 *   if (isPrismaErrorCode(error, 'P2002')) {
 *     console.error('A category with that name or slug already exists');
 *   }
 * }
 */
export const isPrismaErrorCode = (error: unknown, code: string): boolean =>
  asPrismaError(error)?.code === code;

/**
 * Reads the offending column names from a Prisma unique constraint error.
 *
 * Prisma reports `meta.target` either as an array or as a single string, so
 * both shapes are normalized into an array of strings. Anything that is not a
 * Prisma-like error, or has no target, returns an empty array instead of
 * throwing.
 *
 * @param error - The caught value to inspect, usually a `P2002` error.
 * @returns The constraint field names, or an empty array when they cannot be read.
 *
 * @example
 * try {
 *   await prisma.category.create({ data: { name: 'Burgers', slug: 'burgers' } });
 * } catch (error) {
 *   const fields = getUniqueConstraintFields(error);
 *
 *   if (fields.includes('slug')) {
 *     console.error('That category slug is already taken');
 *   }
 * }
 */
export const getUniqueConstraintFields = (error: unknown): string[] => {
  const target = asPrismaError(error)?.meta?.target;

  if (!target) return [];

  const fields = Array.isArray(target) ? target : [target];

  return fields.map((field) => String(field));
};
