const { mockFetchMailApi, mockCacheLife, mockCacheTag, mockMailCacheTag } =
  vi.hoisted(() => ({
    mockFetchMailApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
    mockMailCacheTag: vi.fn((id: string) => `admin-mail-${id}`),
  }));

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/mails/(services)/fetch-mail.api', () => ({
  fetchMailApi: mockFetchMailApi,
}));

vi.mock('@/app/admin/mails/(services)/cache-tags', () => ({
  MAILS_CACHE_TAG: 'admin-mails',
  mailCacheTag: mockMailCacheTag,
}));

import { fetchMailCached } from '@/app/admin/mails/(services)/fetch-mail-cached';
import { mailDetailsMock } from '../mocks/mails.mock';

const apiResult = {
  ok: true,
  message: 'Mail fetched successfully',
  mail: mailDetailsMock,
};

describe('Tests on fetchMailCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchMailApi.mockResolvedValue(apiResult);
  });

  test('Should configure the cache and return the result on success', async () => {
    const result = await fetchMailCached({ id: 'mail_test_0001' });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-mails');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-mail-mail_test_0001');
    expect(mockFetchMailApi).toHaveBeenCalledWith('mail_test_0001');
    expect(result).toEqual(apiResult);
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchMailApi.mockResolvedValue({
      ok: false,
      message: 'Mail with id "missing" was not found',
      mail: null,
    });

    const result = await fetchMailCached({ id: 'missing' });

    expect(result.ok).toBe(false);
    expect(result.mail).toBeNull();
  });
});
