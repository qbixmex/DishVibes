import { act, renderHook } from '@testing-library/react';
import { USER_ROLES } from '@/shared/enums';
import {
  CREATE_USER_DEFAULT_VALUES,
  useCreateUser,
} from '@/app/admin/users/create/use-create-user';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  createUserAction: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/app/admin/users/(actions)', () => ({
  createUserAction: mocks.createUserAction,
}));

const validData = {
  name: 'Jane Smith',
  username: 'jane.smith',
  email: 'jane.smith@example.com',
  imageUrl: '',
  password: 'password123',
  passwordConfirmation: 'password123',
  roles: [USER_ROLES.USER],
  isActive: true,
};

describe('Tests on useCreateUser hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.createUserAction.mockResolvedValue({
      ok: true,
      message: 'User created successfully',
      statusCode: 201,
      user: null,
    });
  });

  test('Should initialize the form with empty default values', () => {
    const { result } = renderHook(() => useCreateUser());

    expect(result.current.form.getValues()).toEqual(
      CREATE_USER_DEFAULT_VALUES,
    );
  });

  test('Should send every field as form data when submitting', async () => {
    const { result } = renderHook(() => useCreateUser());

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(mocks.createUserAction).toHaveBeenCalledTimes(1);

    const formData = mocks.createUserAction.mock.calls[0][0];

    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('name')).toBe(validData.name);
    expect(formData.get('username')).toBe(validData.username);
    expect(formData.get('email')).toBe(validData.email);
    expect(formData.get('password')).toBe(validData.password);
    expect(formData.get('passwordConfirmation')).toBe(
      validData.passwordConfirmation,
    );
    expect(formData.get('roles')).toBe(JSON.stringify([USER_ROLES.USER]));
    expect(formData.get('isActive')).toBe('true');
  });

  test('Should append the image URL when it is provided', async () => {
    const { result } = renderHook(() => useCreateUser());
    const imageUrl = 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg';

    await act(async () => {
      await result.current.onSubmit({ ...validData, imageUrl });
    });

    const formData = mocks.createUserAction.mock.calls[0][0];

    expect(formData.get('imageUrl')).toBe(imageUrl);
  });

  test('Should show a success toast, reset the form and navigate on success', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateUser());

    act(() => {
      result.current.form.setValue('name', 'Jane Doe');
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.success).toHaveBeenCalledWith('User created successfully');
    expect(mocks.replace).toHaveBeenCalledWith('/admin/users');
    expect(result.current.form.getValues()).toEqual(
      CREATE_USER_DEFAULT_VALUES,
    );
  });

  test('Should show an error toast and keep the values on failure', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useCreateUser());

    mocks.createUserAction.mockResolvedValue({
      ok: false,
      message: 'A user with this email already exists',
      user: null,
    });

    act(() => {
      result.current.form.setValue('name', 'Jane Doe');
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'A user with this email already exists',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(result.current.form.getValues('name')).toBe('Jane Doe');
  });
});
