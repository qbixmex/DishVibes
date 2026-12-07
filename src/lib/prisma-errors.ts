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

export const isPrismaErrorCode = (error: unknown, code: string): boolean =>
  asPrismaError(error)?.code === code;

export const getUniqueConstraintFields = (error: unknown): string[] => {
  const target = asPrismaError(error)?.meta?.target;

  if (!target) return [];

  const fields = Array.isArray(target) ? target : [target];

  return fields.map((field) => String(field));
};
