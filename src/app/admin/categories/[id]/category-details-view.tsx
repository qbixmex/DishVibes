import type { FC } from 'react';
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
import { CategoryIcon } from '@/shared/components/category-icon';
import type { Category } from '@/shared/interfaces/category.interface';
import { fetchCategoryAction } from '../(actions)';
import styles from './category-details-view.module.css';

type Props = Readonly<{
  params: Promise<{
    id: string;
  }>;
}>;

export const CategoryDetailsView: FC<Props> = async ({ params }) => {
  const categoryId = (await params).id;
  const response = await fetchCategoryAction(categoryId);

  if (!response.ok || !response.category) {
    redirect(
      `${ADMIN_ROUTES.CATEGORIES}?error=${encodeURIComponent(response.message)}`,
    );
  }

  const category = response.category as Category;

  return (
    <div className={styles.page}>
      <Card className={styles.card}>
        <CardHeader>
          <CardTitle className={styles.title}>Category details</CardTitle>
          <CardAction>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href={ADMIN_ROUTES.CATEGORIES_EDIT(category.id)}
                    aria-label="Edit category"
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
          <Table>
            <TableBody>
              <TableRow>
                <TableHead className={styles.label}>Name:</TableHead>
                <TableCell>{category.name || 'N/A'}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Slug:</TableHead>
                <TableCell className={styles.slug}>{category.slug}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Icon:</TableHead>
                <TableCell>
                  <div className={styles.iconValue}>
                    <CategoryIcon
                      name={category.icon}
                      className={styles.icon}
                    />
                    <span>{category.icon}</span>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Aliases:</TableHead>
                <TableCell>
                  {category.aliases.length === 0 ? (
                    'N/A'
                  ) : (
                    <div className={styles.aliases}>
                      {category.aliases.map((alias) => (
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
                <TableHead className={styles.label}>Order:</TableHead>
                <TableCell>{category.sortOrder}</TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Created at:</TableHead>
                <TableCell>
                  {format(new Date(category.createdAt), 'PPP', { locale: enUS })}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableHead className={styles.label}>Updated at:</TableHead>
                <TableCell>
                  {format(new Date(category.updatedAt), 'PPP', { locale: enUS })}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
