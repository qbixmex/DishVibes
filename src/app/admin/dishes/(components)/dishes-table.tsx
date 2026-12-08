import type { FC } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { UtensilsCrossed } from 'lucide-react';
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
import { Pagination } from '@/shared/components/pagination';
import { formatCurrency } from '@/lib/utils';
import { fetchDishesAction } from '../(actions)';
import { DeleteDish } from './delete-dish';
import { EditDish } from './edit-dish';
import { ShowDish } from './show-dish';
import styles from './dishes-table.module.css';

const MAX_VISIBLE_ALIASES = 3;

type Props = Readonly<{
  query: string;
  currentPage: string;
  category: string;
  featured: string;
}>;

export const DishesTable: FC<Props> = async ({
  query,
  currentPage,
  category,
  featured,
}) => {
  const pageNumber = Number(currentPage);
  const options: {
    page?: number;
    searchTerm: string;
    categoryId?: string;
    featured?: boolean;
  } = { searchTerm: query };

  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    options.page = pageNumber;
  }

  if (category) {
    options.categoryId = category;
  }

  if (featured === 'true' || featured === 'false') {
    options.featured = featured === 'true';
  }

  const { dishes = [], pagination } = await fetchDishesAction(options);

  if (!dishes || dishes.length === 0) {
    return (
      <Empty className={styles.empty}>
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-28">
            <UtensilsCrossed
              aria-hidden="true"
              className="size-22"
              strokeWidth={1.5}
            />
          </EmptyMedia>
          <EmptyTitle>No dishes found</EmptyTitle>
          <EmptyDescription>
            Try a different search term or create a new dish.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <Table aria-label="Dishes">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[64px] md:w-[100px]">Order</TableHead>
              <TableHead className={`${styles.tabletOnly} w-[72px]`}>
                Image
              </TableHead>
              <TableHead>Dish</TableHead>
              <TableHead className={styles.desktopOnly}>Category</TableHead>
              <TableHead className="w-[100px]">Price</TableHead>
              <TableHead className={styles.tabletOnly}>Featured</TableHead>
              <TableHead className={styles.desktopOnly}>Active</TableHead>
              <TableHead className={styles.desktopOnly}>Aliases</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dishes.map((dish) => {
              const visibleAliases = dish.aliases.slice(0, MAX_VISIBLE_ALIASES);
              const hiddenAliases = dish.aliases.length - visibleAliases.length;

              return (
                <TableRow key={dish.id}>
                  <TableCell>{dish.sortOrder}</TableCell>
                  <TableCell className={styles.tabletOnly}>
                    <Link
                      href={ADMIN_ROUTES.DISHES_SHOW(dish.id)}
                      aria-label={`View ${dish.name}`}
                      className={styles.imageLink}
                    >
                      <Image
                        src={dish.imageUrl}
                        alt={dish.name}
                        width={48}
                        height={48}
                        className={styles.image}
                      />
                    </Link>
                  </TableCell>
                  <TableCell>
                    <div className={styles.nameCell}>
                      <span className={styles.name}>{dish.name}</span>
                      <span className={styles.slug}>{dish.slug}</span>
                    </div>
                  </TableCell>
                  <TableCell className={styles.desktopOnly}>
                    {dish.category.name}
                  </TableCell>
                  <TableCell>{formatCurrency(dish.price)}</TableCell>
                  <TableCell className={styles.tabletOnly}>
                    <Badge variant={dish.featured ? 'default' : 'outline'}>
                      {dish.featured ? 'featured' : 'regular'}
                    </Badge>
                  </TableCell>
                  <TableCell className={styles.desktopOnly}>
                    <Badge variant={dish.isActive ? 'default' : 'secondary'}>
                      {dish.isActive ? 'active' : 'inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className={styles.desktopOnly}>
                    {dish.aliases.length === 0 ? (
                      <span className={styles.noAliases}>—</span>
                    ) : (
                      <div className={styles.aliases}>
                        {visibleAliases.map((alias) => (
                          <Badge
                            key={alias}
                            variant="secondary"
                            className={styles.alias}
                          >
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
                      <ShowDish dishId={dish.id} />
                      <EditDish dishId={dish.id} />
                      <DeleteDish dishId={dish.id} />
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
