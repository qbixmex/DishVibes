const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    contactMessage: {
      create: mockCreate,
    },
  },
}));

import { createContactMessage } from '@/app/(public)/contact/(services)/contact-message.repository';

describe('Tests on the contact message repository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreate.mockResolvedValue({ id: 'mail_test_0001' });
  });

  test('Should persist the contact message as unread', async () => {
    const values = {
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+1 232-555-1232',
      message: 'Hello there',
    };

    const result = await createContactMessage(values);

    expect(mockCreate).toHaveBeenCalledWith({
      data: values,
      select: { id: true },
    });
    expect(result).toEqual({ id: 'mail_test_0001' });
  });
});
