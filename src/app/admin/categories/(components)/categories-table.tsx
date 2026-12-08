import type { FC } from 'react';
import Link from 'next/link';
import { FolderOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import { CategoryIcon } from '@/shared/components/category-icon';
import { Pagination } from '@/shared/components/pagination';
import { fetchCategoriesAction } from '../(actions)';
import { DeleteCategory } from './delete-category';
import { EditCategory } from './edit-category';
import { ShowCategory } from './show-category';
import styles from './categories-table.module.css';

const MAX_VISIBLE_ALIASES = 3;

type Props = Readonly<{
  query: string;
  currentPage: string;
}>;

export const CategoriesTable: FC<Props> = async ({ query, currentPage }) => {
  const pageNumber = Number(currentPage);
  const options: { page?: number; searchTerm: string } = { searchTerm: query };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  const { categories = [], pagination } = await fetchCategoriesAction(options);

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

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <Table aria-label="Categories">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[64px] md:w-[100px]">Order</TableHead>
              <TableHead className={`${styles.tabletOnly} w-[100px]`}>
                Icon
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-[120px] md:w-[180px]">Slug</TableHead>
              <TableHead className={styles.desktopOnly}>Aliases</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => {
              const visibleAliases = category.aliases.slice(0, MAX_VISIBLE_ALIASES);
              const hiddenAliases = category.aliases.length - visibleAliases.length;

              return (
                <TableRow key={category.id}>
                  <TableCell>{category.sortOrder}</TableCell>
                  <TableCell className={styles.tabletOnly}>
                    <Link
                      href={ADMIN_ROUTES.CATEGORIES_SHOW(category.id)}
                      aria-label={`View ${category.name}`}
                      className={styles.iconLink}
                    >
                      <CategoryIcon
                        name={category.icon}
                        className={styles.categoryIcon}
                      />
                    </Link>
                  </TableCell>
                  <TableCell className={styles.name}>{category.name}</TableCell>
                  <TableCell className={styles.slug}>{category.slug}</TableCell>
                  <TableCell className={styles.desktopOnly}>
                    {category.aliases.length === 0 ? (
                      <span className={styles.noAliases}>—</span>
                    ) : (
                      <div className={styles.aliases}>
                        {visibleAliases.map((alias) => (
                          <Badge key={alias} variant="secondary" className={styles.alias}>
                            {alias}
                          </Badge>
                        ))}
                        {hiddenAliases > 0 && (
                          <Badge
                            variant="outline"
                            className={styles.alias}
                            aria-label={`${hiddenAliases} more aliases`}
                          >
                            +{hiddenAliases}
                          </Badge>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className={styles.actions}>
                      <ShowCategory categoryId={category.id} />
                      <EditCategory categoryId={category.id} />
                      <DeleteCategory categoryId={category.id} />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className={styles.pagination}>
          <Pagination totalPages={pagination.totalPages} />
        </div>
      )}
    </div>
  );
};
