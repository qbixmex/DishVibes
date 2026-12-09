import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider, useForm } from 'react-hook-form';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
  USER_IMAGE_MAX_SIZE,
  USER_IMAGE_SIZE_ERROR,
  USER_IMAGE_TYPE_ERROR,
} from '@/shared/constants/user-image';
import type { CreateUserValues } from '@/shared/schemas';

const mocks = vi.hoisted(() => ({
  uploadUserImageAction: vi.fn(),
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
  uploadUserImageAction: mocks.uploadUserImageAction,
  deleteUploadedUserImageAction: mocks.deleteUploadedUserImageAction,
  removeUserImageAction: mocks.removeUserImageAction,
}));

import { ImageField } from '@/app/admin/users/(components)/form-fields/image-field';

const expectImageSrc = (element: HTMLElement, url: string) => {
  expect(decodeURIComponent(element.getAttribute('src') ?? '')).toContain(url);
};

const defaultValues: CreateUserValues = {
  name: '',
  username: '',
  email: '',
  imageUrl: '',
  password: '',
  passwordConfirmation: '',
  roles: [],
  isActive: false,
};

type ImageFieldProps = {
  persistedUserId?: string;
  originalImageUrl?: string;
};

const renderComponent = (
  overrides: Partial<CreateUserValues> = {},
  props: ImageFieldProps = {},
) => {
  const user = userEvent.setup();

  const Wrapper = () => {
    const form = useForm<CreateUserValues>({
      defaultValues: { ...defaultValues, ...overrides },
    });

    return (
      <TooltipProvider>
        <FormProvider {...form}>
          <form>
            <ImageField {...props} />
          </form>
        </FormProvider>
      </TooltipProvider>
    );
  };

  render(<Wrapper />);

  return {
    user,
    imageInput: screen.getByLabelText(/^image/i),
  };
};

describe('Tests on the user image field', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.uploadUserImageAction.mockResolvedValue({
      ok: true,
      message: 'Image uploaded successfully',
      statusCode: 201,
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/user.png',
    });
    mocks.deleteUploadedUserImageAction.mockResolvedValue({
      ok: true,
      message: 'Image deleted successfully',
      statusCode: 200,
    });
    mocks.removeUserImageAction.mockResolvedValue({
      ok: true,
      message: 'User image deleted successfully',
      statusCode: 200,
    });
  });

  test('Should render the image input', () => {
    renderComponent();

    expect(screen.getByLabelText(/^image/i)).toBeVisible();
  });

  test('Should upload an image and render the preview', async () => {
    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'user.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mocks.uploadUserImageAction).toHaveBeenCalledTimes(1);
    });

    const formData = mocks.uploadUserImageAction.mock.calls[0][0];

    expect(formData).toBeInstanceOf(FormData);
    expect((formData.get('image') as File).name).toBe('user.png');

    await waitFor(() => {
      expect(screen.getByAltText('User preview')).toBeInTheDocument();
    });

    expectImageSrc(
      screen.getByAltText('User preview'),
      'https://res.cloudinary.com/demo/image/upload/user.png',
    );
  });

  test('Should show an error toast for an unsupported file type', async () => {
    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'user.gif', { type: 'image/gif' });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(USER_IMAGE_TYPE_ERROR);
    });

    expect(mocks.uploadUserImageAction).not.toHaveBeenCalled();
    expect(screen.queryByAltText('User preview')).not.toBeInTheDocument();
  });

  test('Should reject an oversized image before uploading', async () => {
    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'huge.png', { type: 'image/png' });

    Object.defineProperty(file, 'size', {
      value: USER_IMAGE_MAX_SIZE + 1,
    });

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mocks.toastError).toHaveBeenCalledWith(USER_IMAGE_SIZE_ERROR);
    });

    expect(mocks.uploadUserImageAction).not.toHaveBeenCalled();
  });

  test('Should show a generic error toast when the upload throws', async () => {
    mocks.uploadUserImageAction.mockRejectedValue(new Error('network down'));

    renderComponent();

    const fileInput = screen.getByLabelText(/^image/i);
    const file = new File(['image-bytes'], 'user.png', { type: 'image/png' });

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
      screen.getByAltText('User preview'),
      'https://res.cloudinary.com/demo/image/upload/existing.png',
    );
  });

  test('Should delete a saved image and clear the preview', async () => {
    const imageUrl = 'https://res.cloudinary.com/demo/image/upload/saved.png';

    const { user } = renderComponent(
      { imageUrl },
      { persistedUserId: 'usr_test_0001', originalImageUrl: imageUrl },
    );

    await user.click(screen.getByRole('button', { name: /delete image/i }));
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.removeUserImageAction).toHaveBeenCalledWith('usr_test_0001');
    });

    expect(mocks.deleteUploadedUserImageAction).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.queryByAltText('User preview')).not.toBeInTheDocument();
    });
  });

  test('Should delete a newly uploaded image and clear the preview', async () => {
    const imageUrl = 'https://res.cloudinary.com/demo/image/upload/new.png';

    const { user } = renderComponent({ imageUrl });

    await user.click(screen.getByRole('button', { name: /delete image/i }));
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(mocks.deleteUploadedUserImageAction).toHaveBeenCalledWith(imageUrl);
    });

    expect(mocks.removeUserImageAction).not.toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.queryByAltText('User preview')).not.toBeInTheDocument();
    });
  });

  test('Should restore the saved image when a replacement upload is deleted', async () => {
    const originalImageUrl =
      'https://res.cloudinary.com/demo/image/upload/saved.png';
    const uploadedImageUrl =
      'https://res.cloudinary.com/demo/image/upload/replacement.png';

    mocks.uploadUserImageAction.mockResolvedValue({
      ok: true,
      message: 'Image uploaded successfully',
      statusCode: 201,
      imageUrl: uploadedImageUrl,
    });

    const { user, imageInput } = renderComponent(
      { imageUrl: originalImageUrl },
      {
        persistedUserId: 'usr_test_0001',
        originalImageUrl,
      },
    );

    const file = new File(['image-bytes'], 'replacement.png', {
      type: 'image/png',
    });

    fireEvent.change(imageInput, { target: { files: [file] } });

    await waitFor(() => {
      expectImageSrc(screen.getByAltText('User preview'), uploadedImageUrl);
    });

    await user.click(screen.getByRole('button', { name: /delete image/i }));
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expectImageSrc(screen.getByAltText('User preview'), originalImageUrl);
    });
  });
});
