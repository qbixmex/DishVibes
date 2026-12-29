import type { FC } from "react";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import styles from './layout.module.css';
import { cn } from "cn";

export const metadata: Metadata = {
  title: "Login | Dish Vibes",
  description: "Admin login page",
  robots: 'noindex, nofollow',
};

type Props = Readonly<LayoutProps<"/">>;

const AdminLayout: FC<Props> = ({ children }) => {
  return (
    <div className={cn(styles.layout, 'dark')}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{ style: { width: 400 } }}
        richColors
        duration={3000}
        theme="system"
      />
    </div>
  );
};

export default AdminLayout;
