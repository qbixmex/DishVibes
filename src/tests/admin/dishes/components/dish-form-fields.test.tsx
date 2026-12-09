import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider, useForm } from 'react-hook-form';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  DISH_IMAGE_MAX_SIZE,
  DISH_IMAGE_SIZE_ERROR,
  DISH_IMAGE_TYPE_ERROR,
} from '@/shared/constants/dish-image';
import type { CreateDishValues } from '@/shared/schemas';

const mocks = vi.hoisted(() => ({
  uploadDishImageAction: vi.fn(),
  fetchNextDishSortOrderAction: vi.fn(),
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
  uploadDishImageAction: mocks.uploadDishImageAction,
  fetchNextDishSortOrderAction: mocks.fetchNextDishSortOrderAction,
  deleteUploadedDishImageAction: mocks.deleteUploadedDishImageAction,
  removeDishImageAction: mocks.removeDishImageAction,
}));

import { FormFields } from '@/app/admin/dishes/(components)/form-fields';
import type { DishCategoryOption } from '@/app/admin/dishes/(services)';

const categoryOptions: DishCategoryOption[] = [
  { id: 'cat_test_0001', name: 'Pizza', slug: 'pizza' },
  { id: 'cat_test_0002', name: 'Burgers', slug: 'burgers' },
];

const expectImageSrc = (element: HTMLElement, url: string) => {
  expect(decodeURIComponent(element.getAttribute('src') ?? '')).toContain(url);
};

const defaultValues: CreateDishValues = {
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  price: 0,
  categoryId: '',
  featured: false,
  isActive: true,
  aliases: [],
  sortOrder: 1,
};

type FormFieldsProps = {
  persistedDishId?: string;
  originalImageUrl?: string;
};

const renderComponent = (
  overrides: Partial<CreateDishValues> = {},
  props: FormFieldsProps = {},
) => {
  const user = userEvent.setup();

  const Wrapper = () => {
    const form = useForm<CreateDishValues>({
      defaultValues: { ...defaultValues, ...overrides },
    });

    return (
      <TooltipProvider>
        <FormProvider {...form}>
          <form>
            <FormFields categoryOptions={categoryOptions} {...props} />
          </form>
        </FormProvider>
      </TooltipProvider>
    );
  };

  render(<Wrapper />);

  return {
    user,
    nameInput: screen.getByLabelText(/^name/i),
    slugInput: screen.getByLabelText(/^slug/i),
    priceInput: screen.getByLabelText(/^price/i),
    categorySelect: screen.getByLabelText(/^category/i),
    descriptionInput: screen.getByLabelText(/^description/i),
    imageInput: screen.getByLabelText(/^image/i),
    sortOrderInput: screen.getByLabelText(/^sort order/i),
    aliasesInput: screen.getByLabelText(/^aliases/i),
  };
};

