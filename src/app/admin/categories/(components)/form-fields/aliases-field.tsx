'use client';

import { useState, type ClipboardEvent, type FC, type KeyboardEvent } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { X } from 'lucide-react';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  MAX_CATEGORY_ALIASES,
  type CreateCategoryValues,
} from '@/shared/schemas';
import styles from './styles.module.css';

const normalizeAlias = (value: string) => value.trim().toLowerCase();

export const AliasesField: FC = () => {
  const { control } = useFormContext<CreateCategoryValues>();
  const [inputValue, setInputValue] = useState('');

  return (
    <Controller
      name="aliases"
      control={control}
      render={({ field, fieldState }) => {
        const aliases: string[] = Array.isArray(field.value) ? field.value : [];
        const isFull = aliases.length >= MAX_CATEGORY_ALIASES;

        const addAliases = (value: string) => {
          const candidates = value
            .split(',')
            .map(normalizeAlias)
            .filter(Boolean);

          if (candidates.length === 0) return;

          const next = [...aliases];

          for (const candidate of candidates) {
            if (next.length >= MAX_CATEGORY_ALIASES) break;
            if (next.includes(candidate)) continue;

            next.push(candidate);
          }

          if (next.length !== aliases.length) field.onChange(next);
        };

        const commitInput = () => {
          if (!inputValue.trim()) return;

          addAliases(inputValue);
          setInputValue('');
        };

        const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            commitInput();
            return;
          }

          if (
            event.key === 'Backspace' &&
            inputValue === '' &&
            aliases.length > 0
          ) {
            event.preventDefault();
            field.onChange(aliases.slice(0, -1));
          }
        };

        const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
          const text = event.clipboardData.getData('text');

          if (!text.includes(',')) return;

          event.preventDefault();
          addAliases(text);
        };

        const removeAlias = (alias: string) => {
          field.onChange(aliases.filter((current) => current !== alias));
        };

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="category-aliases">
              Aliases <span className={styles.optional}>(optional)</span>
            </FieldLabel>
            <div className={styles.aliasContainer}>
              {aliases.map((alias) => (
                <span key={alias} className={styles.aliasChip}>
                  {alias}
                  <button
                    type="button"
                    className={styles.aliasRemove}
                    aria-label={`Remove ${alias}`}
                    onClick={() => removeAlias(alias)}
                  >
                    <X aria-hidden="true" />
                  </button>
                </span>
              ))}
              <Input
                id="category-aliases"
                value={inputValue}
                className={styles.aliasInput}
                placeholder={
                  isFull
                    ? 'Alias limit reached'
                    : aliases.length === 0
                      ? 'Type an alias and press Enter'
                      : 'Add alias'
                }
                disabled={isFull}
                aria-invalid={fieldState.invalid}
                onChange={(event) => setInputValue(event.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                onBlur={commitInput}
              />
            </div>
            <FieldDescription>
              Press Enter or comma to add an alias. Backspace removes the last
              one. Up to {MAX_CATEGORY_ALIASES} aliases.
            </FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
};
