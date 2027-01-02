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

/**
 * Hashes a password with scrypt and a random salt.
 *
 * The salt is generated per call with `randomBytes`, so hashing the same
 * password twice returns different values. The result is a self-describing
 * string in the form `scrypt:<salt>:<derivedKey>` that `verifyPassword`
 * understands. Node's `crypto` is used, so this helper only runs on the server;
 * derivation failures reject with the original crypto error.
 *
 * @param password - Plain-text password to hash.
 * @returns The encoded `scrypt:salt:key` hash safe to store in the database.
 *
 * @example
 * const passwordHash = await hashPassword('CorrectHorseBattery1!');
 * // "scrypt:9f1c...:7a02..."
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(SALT_LENGTH).toString('hex');
  const derivedKey = await deriveKey(password, salt);

  return `${SCHEME}:${salt}:${derivedKey.toString('hex')}`;
};

/**
 * Checks a plain-text password against a hash produced by `hashPassword`.
 *
 * Returns `false` for malformed or unsupported hashes (wrong scheme, missing
 * salt or key) and compares the derived keys with `timingSafeEqual` to avoid
 * leaking information through timing. Only runs on the server because it uses
 * Node's `crypto`.
 *
 * @param password - Plain-text password to verify.
 * @param storedHash - Hash previously returned by `hashPassword`.
 * @returns `true` when the password matches the stored hash.
 *
 * @example
 * const isValid = await verifyPassword('CorrectHorseBattery1!', storedHash);
 *
 * if (!isValid) {
 *   console.error('Invalid credentials');
 * }
 */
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
