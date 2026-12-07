import {
  USERS_CACHE_TAG,
  userCacheTag,
} from '@/app/admin/users/(services)/cache-tags';

describe('Tests on users cache tags', () => {
  test('Should expose the users list cache tag', () => {
    expect(USERS_CACHE_TAG).toBe('admin-users');
  });

  test('Should build a per-user cache tag', () => {
    expect(userCacheTag('usr_0001')).toBe('admin-user-usr_0001');
    expect(userCacheTag('usr_0002')).toBe('admin-user-usr_0002');
  });
});
