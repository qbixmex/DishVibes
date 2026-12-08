import type { FC } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Pencil } from 'lucide-react';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ADMIN_ROUTES } from '@/shared/constants/admin.routes';
import type { Dish } from '@/shared/interfaces/dish.interface';
import { formatCurrency } from '@/lib/utils';
import { fetchCategoryAction } from '@/app/admin/categories/(actions)';
import { fetchDishAction } from '../(actions)';
import styles from './dish-details-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

export const DishDetailsView: FC<Props> = async ({ params }) => {
  const dishId = (await params).id;
  const response = await fetchDishAction(dishId);

  if (!response.ok || !response.dish) {
    redirect(
      `${ADMIN_ROUTES.DISHES}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const dish = response.dish as Dish;
  const categoryResponse = await fetchCategoryAction(dish.categoryId);
  const categoryName = categoryResponse.ok
    ? categoryResponse.category?.name
    : undefined;

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Dish details</CardTitle>
          <CardAction>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href={ADMIN_ROUTES.DISHES_EDIT(dish.id)}
                    aria-label="Edit dish"
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'icon',
                    })}
                  >
                    <Pencil aria-hidden="true" />
                  </Link>
                }
              />
              <TooltipContent side="left">edit</TooltipContent>
            </Tooltip>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className={styles.imageWrapper}>
            <Image
              src={dish.imageUrl}
              alt={dish.name}
              width={240}
              height={240}
              className={styles.image}
            />
          </div>

          <Table>
            <TableBody>
              <TableRow>
                <TableHead className={styles.label}>Name:</TableHead>
                <TableCell>{dish.name || 'N/A'}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Slug:</TableHead>
                <TableCell className={styles.slug}>{dish.slug}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Category:</TableHead>
                <TableCell>{categoryName ?? dish.categoryId}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Price:</TableHead>
                <TableCell>{formatCurrency(dish.price)}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Description:</TableHead>
                <TableCell className={styles.description}>
                  {dish.description}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Featured:</TableHead>
                <TableCell>
                  <Badge variant={dish.featured ? 'default' : 'outline'}>
                    {dish.featured ? 'featured' : 'regular'}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Active:</TableHead>
                <TableCell>
                  <Badge variant={dish.isActive ? 'default' : 'secondary'}>
                    {dish.isActive ? 'active' : 'inactive'}
                  </Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Aliases:</TableHead>
                <TableCell>
                  {dish.aliases.length === 0 ? (
                    'N/A'
                  ) : (
                    <div className={styles.aliases}>
                      {dish.aliases.map((alias) => (
                        <Badge
                          key={alias}
                          variant="secondary"
                          className={styles.alias}
                        >
                          {alias}
                        </Badge>
                      ))}
                    </div>
                  )}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>
                  Order in category:
                </TableHead>
                <TableCell>{dish.sortOrder}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Created at:</TableHead>
                <TableCell>
                  {format(new Date(dish.createdAt), 'PPP', { locale: enUS })}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Updated at:</TableHead>
                <TableCell>
                  {format(new Date(dish.updatedAt), 'PPP', { locale: enUS })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