describe('Tests on the dish form fields', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.uploadDishImageAction.mockResolvedValue({
      ok: true,
      message: 'Image uploaded successfully',
      statusCode: 201,
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/dish.png',
    });
    mocks.deleteUploadedDishImageAction.mockResolvedValue({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
    mocks.removeDishImageAction.mockResolvedValue({
      ok: true,
      message: 'Dish image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should render every field', () => {
    renderComponent();

    expect(screen.getByLabelText(/^name/i)).toBeVisible();
    expect(screen.getByLabelText(/^slug/i)).toBeVisible();
    expect(screen.getByLabelText(/^price/i)).toBeVisible();
    expect(screen.getByLabelText(/^category/i)).toBeVisible();
    expect(screen.getByLabelText(/^description/i)).toBeVisible();
    expect(screen.getByLabelText(/^image/i)).toBeVisible();
    expect(screen.getByRole('switch', { name: /featured/i })).toBeVisible();
    expect(screen.getByRole('switch', { name: /active/i })).toBeVisible();
    expect(screen.getByLabelText(/^sort order/i)).toBeVisible();
    expect(screen.getByLabelText(/^aliases/i)).toBeVisible();
  });

  test('Should generate the slug from the name', async () => {
    const { user, nameInput, slugInput } = renderComponent();

    await user.type(nameInput, 'Café & Bakery');

    await waitFor(() => {
      expect(slugInput).toHaveValue('cafe-bakery');
    });
  });

  test('Should not overwrite a manually edited slug', async () => {
    const { user, nameInput, slugInput } = renderComponent();

    await user.type(slugInput, 'my-custom-slug');
    await user.type(nameInput, 'Pizza Place');

    expect(slugInput).toHaveValue('my-custom-slug');
  });

  test('Should render the category options from the props', () => {
    renderComponent();

    expect(
      screen.getByRole('option', { name: 'Select a category' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Pizza' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Burgers' })).toBeInTheDocument();
  });

  test('Should prefill the next sort order when a category is selected', async () => {
    mocks.fetchNextDishSortOrderAction.mockResolvedValue(7);

    const { user, categorySelect, sortOrderInput } = renderComponent();

    await user.selectOptions(categorySelect, 'cat_test_0001');

    await waitFor(() => {
      expect(sortOrderInput).toHaveValue(7);
    });
    expect(mocks.fetchNextDishSortOrderAction).toHaveBeenCalledWith(
      'cat_test_0001',
    );
  });

  test('Should not override a manually edited sort order on category change', async () => {
    const { user, categorySelect, sortOrderInput } = renderComponent();

    fireEvent.change(sortOrderInput, { target: { value: '9' } });

    await user.selectOptions(categorySelect, 'cat_test_0001');

    expect(sortOrderInput).toHaveValue(9);
    expect(mocks.fetchNextDishSortOrderAction).not.toHaveBeenCalled();
  });

  test('Should update the price with a number', () => {
    const { priceInput } = renderComponent();

    fireEvent.change(priceInput, { target: { value: '15.5' } });

    expect(priceInput).toHaveValue(15.5);
  });

  test('Should update the sort order with a number', () => {
    const { sortOrderInput } = renderComponent();

    fireEvent.change(sortOrderInput, { target: { value: '3' } });

    expect(sortOrderInput).toHaveValue(3);
  });

  test('Should add an alias with Enter and remove it with its button', async () => {
    const { user, aliasesInput } = renderComponent();

    await user.type(aliasesInput, 'spicy{Enter}');

    expect(screen.getByText('spicy')).toBeInTheDocument();
    expect(aliasesInput).toHaveValue('');

    await user.click(screen.getByRole('button', { name: 'Remove spicy' }));

    expect(screen.queryByText('spicy')).not.toBeInTheDocument();
  });

  test('Should upload an image and render the preview', async () => {
    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'dish.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mocks.uploadDishImageAction).toHaveBeenCalledTimes(1);
    });

    const formData = mocks.uploadDishImageAction.mock.calls[0][0];

    expect(formData).toBeInstanceOf(FormData);
    expect((formData.get('image') as File).name).toBe('dish.png');

    await waitFor(() => {
      expect(screen.getByAltText('Dish preview')).toBeInTheDocument();
    });

    expectImageSrc(
      screen.getByAltText('Dish preview'),
      'https://res.cloudinary.com/demo/image/upload/dish.png',
    );
  });

  test('Should show an error toast for an unsupported file type', async () => {
    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'dish.gif', { type: 'image/gif' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(DISH_IMAGE_TYPE_ERROR);
    });

    expect(mocks.uploadDishImageAction).not.toHaveBeenCalled();
    expect(screen.queryByAltText('Dish preview')).not.toBeInTheDocument();
  });

  test('Should reject an oversized image before uploading', async () => {
    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'huge.png', { type: 'image/png' });

    Object.defineProperty(file, 'size', {
      value: DISH_IMAGE_MAX_SIZE + 1,
    });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(DISH_IMAGE_SIZE_ERROR);
    });

    expect(mocks.uploadDishImageAction).not.toHaveBeenCalled();
    expect(screen.queryByAltText('Dish preview')).not.toBeInTheDocument();
  });

  test('Should show a generic error toast when the upload throws', async () => {
    mocks.uploadDishImageAction.mockRejectedValue(new Error('network down'));

    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'dish.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(
        'The image could not be uploaded',
      );
    });
  });

  test('Should render a provided image preview', () => {
    renderComponent({
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/existing.png',
    });

    expectImageSrc(
      screen.getByAltText('Dish preview'),
      'https://res.cloudinary.com/demo/image/upload/existing.png',
    );
  });

  test('Should keep the featured and active defaults', () => {
    renderComponent();

    expect(screen.getByRole('switch', { name: /featured/i })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: /active/i })).toBeChecked();
  });

  test('Should delete a saved image and clear the preview', async () => {
    const imageUrl = 'https://res.cloudinary.com/demo/image/upload/saved.png';

    const { user } = renderComponent(
      { imageUrl },
      { persistedDishId: 'dish_test_0001', originalImageUrl: imageUrl },
    );

    await user.click(screen.getByRole('button', { name: /delete image/i }));
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.removeDishImageAction).toHaveBeenCalledWith(
        'dish_test_0001',
      );
    });

    expect(mocks.deleteUploadedDishImageAction).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.queryByAltText('Dish preview')).not.toBeInTheDocument();
    });
  });

  test('Should delete a newly uploaded image and clear the preview', async () => {
    const imageUrl = 'https://res.cloudinary.com/demo/image/upload/new.png';

    const { user } = renderComponent({ imageUrl });

    await user.click(screen.getByRole('button', { name: /delete image/i }));
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.deleteUploadedDishImageAction).toHaveBeenCalledWith(
        imageUrl,
      );
    });

    expect(mocks.removeDishImageAction).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.queryByAltText('Dish preview')).not.toBeInTheDocument();
    });
  });

  test('Should restore the saved image when a replacement upload is deleted', async () => {
    const originalImageUrl =
      'https://res.cloudinary.com/demo/image/upload/saved.png';
    const uploadedImageUrl =
      'https://res.cloudinary.com/demo/image/upload/replacement.png';

    mocks.uploadDishImageAction.mockResolvedValue({
      ok: true,
      message: 'Image uploaded successfully',
      statusCode: 201,
      imageUrl: uploadedImageUrl,
    });

    const { user, imageInput } = renderComponent(
      { imageUrl: originalImageUrl },
      {
        persistedDishId: 'dish_test_0001',
        originalImageUrl,
      },
    );

    const file = new File(['image-bytes'], 'replacement.png', {
      type: 'image/png',
    });

    fireEvent.change(imageInput, { target: { files: [file] } });

    await waitFor(() => {
      expectImageSrc(screen.getByAltText('Dish preview'), uploadedImageUrl);
    });

    await user.click(screen.getByRole('button', { name: /delete image/i }));
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.deleteUploadedDishImageAction).toHaveBeenCalledWith(
        uploadedImageUrl,
      );
    });

    expect(mocks.removeDishImageAction).not.toHaveBeenCalled();

    await waitFor(() => {
      expectImageSrc(screen.getByAltText('Dish preview'), originalImageUrl);
    });
  });
});
