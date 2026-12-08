export interface Dish {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  description: string;
  price: number;
  featured: boolean;
  isActive: boolean;
  aliases: string[];
  sortOrder: number;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DishCategorySummary {
  id: string;
  name: string;
  slug: string;
}

/** Dish row used by the admin list, including its category summary. */
export interface DishWithCategory extends Dish {
  category: DishCategorySummary;
}

/**
 * Presentation-only dish used by the public pages, which still read from
 * `src/shared/data/*`.
 */
export interface StaticDish {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  description: string;
  price: number;
  featured: boolean;
  categoryId: string;
}
