const { mockRemoveMail } = vi.hoisted(() => ({
  mockRemoveMail: vi.fn(),
}));

vi.mock('@/app/admin/mails/(services)/mails.repository', () => ({
  removeMail: mockRemoveMail,
}));

import { deleteMailApi } from '@/app/admin/mails/(services)/delete-mail.api';

describe('Tests on deleteMailApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRemoveMail.mockResolvedValue(true);
  });

  test('Should delete the mail on success', async () => {
    const result = await deleteMailApi('mail_test_0001');

    expect(mockRemoveMail).toHaveBeenCalledWith('mail_test_0001');
    expect(result).toEqual({
      ok: true,
      statusCode: 200,
      message: 'Mail deleted successfully',
    });
  });

  test('Should return not found when the mail does not exist', async () => {
    mockRemoveMail.mockResolvedValue(false);

    const result = await deleteMailApi('missing');

    expect(result).toEqual({
      ok: false,
      statusCode: 404,
      message: 'Mail not found',
    });
  });

  test('Should return an error when the repository throws', async () => {
    mockRemoveMail.mockRejectedValue(new Error('database down'));

    const result = await deleteMailApi('mail_test_0001');

    expect(result).toEqual({
      ok: false,
      statusCode: 500,
      message: 'Mail could not be deleted',
    });
  });
});
