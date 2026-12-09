import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TooltipProvider } from '@/components/ui/tooltip';

const mocks = vi.hoisted(() => ({
  deleteUploadedUserImageAction: vi.fn(),
  removeUserImageAction: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock('@/app/admin/users/(actions)', () => ({
  deleteUploadedUserImageAction: mocks.deleteUploadedUserImageAction,
  removeUserImageAction: mocks.removeUserImageAction,
}));

import { DeleteUserImage } from '@/app/admin/users/(components)/delete-user-image';

const imageUrl =
  'https://res.cloudinary.com/dish-vibes-cloud/image/upload/dish-vibes/users/user.png';
const userId = 'usr_test_0001';

const renderComponent = (
  props: Partial<Parameters<typeof DeleteUserImage>[0]> = {},
) =>
  render(<DeleteUserImage imageUrl={imageUrl} {...props} />, {
    wrapper: TooltipProvider,
  });

const openDialog = async () => {
  const user = userEvent.setup();

  await user.click(screen.getByRole('button', { name: /delete image/i }));

  return user;
};

describe('Tests on DeleteUserImage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.removeUserImageAction.mockResolvedValue({
      ok: true,
      message: 'User image deleted successfully',
      statusCode: 200,
    });
    mocks.deleteUploadedUserImageAction.mockResolvedValue({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should render the delete trigger', () => {
    renderComponent();

    expect(
      screen.getByRole('button', { name: /delete image/i }),
    ).toBeInTheDocument();
  });

  test('Should remove a persisted user image on confirm', async () => {
    const onDeleted = vi.fn();

    renderComponent({ persistedUserId: userId, onDeleted });

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.removeUserImageAction).toHaveBeenCalledWith(userId);
    });

    expect(mocks.deleteUploadedUserImageAction).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'User image deleted successfully',
    );
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });

  test('Should delete only the uploaded file when the image is not persisted', async () => {
    const onDeleted = vi.fn();

    renderComponent({ onDeleted });

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.deleteUploadedUserImageAction).toHaveBeenCalledWith(imageUrl);
    });

    expect(mocks.removeUserImageAction).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).toHaveBeenCalledWith('Image deleted successfully');
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });

  test('Should show the error toast and skip the callback when deletion fails', async () => {
    const onDeleted = vi.fn();

    mocks.removeUserImageAction.mockResolvedValue({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });

    renderComponent({ persistedUserId: userId, onDeleted });

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(
        'The image could not be deleted',
      );
    });

    expect(onDeleted).not.toHaveBeenCalled();
  });
});
