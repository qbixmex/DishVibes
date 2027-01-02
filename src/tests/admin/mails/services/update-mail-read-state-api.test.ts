const { mockUpdateMailReadState } = vi.hoisted(() => ({
  mockUpdateMailReadState: vi.fn(),
}));

vi.mock('@/app/admin/mails/(services)/mails.repository', () => ({
  updateMailReadState: mockUpdateMailReadState,
}));

import { updateMailReadStateApi } from '@/app/admin/mails/(services)/update-mail-read-state.api';

describe('Tests on updateMailReadStateApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateMailReadState.mockResolvedValue(true);
  });

  test('Should mark the mail as read', async () => {
    const result = await updateMailReadStateApi('mail_test_0001', true);

    expect(mockUpdateMailReadState).toHaveBeenCalledWith(
      'mail_test_0001',
      true,
    );
    expect(result).toEqual({
      ok: true,
      statusCode: 200,
      message: 'Mail marked as read successfully',
    });
  });

  test('Should mark the mail as unread', async () => {
    const result = await updateMailReadStateApi('mail_test_0001', false);

    expect(result).toEqual({
      ok: true,
      statusCode: 200,
      message: 'Mail marked as unread successfully',
    });
  });

  test('Should return not found when the mail does not exist', async () => {
    mockUpdateMailReadState.mockResolvedValue(false);

    const result = await updateMailReadStateApi('missing', true);

    expect(result).toEqual({
      ok: false,
      statusCode: 404,
      message: 'Mail not found',
    });
  });

  test('Should return an error when the repository throws', async () => {
    mockUpdateMailReadState.mockRejectedValue(new Error('database down'));

    const result = await updateMailReadStateApi('mail_test_0001', true);

    expect(result).toEqual({
      ok: false,
      statusCode: 500,
      message: 'Mail could not be updated',
    });
  });
});
