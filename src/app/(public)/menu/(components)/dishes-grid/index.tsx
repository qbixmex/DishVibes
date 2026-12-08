import type { FC } from 'react';
import type { StaticDish } from '@/shared/interfaces/dish.interface';
import { DishItem } from '@/app/(public)/(components)/dish-item';
import styles from './styles.module.css';

type Props = Readonly<{ dishes: StaticDish[]; }>;

export const DishesGrid: FC<Props> = ({ dishes }) => {
  return (
    <div className={styles.dishesGrid}>
      {dishes.map((dish) => (
        <DishItem key={dish.id} dish={dish} />
      ))}
    </div>
  );
};
