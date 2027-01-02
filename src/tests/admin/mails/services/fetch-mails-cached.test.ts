const { mockFetchMailsApi, mockCacheLife, mockCacheTag } = vi.hoisted(
  () => ({
    mockFetchMailsApi: vi.fn(),
    mockCacheLife: vi.fn(),
    mockCacheTag: vi.fn(),
  }),
);

vi.mock('next/cache', () => ({
  cacheLife: mockCacheLife,
  cacheTag: mockCacheTag,
}));

vi.mock('@/app/admin/mails/(services)/fetch-mails.api', () => ({
  fetchMailsApi: mockFetchMailsApi,
}));

import { fetchMailsCached } from '@/app/admin/mails/(services)/fetch-mails-cached';
import { mailsMock } from '../mocks/mails.mock';

const apiResult = {
  ok: true,
  message: 'Mails fetched successfully',
  mails: mailsMock,
  pagination: {
    currentPage: 1,
    totalPages: 2,
  },
  total: 16,
};

describe('Tests on fetchMailsCached', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchMailsApi.mockResolvedValue(apiResult);
  });

  test('Should configure the cache and return the result on success', async () => {
    const result = await fetchMailsCached({ page: 1, take: 10 });

    expect(mockCacheLife).toHaveBeenCalledWith('max');
    expect(mockCacheTag).toHaveBeenCalledWith('admin-mails');
    expect(mockFetchMailsApi).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: 1,
      take: 10,
    });
    expect(result).toEqual(apiResult);
  });

  test('Should forward the failure result from the service', async () => {
    mockFetchMailsApi.mockResolvedValue({
      ok: false,
      message: 'Mails could not be fetched',
      mails: null,
      pagination: null,
      total: null,
    });

    const result = await fetchMailsCached({});

    expect(result.ok).toBe(false);
    expect(result.mails).toBeNull();
  });
});
