import { hashPassword, verifyPassword } from '@/lib/password';

describe('Tests on password helpers', () => {
  test('Should hash a password with a random scrypt salt', async () => {
    const first = await hashPassword('Password123!');
    const second = await hashPassword('Password123!');

    expect(first).toMatch(/^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
    expect(second).not.toBe(first);
  });

  test('Should verify the correct password', async () => {
    const hash = await hashPassword('Password123!');

    expect(await verifyPassword('Password123!', hash)).toBe(true);
  });

  test('Should reject an incorrect password', async () => {
    const hash = await hashPassword('Password123!');

    expect(await verifyPassword('Password456!', hash)).toBe(false);
  });

  test('Should reject malformed hashes', async () => {
    expect(await verifyPassword('Password123!', '')).toBe(false);
    expect(await verifyPassword('Password123!', 'bcrypt:salt:hash')).toBe(false);
    expect(await verifyPassword('Password123!', 'scrypt:salt')).toBe(false);
  });
});
