import { act, renderHook } from '@testing-library/react';
import { usersMock } from '../mocks/users.mock';
import {
  getEditUserDefaultValues,
  useEditUser,
} from '@/app/admin/users/edit/[id]/use-edit-user';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  updateUserAction: vi.fn(),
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
  updateUserAction: mocks.updateUserAction,
}));

const user = usersMock[0];

const validData = getEditUserDefaultValues(user);

describe('Tests on useEditUser hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.updateUserAction.mockResolvedValue({
      ok: true,
      message: 'User updated successfully',
      statusCode: 200,
      user,
    });
  });

  test('Should initialize the form with the user values', () => {
    const { result } = renderHook(() => useEditUser(user));

    expect(result.current.form.getValues()).toEqual(
      getEditUserDefaultValues(user),
    );
  });

  test('Should send the form data and the user id when submitting', async () => {
    const { result } = renderHook(() => useEditUser(user));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(mocks.updateUserAction).toHaveBeenCalledTimes(1);

    const [formData, userId] = mocks.updateUserAction.mock.calls[0];

    expect(userId).toBe(user.id);
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get('name')).toBe(user.name);
    expect(formData.get('email')).toBe(user.email);
    expect(formData.get('roles')).toBe(JSON.stringify(user.roles));
    expect(formData.get('isActive')).toBe(String(user.isActive));
  });

  test('Should show a success toast and navigate on success', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditUser(user));

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.success).toHaveBeenCalledWith('User updated successfully');
    expect(mocks.replace).toHaveBeenCalledWith('/admin/users');
  });

  test('Should show an error toast and not navigate on failure', async () => {
    const { toast } = await import('sonner');
    const { result } = renderHook(() => useEditUser(user));

    mocks.updateUserAction.mockResolvedValue({
      ok: false,
      message: 'A user with this email already exists',
      user: null,
    });

    await act(async () => {
      await result.current.onSubmit(validData);
    });

    expect(toast.error).toHaveBeenCalledWith(
      'A user with this email already exists',
    );
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
