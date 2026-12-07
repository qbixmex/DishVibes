import {
  emailExists,
  findUserById,
  findUsers,
  insertUser,
  removeUser,
  resetUsersDb,
  updateUserRecord,
  USERS_PER_PAGE,
} from '@/app/admin/users/(services)/users.db';
import { USER_ROLES } from '@/shared/enums';

describe('Tests on the users fake database', () => {
  beforeEach(() => {
    resetUsersDb();
  });

  test('Should return the first page of users', async () => {
    const result = await findUsers();

    expect(result.users).toHaveLength(USERS_PER_PAGE);
    expect(result.currentPage).toBe(1);
    expect(result.totalPages).toBe(2);
  });

  test('Should clamp the requested page to the last page', async () => {
    const result = await findUsers({ page: 99 });

    expect(result.currentPage).toBe(2);
    expect(result.users).toHaveLength(USERS_PER_PAGE);
  });

  test('Should search by name, username and email', async () => {
    const byName = await findUsers({ searchTerm: 'avery' });
    const byUsername = await findUsers({ searchTerm: 'mia.thompson' });
    const byEmail = await findUsers({ searchTerm: 'noah.williams@dishvibes.com' });

    expect(byName.users.map((user) => user.id)).toEqual(['usr_0001']);
    expect(byUsername.users.map((user) => user.id)).toEqual(['usr_0002']);
    expect(byEmail.users.map((user) => user.id)).toEqual(['usr_0003']);
  });

  test('Should return an empty page when nothing matches', async () => {
    const result = await findUsers({ searchTerm: 'does-not-exist' });

    expect(result.users).toEqual([]);
    expect(result.totalPages).toBe(1);
    expect(result.currentPage).toBe(1);
  });

  test('Should find a user by id', async () => {
    const user = await findUserById('usr_0002');

    expect(user?.email).toBe('mia.thompson@dishvibes.com');
    expect(await findUserById('missing')).toBeNull();
  });

  test('Should insert a user and find it by email', async () => {
    const created = await insertUser({
      name: 'New User',
      username: 'new.user',
      email: 'new.user@dishvibes.com',
      imageUrl: null,
      roles: [USER_ROLES.USER],
      isActive: true,
    });

    expect(created.id).toBeTruthy();
    expect(created.emailVerified).toBe(false);
    expect(emailExists(created.email)).toBe(true);

    const result = await findUsers({ searchTerm: 'new.user' });

    expect(result.users).toHaveLength(1);
    expect(result.users[0].id).toBe(created.id);
  });

  test('Should detect duplicate emails but exclude the current user', () => {
    expect(emailExists('mia.thompson@dishvibes.com')).toBe(true);
    expect(emailExists('mia.thompson@dishvibes.com', 'usr_0002')).toBe(false);
  });

  test('Should update a user and refresh the updatedAt value', async () => {
    const before = await findUserById('usr_0002');

    const updated = await updateUserRecord('usr_0002', {
      name: 'Mia Updated',
      isActive: false,
    });

    expect(updated?.name).toBe('Mia Updated');
    expect(updated?.isActive).toBe(false);
    expect(updated?.updatedAt.getTime()).toBeGreaterThanOrEqual(
      before!.updatedAt.getTime(),
    );

    expect(await updateUserRecord('missing', { name: 'Nobody' })).toBeNull();
  });

  test('Should remove a user', async () => {
    expect(await removeUser('usr_0003')).toBe(true);
    expect(await findUserById('usr_0003')).toBeNull();
    expect(await removeUser('usr_0003')).toBe(false);
  });
});
