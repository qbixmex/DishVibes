import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TooltipProvider } from '@/components/ui/tooltip';

const mocks = vi.hoisted(() => ({
  deleteUploadedDishImageAction: vi.fn(),
  removeDishImageAction: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: mocks.toastSuccess,
    error: mocks.toastError,
  },
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  deleteUploadedDishImageAction: mocks.deleteUploadedDishImageAction,
  removeDishImageAction: mocks.removeDishImageAction,
}));

import { DeleteDishImage } from '@/app/admin/dishes/(components)/delete-dish-image';

const imageUrl =
  'https://res.cloudinary.com/dish-vibes-cloud/image/upload/dish-vibes/dishes/dish.png';
const dishId = 'dish_test_0001';

const renderComponent = (props: Partial<Parameters<typeof DeleteDishImage>[0]> = {}) =>
  render(<DeleteDishImage imageUrl={imageUrl} {...props} />, {
    wrapper: TooltipProvider,
  });

const openDialog = async () => {
  const user = userEvent.setup();

  await user.click(screen.getByRole('button', { name: /delete image/i }));

  return user;
};

describe('Tests on DeleteDishImage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.removeDishImageAction.mockResolvedValue({
      ok: true,
      message: 'Dish image deleted successfully',
      statusCode: 200,
    });
    mocks.deleteUploadedDishImageAction.mockResolvedValue({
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

  test('Should show the confirmation message', async () => {
    renderComponent();

    await openDialog();

    expect(screen.getByText('Delete image')).toBeInTheDocument();
    expect(
      screen.getByText(
        'You are about to delete this image from the database and file storage. Are you sure?',
      ),
    ).toBeInTheDocument();
  });

  test('Should remove a persisted dish image on confirm', async () => {
    const onDeleted = vi.fn();

    renderComponent({ persistedDishId: dishId, onDeleted });

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.removeDishImageAction).toHaveBeenCalledWith(dishId);
    });

    expect(mocks.deleteUploadedDishImageAction).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).toHaveBeenCalledWith(
      'Dish image deleted successfully',
    );
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });

  test('Should delete only the uploaded file when the image is not persisted', async () => {
    const onDeleted = vi.fn();

    renderComponent({ onDeleted });

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.deleteUploadedDishImageAction).toHaveBeenCalledWith(
        imageUrl,
      );
    });

    expect(mocks.removeDishImageAction).not.toHaveBeenCalled();
    expect(mocks.toastSuccess).toHaveBeenCalledWith('Image deleted successfully');
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });

  test('Should not delete anything when cancel is clicked', async () => {
    renderComponent({ persistedDishId: dishId });

    const user = await openDialog();

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(mocks.removeDishImageAction).not.toHaveBeenCalled();
    expect(mocks.deleteUploadedDishImageAction).not.toHaveBeenCalled();
  });

  test('Should show the error toast and skip the callback when deletion fails', async () => {
    const onDeleted = vi.fn();

    mocks.removeDishImageAction.mockResolvedValue({
      ok: false,
      message: 'The image could not be deleted',
      statusCode: 500,
    });

    renderComponent({ persistedDishId: dishId, onDeleted });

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
