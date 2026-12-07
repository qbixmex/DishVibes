import { createUserSchema, editUserSchema } from '@/shared/schemas';

const validCreateData = {
  name: 'John Doe',
  username: 'john.doe',
  email: 'john.doe@example.com',
  imageUrl: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
  password: 'password123',
  passwordConfirmation: 'password123',
  roles: ['user'] as const,
  isActive: true,
};

describe('Tests on the create user schema', () => {
  test('Should accept valid data', () => {
    const result = createUserSchema.safeParse({ ...validCreateData });

    expect(result.success).toBe(true);
  });

  test('Should allow an empty image URL', () => {
    const result = createUserSchema.safeParse({
      ...validCreateData,
      imageUrl: '',
    });

    expect(result.success).toBe(true);
  });

  test('Should reject an invalid image URL', () => {
    const result = createUserSchema.safeParse({
      ...validCreateData,
      imageUrl: 'not-a-url',
    });

    expect(result.success).toBe(false);
  });

  test('Should reject an invalid email', () => {
    const result = createUserSchema.safeParse({
      ...validCreateData,
      email: 'not-an-email',
    });

    expect(result.success).toBe(false);
  });

  test('Should reject mismatched passwords', () => {
    const result = createUserSchema.safeParse({
      ...validCreateData,
      passwordConfirmation: 'another-password',
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Passwords do not match');
    }
  });

  test('Should require at least one role', () => {
    const result = createUserSchema.safeParse({
      ...validCreateData,
      roles: [],
    });

    expect(result.success).toBe(false);
  });
});

describe('Tests on the edit user schema', () => {
  test('Should allow empty passwords', () => {
    const result = editUserSchema.safeParse({
      ...validCreateData,
      password: '',
      passwordConfirmation: '',
    });

    expect(result.success).toBe(true);
  });

  test('Should reject a password without its confirmation', () => {
    const result = editUserSchema.safeParse({
      ...validCreateData,
      password: 'password123',
      passwordConfirmation: '',
    });

    expect(result.success).toBe(false);
  });

  test('Should reject mismatched passwords when both are provided', () => {
    const result = editUserSchema.safeParse({
      ...validCreateData,
      password: 'password123',
      passwordConfirmation: 'password456',
    });

    expect(result.success).toBe(false);
  });
});
