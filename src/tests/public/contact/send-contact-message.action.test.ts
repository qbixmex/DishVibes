const {
  mockCreateContactMessage,
  mockSendContactMessageEmail,
  mockUpdateTag,
} = vi.hoisted(() => ({
  mockCreateContactMessage: vi.fn(),
  mockSendContactMessageEmail: vi.fn(),
  mockUpdateTag: vi.fn(),
}));

vi.mock('next/cache', () => ({
  updateTag: mockUpdateTag,
}));

vi.mock('@/lib/email', () => ({
  sendContactMessageEmail: mockSendContactMessageEmail,
}));

vi.mock(
  '@/app/(public)/contact/(services)/contact-message.repository',
  () => ({
    createContactMessage: mockCreateContactMessage,
  }),
);

import { sendContactMessageAction } from '@/app/(public)/contact/(actions)/send-contact-message.action';

const createFormData = ({
  fullName = 'John Doe',
  email = 'john.doe@example.com',
  phone = '+1 232-555-1232',
  message = 'I would like to know more about your menu.',
}: Partial<Record<string, string>> = {}) => {
  const formData = new FormData();

  formData.append('fullName', fullName);
  formData.append('email', email);
  formData.append('phone', phone);
  formData.append('message', message);

  return formData;
};

describe('Tests on sendContactMessageAction server action', () => {
  const validMessage = {
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 232-555-1232',
    message: 'I would like to know more about your menu.',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockCreateContactMessage.mockResolvedValue({ id: 'mail_test_0001' });
    mockSendContactMessageEmail.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('Should save the message, send the email and invalidate the mails cache', async () => {
    const response = await sendContactMessageAction(createFormData());

    expect(response).toEqual({
      success: true,
      error: null,
    });
    expect(mockCreateContactMessage).toHaveBeenCalledWith(validMessage);
    expect(mockSendContactMessageEmail).toHaveBeenCalledWith(validMessage);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-mails');
  });

  test('Should not save or send anything when validation fails', async () => {
    const response = await sendContactMessageAction(
      createFormData({ email: 'not-an-email' }),
    );

    expect(response).toEqual({
      success: false,
      error: 'Email must be a valid email address',
    });
    expect(mockCreateContactMessage).not.toHaveBeenCalled();
    expect(mockSendContactMessageEmail).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should return an error and skip the email when saving fails', async () => {
    mockCreateContactMessage.mockRejectedValue(new Error('database down'));

    const response = await sendContactMessageAction(createFormData());

    expect(response).toEqual({
      success: false,
      error: 'Your message could not be saved. Please try again later.',
    });
    expect(mockSendContactMessageEmail).not.toHaveBeenCalled();
    expect(mockUpdateTag).not.toHaveBeenCalled();
  });

  test('Should return an error when sending the email fails but keep the saved message', async () => {
    mockSendContactMessageEmail.mockRejectedValue(new Error('Resend down'));

    const response = await sendContactMessageAction(createFormData());

    expect(response).toEqual({
      success: false,
      error: 'Your message could not be sent. Please try again later.',
    });
    expect(mockCreateContactMessage).toHaveBeenCalledWith(validMessage);
    expect(mockUpdateTag).toHaveBeenCalledWith('admin-mails');
  });

  test('Should reject an empty full name', async () => {
    const response = await sendContactMessageAction(
      createFormData({ fullName: '' }),
    );

    expect(response).toEqual({
      success: false,
      error: 'Full name is required',
    });
  });

  test('Should reject a full name shorter than three characters', async () => {
    const response = await sendContactMessageAction(
      createFormData({ fullName: 'ab' }),
    );

    expect(response).toEqual({
      success: false,
      error: 'Full name must be at least 3 characters',
    });
  });

  test('Should reject a full name longer than fifty characters', async () => {
    const response = await sendContactMessageAction(
      createFormData({ fullName: 'a'.repeat(51) }),
    );

    expect(response).toEqual({
      success: false,
      error: 'Full name must be less than 50 characters',
    });
  });

  test('Should reject an invalid email', async () => {
    const response = await sendContactMessageAction(
      createFormData({ email: 'not-an-email' }),
    );

    expect(response).toEqual({
      success: false,
      error: 'Email must be a valid email address',
    });
  });

  test('Should reject a phone longer than fifty characters', async () => {
    const response = await sendContactMessageAction(
      createFormData({ phone: '1'.repeat(51) }),
    );

    expect(response).toEqual({
      success: false,
      error: 'Phone must be less than 50 characters',
    });
  });

  test('Should reject a message longer than 255 characters', async () => {
    const response = await sendContactMessageAction(
      createFormData({ message: 'a'.repeat(256) }),
    );

    expect(response).toEqual({
      success: false,
      error: 'Message must be 255 characters or less',
    });
  });

  test('Should reject a submission with missing fields', async () => {
    const response = await sendContactMessageAction(new FormData());

    expect(response.success).toBe(false);
    expect(response.error).toBe('Full name must be a valid string');
  });
});
