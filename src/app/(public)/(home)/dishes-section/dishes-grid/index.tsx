import type { FC } from 'react';
import { DishItem } from '../../../(components)/dish-item';
import { fetchPublicDishCatalog } from '../../../(services)';
import styles from './styles.module.css';

type Props = Readonly<{ categoryId: string | null; }>;

export const DishesGrid: FC<Props> = async ({ categoryId }) => {
  const catalog = await fetchPublicDishCatalog();
  const dishes = (
    categoryId === null
      ? catalog.filter((dish) => dish.featured)
      : catalog.filter((dish) => dish.categoryId === categoryId)
  ).slice(0, 4);

  return (
    <div>
      <h2 className={styles.heading}>Main Dishes</h2>

      <div className={styles.dishesGrid}>
        {dishes.map((dish) => (
          <DishItem key={dish.id} dish={dish} />
        ))}
      </div>
    </div>
  );
};
