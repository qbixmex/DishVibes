import type { StaticDish } from "@/shared/interfaces/dish.interface";
import { dishes } from "@/shared/data/all-dishes";

const requests = new Map<string, Promise<StaticDish[]>>();

export const resetHomeDishesCache = (): void => {
  requests.clear();
};

export const getHomeDishes = ({
  categoryId,
  limit,
}: {
  categoryId: string | null;
  limit: number;
}): Promise<StaticDish[]> => {
  const key = `${categoryId ?? 'category-id'}_limit-${limit}`;

  const cachedDish = requests.get(key);

  if (cachedDish) return cachedDish;

  const request = new Promise<StaticDish[]>((resolve) => {
    const resultDishes: StaticDish[] = [];

    for (const dish of dishes) {
      if (resultDishes.length >= limit) break;
      if (
        (categoryId === null && dish.featured === false) ||
        (categoryId !== null && categoryId !== dish.categoryId)
      ) continue;
      resultDishes.push(dish);
    }

    resolve(resultDishes);
  });

  requests.set(key, request);

  return request;
};
