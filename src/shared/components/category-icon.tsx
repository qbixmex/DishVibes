import type { FC } from 'react';
import {
  CATEGORY_ICONS,
  DEFAULT_CATEGORY_ICON,
  isCategoryIconName,
} from '@/shared/constants/category-icons';

type Props = Readonly<{
  name: string;
  className?: string;
}>;

export const CategoryIcon: FC<Props> = ({ name, className }) => {
  const iconName = isCategoryIconName(name) ? name : DEFAULT_CATEGORY_ICON;
  const Icon = CATEGORY_ICONS[iconName];

  return <Icon aria-hidden="true" className={className} />;
};
