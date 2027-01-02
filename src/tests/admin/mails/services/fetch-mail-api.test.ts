const { mockFindMailById } = vi.hoisted(() => ({
  mockFindMailById: vi.fn(),
}));

vi.mock('@/app/admin/mails/(services)/mails.repository', () => ({
  findMailById: mockFindMailById,
}));

import { fetchMailApi } from '@/app/admin/mails/(services)/fetch-mail.api';
import { mailDetailsMock } from '../mocks/mails.mock';

describe('Tests on fetchMailApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindMailById.mockResolvedValue(mailDetailsMock);
  });

  test('Should return the mail when it exists', async () => {
    const result = await fetchMailApi('mail_test_0001');

    expect(mockFindMailById).toHaveBeenCalledWith('mail_test_0001');
    expect(result).toEqual({
      ok: true,
      message: 'Mail fetched successfully',
      mail: mailDetailsMock,
    });
  });

  test('Should return a not found error when the mail does not exist', async () => {
    mockFindMailById.mockResolvedValue(null);

    const result = await fetchMailApi('missing');

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Mail with id "missing" was not found');
    expect(result.mail).toBeNull();
  });

  test('Should return an error when the repository throws', async () => {
    mockFindMailById.mockRejectedValue(new Error('database down'));

    const result = await fetchMailApi('mail_test_0001');

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Mail could not be fetched');
    expect(result.mail).toBeNull();
  });
});
