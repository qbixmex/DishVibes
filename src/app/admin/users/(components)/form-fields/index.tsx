'use client';

import type { FC } from 'react';
import { NameField } from './name-field';
import { UserNameField } from './user-name-field';
import { EmailField } from './email-field';
import { ImageField } from './image-field';
import { UserPasswordsFields } from './user-passwords-fields';
import { RolesField } from './roles-field';
import { ActiveSwitchField } from './active-switch-field';
import styles from './styles.module.css';

type Props = Readonly<{
  edit?: boolean;
  persistedUserId?: string;
  originalImageUrl?: string;
  scope?: 'admin' | 'self';
}>;

export const FormFields: FC<Props> = ({
  edit = false,
  persistedUserId,
  originalImageUrl,
  scope = 'admin',
}) => {
  return (
    <>
      <div className={styles.row}>
        <div className={styles.column}>
          <NameField />
        </div>
        <div className={styles.column}>
          <UserNameField />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.column}>
          <EmailField />
        </div>
        <div className={styles.column}>
          <ImageField
            persistedUserId={persistedUserId}
            originalImageUrl={originalImageUrl}
          />
        </div>
      </div>

      <UserPasswordsFields edit={edit} />

      {scope === 'admin' && (
        <div className={styles.row}>
          <div className={styles.column}>
            <RolesField />
          </div>
          <div className={styles.column}>
            <ActiveSwitchField />
          </div>
        </div>
      )}
    </>
  );
};
