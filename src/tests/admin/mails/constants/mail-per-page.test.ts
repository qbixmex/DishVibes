import {
  DEFAULT_MAILS_PER_PAGE,
  MAILS_PER_PAGE_OPTIONS,
  resolveMailsPerPage,
} from '@/shared/constants/mail';

describe('Tests on the mails per-page helpers', () => {
  test('Should offer every page size option', () => {
    expect(MAILS_PER_PAGE_OPTIONS).toEqual([10, 25, 50, 100, 'all']);
  });

  test('Should resolve valid values', () => {
    expect(resolveMailsPerPage('25')).toBe(25);
    expect(resolveMailsPerPage('100')).toBe(100);
    expect(resolveMailsPerPage('all')).toBe('all');
    expect(resolveMailsPerPage(50)).toBe(50);
  });

  test('Should fall back to the default for invalid values', () => {
    for (const value of [undefined, null, '', 'abc', '0', '-10', '10.5', 0, 0.5]) {
      expect(resolveMailsPerPage(value)).toBe(DEFAULT_MAILS_PER_PAGE);
    }
  });

  test('Should reject sizes that are not offered', () => {
    expect(resolveMailsPerPage('16')).toBe(DEFAULT_MAILS_PER_PAGE);
    expect(resolveMailsPerPage(16)).toBe(DEFAULT_MAILS_PER_PAGE);
  });

  test('Should trim and lowercase string values', () => {
    expect(resolveMailsPerPage('  ALL  ')).toBe('all');
    expect(resolveMailsPerPage(' 25 ')).toBe(25);
  });
});
