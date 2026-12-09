import type { FC } from 'react';
import { FolderOpen } from 'lucide-react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { resolveCategoriesPerPage } from '@/shared/constants/category';
import { fetchCategoriesAction } from '../(actions)';
import { CategoriesTableContent } from './categories-table-content';
import styles from './categories-table.module.css';

type Props = Readonly<{
  query: string;
  currentPage: string;
  perPage: string;
}>;

export const CategoriesTable: FC<Props> = async ({
  query,
  currentPage,
  perPage,
}) => {
  const pageNumber = Number(currentPage);
  const pageSize = resolveCategoriesPerPage(perPage);
  const options: {
    page?: number;
    take: number | 'all';
    searchTerm: string;
  } = {
    searchTerm: query,
    take: pageSize,
  };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  const {
    categories = [],
    pagination,
    total: fetchedTotal,
  } = await fetchCategoriesAction(options);
  const total = fetchedTotal ?? 0;

  if (!categories || categories.length === 0) {
    return (
      <Empty className={styles.empty}>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-28">
            <FolderOpen aria-hidden="true" className="size-22" strokeWidth={1.5} />
          </EmptyMedia>
          <EmptyTitle>No categories found</EmptyTitle>
          <EmptyDescription>
            Try a different search term or create a new category.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const canReorder = query.trim() === '';
  const offset =
    pageSize === 'all' ? 0 : ((pagination?.currentPage ?? 1) - 1) * pageSize;

  return (
    <CategoriesTableContent
      key={`${query}-${pagination?.currentPage ?? 1}-${pageSize}-${categories
        .map((category) => category.id)
        .join('|')}`}
      categories={categories}
      pagination={pagination}
      total={total}
      pageSize={pageSize}
      offset={offset}
      canReorder={canReorder}
    />
  );
};
