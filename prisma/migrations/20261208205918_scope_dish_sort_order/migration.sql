-- Scope the dish sort order to its category.
--
-- Existing rows use a global 1..N order. Re-rank them inside each category,
-- preserving the previous relative order (sortOrder, then name as tiebreaker).

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY "categoryId"
      ORDER BY "sortOrder", "name"
    ) AS position
  FROM "Dish"
)
UPDATE "Dish" AS dish
SET "sortOrder" = ranked.position
FROM ranked
WHERE dish.id = ranked.id;
