import {
  DEFAULT_USERS_PER_PAGE,
  getUsersPerPageOptions,
  resolveUsersPerPage,
} from '@/shared/constants/user';

describe('Tests on the users per-page helpers', () => {
  test('Should offer every page size option', () => {
    expect(getUsersPerPageOptions()).toEqual([
      8,
      12,
      24,
      50,
      100,
      'all',
    ]);
  });

  test('Should resolve valid values', () => {
    expect(resolveUsersPerPage('12')).toBe(12);
    expect(resolveUsersPerPage('100')).toBe(100);
    expect(resolveUsersPerPage('all')).toBe('all');
    expect(resolveUsersPerPage(50)).toBe(50);
  });

  test('Should fall back to the default for invalid values', () => {
    for (const value of [undefined, null, '', 'abc', '0', '-8', '8.5', 0, 0.5]) {
      expect(resolveUsersPerPage(value)).toBe(DEFAULT_USERS_PER_PAGE);
    }
  });

  test('Should reject sizes that are not offered', () => {
    expect(resolveUsersPerPage('16')).toBe(DEFAULT_USERS_PER_PAGE);
    expect(resolveUsersPerPage(16)).toBe(DEFAULT_USERS_PER_PAGE);
  });

  test('Should trim and lowercase string values', () => {
    expect(resolveUsersPerPage('  ALL  ')).toBe('all');
    expect(resolveUsersPerPage(' 12 ')).toBe(12);
  });
});
