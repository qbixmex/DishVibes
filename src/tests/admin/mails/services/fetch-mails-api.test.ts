const { mockFindMails } = vi.hoisted(() => ({
  mockFindMails: vi.fn(),
}));

vi.mock('@/app/admin/mails/(services)/mails.repository', () => ({
  findMails: mockFindMails,
  MAILS_PER_PAGE: 10,
}));

import { fetchMailsApi } from '@/app/admin/mails/(services)/fetch-mails.api';
import { mailsMock } from '../mocks/mails.mock';

const pageResult = {
  mails: mailsMock,
  currentPage: 1,
  totalPages: 2,
  total: 2,
};

describe('Tests on fetchMailsApi service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindMails.mockResolvedValue(pageResult);
  });

  test('Should return the mails and pagination on success', async () => {
    const result = await fetchMailsApi({ page: 1 });

    expect(mockFindMails).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: 1,
      take: 10,
    });
    expect(result.ok).toBe(true);
    expect(result.message).toBe('Mails fetched successfully');
    expect(result.mails).toEqual(mailsMock);
    expect(result.pagination).toEqual({ currentPage: 1, totalPages: 2 });
    expect(result.total).toBe(2);
  });

  test('Should forward the search term and the page size', async () => {
    await fetchMailsApi({ searchTerm: 'jane', page: 2, take: 25 });

    expect(mockFindMails).toHaveBeenCalledWith({
      searchTerm: 'jane',
      page: 2,
      take: 25,
    });
  });

  test('Should forward the all take value and omit pagination', async () => {
    const result = await fetchMailsApi({ take: 'all' });

    expect(mockFindMails).toHaveBeenCalledWith({
      searchTerm: undefined,
      page: undefined,
      take: 'all',
    });
    expect(result.ok).toBe(true);
    expect(result.pagination).toBeNull();
  });

  test('Should reject non positive page values', async () => {
    const result = await fetchMailsApi({ page: 0 });

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Page and take must be positive integers');
    expect(result.mails).toBeNull();
    expect(mockFindMails).not.toHaveBeenCalled();
  });

  test('Should return an error when the repository throws', async () => {
    mockFindMails.mockRejectedValue(new Error('database down'));

    const result = await fetchMailsApi();

    expect(result.ok).toBe(false);
    expect(result.message).toBe('Mails could not be fetched');
    expect(result.mails).toBeNull();
  });
});
