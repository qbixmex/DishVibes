import { Suspense } from "react";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeSwitcher } from "@/shared/components/theme-switcher";
import styles from "./styles.module.css";
import { SignOut } from "../../sign-out";
import { AdminBreadcrumb } from "./breadcrumb";

export const SiteHeader = () => {
  return (
    <header className={styles.header}>
      <div className={styles.wrapper}>
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />
        <Suspense fallback={null}>
          <AdminBreadcrumb />
        </Suspense>
        <div className="ml-auto flex items-center gap-2">
          <SignOut />
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
};
