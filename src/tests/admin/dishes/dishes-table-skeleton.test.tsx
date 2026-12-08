import { DishesTableSkeleton } from '@/app/admin/dishes/(components)/dishes-table-skeleton';
import { render, screen } from '@testing-library/react';

const countSkeletons = (container: HTMLElement) =>
  container.querySelectorAll('[data-slot="skeleton"]').length;

describe('Tests on DishesTableSkeleton', () => {
  test('Should render with an accessible loading label', () => {
    render(<DishesTableSkeleton />);

    const skeleton = screen.getByLabelText('Loading dishes');

    expect(skeleton).toBeInTheDocument();
    expect(screen.getByTestId('dishes-table-skeleton')).toBe(skeleton);
  });

  test('Should render the default six rows with seven columns', () => {
    render(<DishesTableSkeleton />);

    const wrapper = screen.getByTestId('dishes-table-skeleton');

    expect(wrapper.children).toHaveLength(6);
    expect(countSkeletons(wrapper)).toBe(6 * 7);

    for (const row of Array.from(wrapper.children)) {
      expect(row.childElementCount).toBe(7);
    }
  });

  test('Should respect the rowCount prop', () => {
    render(<DishesTableSkeleton rowCount={2} />);

    const wrapper = screen.getByTestId('dishes-table-skeleton');

    expect(wrapper.children).toHaveLength(2);
    expect(countSkeletons(wrapper)).toBe(2 * 7);
  });

  test('Should respect the colCount prop', () => {
    render(<DishesTableSkeleton colCount={3} />);

    const wrapper = screen.getByTestId('dishes-table-skeleton');

    expect(countSkeletons(wrapper)).toBe(6 * 3);

    for (const row of Array.from(wrapper.children)) {
      expect(row.childElementCount).toBe(3);
    }
  });

  test('Should respect both props at the same time', () => {
    render(<DishesTableSkeleton colCount={4} rowCount={3} />);

    const wrapper = screen.getByTestId('dishes-table-skeleton');

    expect(wrapper.children).toHaveLength(3);
    expect(countSkeletons(wrapper)).toBe(12);
  });
});
