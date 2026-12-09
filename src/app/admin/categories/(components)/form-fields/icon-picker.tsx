'use client';

import { useState, type FC } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CategoryIcon } from '@/shared/components/category-icon';
import {
  CATEGORY_ICON_GROUPS,
  type CategoryIconName,
} from '@/shared/constants/category-icons';
import styles from './styles.module.css';

type Props = Readonly<{
  id?: string;
  value: CategoryIconName;
  onChange: (value: CategoryIconName) => void;
  onBlur?: () => void;
  invalid?: boolean;
}>;

export const IconPicker: FC<Props> = ({
  id,
  value,
  onChange,
  onBlur,
  invalid = false,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) setSearch('');
  };

  const handleSelect = (icon: CategoryIconName) => {
    onChange(icon);
    handleOpenChange(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            className={styles.iconTrigger}
            aria-invalid={invalid}
            onBlur={onBlur}
          >
            <span className={styles.iconTriggerValue}>
              <CategoryIcon name={value} className={styles.iconTriggerIcon} />
              <span>{value}</span>
            </span>
            <ChevronDownIcon data-icon="inline-end" />
          </Button>
        }
      />
      <PopoverContent align="start" className={styles.iconPopover}>
        <Command>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder="Search icons..."
          />
          <CommandList className={styles.iconList}>
            <CommandEmpty>No icons found.</CommandEmpty>
            {CATEGORY_ICON_GROUPS.map((group) => (
              <CommandGroup key={group.label} heading={group.label}>
                <div className={styles.iconGrid}>
                  {group.icons.map((name) => (
                    <CommandItem
                      key={name}
                      value={name}
                      title={name}
                      aria-label={name}
                      data-current={name === value || undefined}
                      className={styles.iconOption}
                      onSelect={() => handleSelect(name)}
                    >
                      <CategoryIcon
                        name={name}
                        className={styles.iconOptionIcon}
                      />
                    </CommandItem>
                  ))}
                </div>
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
