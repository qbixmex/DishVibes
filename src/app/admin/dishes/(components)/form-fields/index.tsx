'use client';

import type { FC } from 'react';
import { NameField } from './name-field';
import { SlugField } from './slug-field';
import { DescriptionField } from './description-field';
import { PriceField } from './price-field';
import { CategoryField } from './category-field';
import { ImageField } from './image-field';
import { FeaturedField } from './featured-field';
import { ActiveField } from './active-field';
import { SortOrderField } from './sort-order-field';
import { AliasesField } from './aliases-field';
import type { DishCategoryOption } from '../../(services)';
import styles from './styles.module.css';

type Props = Readonly<{
  categoryOptions: DishCategoryOption[];
  persistedDishId?: string;
  originalImageUrl?: string;
}>;

export const FormFields: FC<Props> = ({
  categoryOptions,
  persistedDishId,
  originalImageUrl,
}) => {
  return (
    <>
      <div className={styles.row}>
        <div className={styles.column}>
          <NameField />
        </div>
        <div className={styles.column}>
          <SlugField />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.column}>
          <PriceField />
        </div>
        <div className={styles.column}>
          <CategoryField categoryOptions={categoryOptions} />
        </div>
      </div>

      <DescriptionField />

      <div className={styles.row}>
        <div className={styles.column}>
          <ImageField
            persistedDishId={persistedDishId}
            originalImageUrl={originalImageUrl}
          />
        </div>
        <div className={styles.column}>
          <div className={styles.switches}>
            <FeaturedField />
            <ActiveField />
            <SortOrderField />
          </div>
        </div>
      </div>

      <AliasesField />
    </>
  );
};
