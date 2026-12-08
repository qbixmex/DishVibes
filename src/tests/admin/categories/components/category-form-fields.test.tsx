import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MAX_CATEGORY_ALIASES } from '@/shared/schemas';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  back: vi.fn(),
  createCategoryAction: vi.fn(),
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

vi.mock('@/app/admin/categories/(actions)', () => ({
  createCategoryAction: mocks.createCategoryAction,
}));

import { CategoryCreateForm } from '@/app/admin/categories/create/category-create-form';

const renderComponent = () => {
  const user = userEvent.setup();

  render(<CategoryCreateForm defaultSortOrder={1} />);

  return {
    user,
    nameInput: screen.getByLabelText(/^name/i),
    slugInput: screen.getByLabelText(/^slug/i),
    aliasesInput: screen.getByLabelText(/^aliases/i),
  };
};

describe('Tests on the category form fields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('Should render every field', () => {
    renderComponent();

    expect(screen.getByLabelText(/^name/i)).toBeVisible();
    expect(screen.getByLabelText(/^slug/i)).toBeVisible();
    expect(screen.getByLabelText(/^icon/i)).toBeVisible();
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

    await user.clear(slugInput);
    await user.type(slugInput, 'my-custom-slug');
    await user.type(nameInput, 'Pizza Place');

    expect(slugInput).toHaveValue('my-custom-slug');
  });

  test('Should add an alias with Enter', async () => {
    const { user, aliasesInput } = renderComponent();

    await user.type(aliasesInput, 'spicy{Enter}');

    expect(screen.getByText('spicy')).toBeInTheDocument();
    expect(aliasesInput).toHaveValue('');
  });

  test('Should add an alias with a comma', async () => {
    const { user, aliasesInput } = renderComponent();

    await user.type(aliasesInput, 'hot,');

    expect(screen.getByText('hot')).toBeInTheDocument();
    expect(aliasesInput).toHaveValue('');
  });

  test('Should lowercase and dedupe aliases', async () => {
    const { user, aliasesInput } = renderComponent();

    await user.type(aliasesInput, 'Spicy{Enter}');
    await user.type(aliasesInput, 'SPICY{Enter}');

    expect(screen.getAllByText('spicy')).toHaveLength(1);
  });

  test('Should remove an alias with its X button', async () => {
    const { user, aliasesInput } = renderComponent();

    await user.type(aliasesInput, 'spicy{Enter}');
    await user.click(screen.getByRole('button', { name: 'Remove spicy' }));

    expect(screen.queryByText('spicy')).not.toBeInTheDocument();
  });

  test('Should remove the last alias with Backspace on an empty input', async () => {
    const { user, aliasesInput } = renderComponent();

    await user.type(aliasesInput, 'first{Enter}');
    await user.type(aliasesInput, 'second{Enter}');
    await user.keyboard('{Backspace}');

    expect(screen.getByText('first')).toBeInTheDocument();
    expect(screen.queryByText('second')).not.toBeInTheDocument();
  });

  test('Should not remove aliases with Backspace while typing', async () => {
    const { user, aliasesInput } = renderComponent();

    await user.type(aliasesInput, 'first{Enter}');
    await user.type(aliasesInput, 'second');

    await user.keyboard('{Backspace}');

    expect(screen.getByText('first')).toBeInTheDocument();
    expect(aliasesInput).toHaveValue('secon');
  });

  test('Should only keep the maximum number of aliases', async () => {
    const { aliasesInput } = renderComponent();

    const aliases = Array.from(
      { length: MAX_CATEGORY_ALIASES + 2 },
      (_, index) => `alias-${index}`,
    );

    fireEvent.paste(aliasesInput, {
      clipboardData: { getData: () => aliases.join(',') },
    });

    expect(screen.getByText(`alias-${MAX_CATEGORY_ALIASES - 1}`)).toBeVisible();
    expect(screen.queryByText(`alias-${MAX_CATEGORY_ALIASES}`)).not.toBeInTheDocument();
    expect(aliasesInput).toBeDisabled();
    expect(aliasesInput).toHaveAttribute(
      'placeholder',
      'Alias limit reached',
    );
  });

  test('Should allow selecting another icon', async () => {
    const { user } = renderComponent();
    const trigger = screen.getByRole('button', { name: /icon/i });

    expect(trigger).toHaveTextContent('UtensilsCrossed');

    await user.click(trigger);

    const pizzaOption = await screen.findByRole('option', { name: 'Pizza' });

    await user.click(pizzaOption);

    expect(screen.getByRole('button', { name: /icon/i })).toHaveTextContent(
      'Pizza',
    );
  });

  test('Should filter the icons by search term', async () => {
    const { user } = renderComponent();

    await user.click(screen.getByRole('button', { name: /icon/i }));

    const searchInput = await screen.findByPlaceholderText('Search icons...');

    await user.type(searchInput, 'pizza');

    expect(screen.getByRole('option', { name: 'Pizza' })).toBeVisible();
    expect(
      screen.queryByRole('option', { name: 'Banana' }),
    ).not.toBeInTheDocument();
  });

  test('Should start the sort order at one', () => {
    renderComponent();

    const sortOrderInput = screen.getByLabelText(/^sort order/i);

    expect(sortOrderInput).toHaveAttribute('min', '1');
    expect(sortOrderInput).toHaveValue(1);
  });

  test('Should group the icons and mark the current one', async () => {
    const { user } = renderComponent();

    await user.click(screen.getByRole('button', { name: /icon/i }));

    expect(
      await screen.findByText('Fruits & vegetables'),
    ).toBeInTheDocument();
    expect(screen.getByText('Drinks')).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'UtensilsCrossed' }),
    ).toHaveAttribute('data-current', 'true');
    expect(screen.getByRole('option', { name: 'Pizza' })).not.toHaveAttribute(
      'data-current',
    );
  });
});
