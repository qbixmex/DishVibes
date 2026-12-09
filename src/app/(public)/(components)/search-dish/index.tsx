import type { FC } from 'react';
import { fetchPublicCategories } from '../../(services)';
import { SearchDishClient } from './search-dish-client';

export const SearchDish: FC = async () => {
  const categories = await fetchPublicCategories();

  return <SearchDishClient categories={categories} />;
};
