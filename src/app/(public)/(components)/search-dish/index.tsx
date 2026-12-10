import type { FC } from 'react';
import {
  fetchPublicCategories,
  fetchPublicDishCatalog,
} from '../../(services)';
import { SearchDishClient } from './search-dish-client';

export const SearchDish: FC = async () => {
  const [categories, dishes] = await Promise.all([
    fetchPublicCategories(),
    fetchPublicDishCatalog(),
  ]);

  return <SearchDishClient categories={categories} dishes={dishes} />;
};
