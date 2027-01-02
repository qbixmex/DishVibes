import {
  Apple,
  Banana,
  Cherry,
  Citrus,
  Grape,
  Carrot,
  Broccoli,
  LeafyGreen,
  Bean,
  Nut,
  Wheat,
  Leaf,
  Beef,
  Drumstick,
  Ham,
  Fish,
  FishSymbol,
  Egg,
  EggFried,
  Cheese,
  Pizza,
  Hamburger,
  Sandwich,
  Salad,
  Soup,
  CookingPot,
  Utensils,
  UtensilsCrossed,
  ChefHat,
  Vegan,
  Croissant,
  Cookie,
  Cake,
  CakeSlice,
  Cupcake,
  Dessert,
  Donut,
  Candy,
  CandyCane,
  Lollipop,
  IceCreamBowl,
  IceCreamCone,
  Popcorn,
  Coffee,
  CupSoda,
  Milk,
  Beer,
  Wine,
  BottleWine,
  Martini,
  Blender,
  Microwave,
  Refrigerator,
  LayoutGrid,
  type LucideIcon,
} from 'lucide-react';

/**
 * Icons a category can use, grouped by topic. Every group is merged below into
 * a single flat record whose keys are the values persisted in the database.
 */
const PRODUCE_ICONS = {
  Apple,
  Banana,
  Cherry,
  Citrus,
  Grape,
  Carrot,
  Broccoli,
  LeafyGreen,
  Bean,
  Nut,
  Wheat,
  Leaf,
} as const satisfies Record<string, LucideIcon>;

const PROTEIN_ICONS = {
  Beef,
  Drumstick,
  Ham,
  Fish,
  FishSymbol,
  Egg,
  EggFried,
  Cheese,
} as const satisfies Record<string, LucideIcon>;

const DISH_ICONS = {
  Pizza,
  Hamburger,
  Sandwich,
  Salad,
  Soup,
  CookingPot,
  Utensils,
  UtensilsCrossed,
  ChefHat,
  Vegan,
} as const satisfies Record<string, LucideIcon>;

const SWEET_ICONS = {
  Croissant,
  Cookie,
  Cake,
  CakeSlice,
  Cupcake,
  Dessert,
  Donut,
  Candy,
  CandyCane,
  Lollipop,
  IceCreamBowl,
  IceCreamCone,
  Popcorn,
} as const satisfies Record<string, LucideIcon>;

const DRINK_ICONS = {
  Coffee,
  CupSoda,
  Milk,
  Beer,
  Wine,
  BottleWine,
  Martini,
} as const satisfies Record<string, LucideIcon>;

const APPLIANCE_ICONS = {
  Blender,
  Microwave,
  Refrigerator,
} as const satisfies Record<string, LucideIcon>;

const GENERIC_ICONS = {
  LayoutGrid,
} as const satisfies Record<string, LucideIcon>;

const toIconNames = <Icons extends Record<string, LucideIcon>>(
  icons: Icons,
): (keyof Icons)[] => Object.keys(icons) as (keyof Icons)[];

/**
 * Flat record of every available icon: the key is the value persisted in the
 * database and the value is the Lucide component rendered in the UI.
 */
export const CATEGORY_ICONS = {
  ...PRODUCE_ICONS,
  ...PROTEIN_ICONS,
  ...DISH_ICONS,
  ...SWEET_ICONS,
  ...DRINK_ICONS,
  ...APPLIANCE_ICONS,
  ...GENERIC_ICONS,
} as const satisfies Record<string, LucideIcon>;

export type CategoryIconName = keyof typeof CATEGORY_ICONS;

export const CATEGORY_ICON_NAMES = Object.keys(
  CATEGORY_ICONS,
) as CategoryIconName[];

export type CategoryIconGroup = Readonly<{
  label: string;
  icons: readonly CategoryIconName[];
}>;

/**
 * Same catalog grouped by topic. Used by the icon picker to keep the grid
 * browsable; the persisted value is still the flat icon name.
 */
export const CATEGORY_ICON_GROUPS: readonly CategoryIconGroup[] = [
  { label: 'Fruits & vegetables', icons: toIconNames(PRODUCE_ICONS) },
  { label: 'Protein', icons: toIconNames(PROTEIN_ICONS) },
  { label: 'Dishes', icons: toIconNames(DISH_ICONS) },
  { label: 'Sweets & bakery', icons: toIconNames(SWEET_ICONS) },
  { label: 'Drinks', icons: toIconNames(DRINK_ICONS) },
  { label: 'Appliances', icons: toIconNames(APPLIANCE_ICONS) },
  { label: 'Generic', icons: toIconNames(GENERIC_ICONS) },
];

export const DEFAULT_CATEGORY_ICON: CategoryIconName = 'UtensilsCrossed';

/**
 * Type guard that checks whether a value is a known category icon name.
 *
 * Used to validate icon values coming from the database or a form before
 * rendering them with `CATEGORY_ICONS`, so an unknown value can fall back to
 * `DEFAULT_CATEGORY_ICON` instead of crashing the picker.
 *
 * @param value - Icon name to validate.
 * @returns `true` when the value is a key of `CATEGORY_ICONS`.
 *
 * @example
 * const icon = isCategoryIconName(category.icon)
 *   ? category.icon
 *   : DEFAULT_CATEGORY_ICON;
 */
export const isCategoryIconName = (value: string): value is CategoryIconName =>
  value in CATEGORY_ICONS;
