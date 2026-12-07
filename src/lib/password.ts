import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';

const SCHEME = 'scrypt';
const SALT_LENGTH = 16;
const KEY_LENGTH = 64;

const deriveKey = (password: string, salt: string): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(derivedKey);
    });
  });

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_LENGTH).toString('hex');
  const derivedKey = await deriveKey(password, salt);

  return `${SCHEME}:${salt}:${derivedKey.toString('hex')}`;
};

export const verifyPassword = async (
  password: string,
  storedHash: string,
): Promise<boolean> => {
  const [scheme, salt, hash] = storedHash.split(':');

  if (scheme !== SCHEME || !salt || !hash) return false;

  const expectedKey = Buffer.from(hash, 'hex');
  const derivedKey = await deriveKey(password, salt);

  if (expectedKey.length !== derivedKey.length) return false;

  return timingSafeEqual(expectedKey, derivedKey);
};
