import {
  MAILS_CACHE_TAG,
  mailCacheTag,
} from '@/app/admin/mails/(services)/cache-tags';

describe('Tests on mails cache tags', () => {
  test('Should expose the mails list cache tag', () => {
    expect(MAILS_CACHE_TAG).toBe('admin-mails');
  });

  test('Should build a per-mail cache tag', () => {
    expect(mailCacheTag('mail_0001')).toBe('admin-mail-mail_0001');
    expect(mailCacheTag('mail_0002')).toBe('admin-mail-mail_0002');
  });
});
