import {
  getUniqueConstraintFields,
  isPrismaErrorCode,
} from '@/lib/prisma-errors';

describe('Tests on Prisma error helpers', () => {
  test('Should detect a Prisma error code', () => {
    expect(isPrismaErrorCode({ code: 'P2002' }, 'P2002')).toBe(true);
    expect(isPrismaErrorCode({ code: 'P2025' }, 'P2002')).toBe(false);
  });

  test('Should ignore non Prisma errors', () => {
    expect(isPrismaErrorCode(new Error('connection lost'), 'P2002')).toBe(false);
    expect(isPrismaErrorCode(null, 'P2002')).toBe(false);
    expect(isPrismaErrorCode('P2002', 'P2002')).toBe(false);
  });

  test('Should extract an array of unique constraint fields', () => {
    expect(
      getUniqueConstraintFields({
        code: 'P2002',
        meta: { target: ['email', 'username'] },
      }),
    ).toEqual(['email', 'username']);
  });

  test('Should extract a single unique constraint field', () => {
    expect(
      getUniqueConstraintFields({
        code: 'P2002',
        meta: { target: 'email' },
      }),
    ).toEqual(['email']);
  });

  test('Should return an empty list when the target is missing', () => {
    expect(getUniqueConstraintFields({ code: 'P2002' })).toEqual([]);
    expect(getUniqueConstraintFields(new Error('boom'))).toEqual([]);
    expect(getUniqueConstraintFields(null)).toEqual([]);
  });
});
