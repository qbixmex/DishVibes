import { PublicProviders as Providers } from '@/app/(public)/public-providers';
import { render, screen } from '@testing-library/react';

vi.mock('sonner', () => ({
  Toaster: (props: {
    position?: string;
    richColors?: boolean;
    toastOptions?: { style?: Record<string, unknown> };
  }) => (
    <div
      data-testid="toaster"
      data-position={props.position}
      data-rich-colors={String(props.richColors)}
      data-toast-width={String(props.toastOptions?.style?.width)}
    />
  ),
}));

describe('Test on <Providers /> component', () => {
  const renderComponent = () =>
    render(
      <Providers>
        <p>app content</p>
      </Providers>,
    );

  test('Should render the children', () => {
    renderComponent();

    expect(screen.getByText('app content')).toBeVisible();
  });

  test('Should configure the toaster', () => {
    renderComponent();

    const toaster = screen.getByTestId('toaster');

    expect(toaster).toHaveAttribute('data-position', 'top-right');
    expect(toaster).toHaveAttribute('data-rich-colors', 'true');
    expect(toaster).toHaveAttribute('data-toast-width', '400');
  });
});
