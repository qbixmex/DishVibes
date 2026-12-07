import type { FC } from 'react';
import { PasswordField } from './password-field';
import { PasswordConfirmationField } from './password-confirmation-field';
import styles from './styles.module.css';

type Props = Readonly<{ edit?: boolean }>;

export const UserPasswordsFields: FC<Props> = ({ edit }) => {
  return (
    <div className={styles.row}>
      <div className={styles.column}>
        <PasswordField edit={edit} />
      </div>
      <div className={styles.column}>
        <PasswordConfirmationField edit={edit} />
      </div>
    </div>
  );
};
