const { mockUpdateState, mockToastSuccess, mockToastError } = vi.hoisted(
  () => ({
    mockUpdateState: vi.fn(),
    mockToastSuccess: vi.fn(),
    mockToastError: vi.fn(),
  }),
);

vi.mock('sonner', () => ({
  toast: {
    success: mockToastSuccess,
    error: mockToastError,
  },
}));

import { ToggleSwitch } from '@/shared/components/toggle-switch';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const renderSwitch = (
  state: boolean,
  props: Partial<Parameters<typeof ToggleSwitch>[0]> = {},
) =>
  render(
    <ToggleSwitch
      resource={{ id: 'dish_0001', state }}
      updateResourceStateAction={mockUpdateState}
      label="Toggle featured for Pepperoni Pizza"
      errorMessage="The featured state could not be updated"
      {...props}
    />,
  );

describe('Tests on <ToggleSwitch /> component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateState.mockResolvedValue({
      ok: true,
      message: 'Dish updated successfully',
    });
  });

  test('Should render the switch with its state and accessible label', () => {
    renderSwitch(true);

    const toggle = screen.getByRole('switch', {
      name: 'Toggle featured for Pepperoni Pizza',
    });

    expect(toggle).toBeChecked();
  });

  test('Should render an unchecked switch when the state is false', () => {
    renderSwitch(false);

    expect(
      screen.getByRole('switch', {
        name: 'Toggle featured for Pepperoni Pizza',
      }),
    ).not.toBeChecked();
  });

  test('Should call the action and show a success toast', async () => {
    const user = userEvent.setup();

    renderSwitch(false);

    await user.click(
      screen.getByRole('switch', {
        name: 'Toggle featured for Pepperoni Pizza',
      }),
    );

    await waitFor(() => {
      expect(mockUpdateState).toHaveBeenCalledWith('dish_0001', true);
    });
    expect(mockToastSuccess).toHaveBeenCalledWith(
      'Dish updated successfully',
    );
  });

  test('Should show the action error message when it fails', async () => {
    mockUpdateState.mockResolvedValue({
      ok: false,
      message: 'Dish not found',
    });

    const user = userEvent.setup();

    renderSwitch(true);

    await user.click(
      screen.getByRole('switch', {
        name: 'Toggle featured for Pepperoni Pizza',
      }),
    );

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Dish not found');
    });
  });

  test('Should show the fallback error message when the action throws', async () => {
    mockUpdateState.mockRejectedValue(new Error('network down'));

    const user = userEvent.setup();

    renderSwitch(true, {
      errorMessage: 'The featured state could not be updated',
    });

    await user.click(
      screen.getByRole('switch', {
        name: 'Toggle featured for Pepperoni Pizza',
      }),
    );

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith(
        'The featured state could not be updated',
      );
    });
  });
});
