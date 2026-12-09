const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  back: vi.fn(),
  createDishAction: vi.fn(),
  uploadDishImageAction: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace, back: mocks.back }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/app/admin/dishes/(actions)', () => ({
  createDishAction: mocks.createDishAction,
  uploadDishImageAction: mocks.uploadDishImageAction,
  deleteUploadedDishImageAction: vi.fn(),
  removeDishImageAction: vi.fn(),
  fetchNextDishSortOrderAction: vi.fn(),
}));

import { DishCreateForm } from '@/app/admin/dishes/create/dish-create-form';
import type { DishCategoryOption } from '@/app/admin/dishes/(services)';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const categoryOptions: DishCategoryOption[] = [
  { id: 'cat_test_0001', name: 'Pizza', slug: 'pizza' },
  { id: 'cat_test_0002', name: 'Burgers', slug: 'burgers' },
];

const renderComponent = () => {
  const user = userEvent.setup();

  render(
    <DishCreateForm categoryOptions={categoryOptions} />,
  );

  return { user };
};

describe('Tests on DishCreateForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should render the form fields and the create button', () => {
    renderComponent();

    expect(screen.getByLabelText(/^name/i)).toBeVisible();
    expect(screen.getByLabelText(/^slug/i)).toBeVisible();
    expect(screen.getByLabelText(/^price/i)).toBeVisible();
    expect(screen.getByLabelText(/^category/i)).toBeVisible();
    expect(screen.getByLabelText(/^description/i)).toBeVisible();
    expect(screen.getByLabelText(/^image/i)).toBeVisible();
    expect(screen.getByLabelText(/^aliases/i)).toBeVisible();
    expect(
      screen.getByRole('button', { name: /^create$/i }),
    ).toBeInTheDocument();
  });

  test('Should navigate back and reset the form when cancelling', async () => {
    const { user } = renderComponent();

    await user.type(screen.getByLabelText(/^name/i), 'Pepperoni Pizza');
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));

    expect(mocks.back).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText(/^name/i)).toHaveValue('');
  });

  test('Should show the validation errors and not submit invalid data', async () => {
    const { user } = renderComponent();

    await user.click(screen.getByRole('button', { name: /^create$/i }));

    await waitFor(() => {
      expect(
        screen.getByText('Name must be at least 2 characters'),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText('Description must be at least 10 characters'),
    ).toBeInTheDocument();
    expect(screen.getByText('Image is required')).toBeInTheDocument();
    expect(screen.getByText('Price must be greater than 0')).toBeInTheDocument();
    expect(screen.getByText('Category is required')).toBeInTheDocument();
    expect(mocks.createDishAction).not.toHaveBeenCalled();
    expect(mocks.back).not.toHaveBeenCalled();
  });
});
