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
 * Serializable dish projection used by the public pages. It is built from the
 * Prisma `Dish` row: `price` is mapped to a number and a missing `imageUrl`
 * becomes an empty string so the presentation components keep their current
 * placeholder checks.
 */
export interface PublicDish {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
  description: string;
  price: number;
  featured: boolean;
  categoryId: string;
}

/**
 * @deprecated Use `PublicDish` for database-backed public pages. Kept as an
 * alias because the seed fixtures in `src/shared/data/*` still use it.
 */
export type StaticDish = PublicDish;
