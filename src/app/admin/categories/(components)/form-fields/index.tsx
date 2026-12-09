'use client';

import type { FC } from 'react';
import { NameField } from './name-field';
import { SlugField } from './slug-field';
import { AliasesField } from './aliases-field';
import { IconField } from './icon-field';
import { SortOrderField } from './sort-order-field';
import styles from './styles.module.css';

export const FormFields: FC = () => {
  return (
    <>
      <div className={styles.row}>
        <div className={styles.column}>
          <NameField />
        </div>
        <div className={styles.column}>
          <SlugField />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.column}>
          <IconField />
        </div>
        <div className={styles.column}>
          <SortOrderField />
        </div>
      </div>

      <AliasesField />
    </>
  );
};
