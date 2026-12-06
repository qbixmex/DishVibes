import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeSwitcher } from "@/shared/components/theme-switcher";
import styles from "./styles.module.css";
import { SignOut } from "../../sign-out";

export const SiteHeader = () => {
  return (
    <header className={styles.header}>
      <div className={styles.wrapper}>
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              Admin
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbLink>
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            {/*
              <BreadcrumbItem>
                <BreadcrumbPage>current page</BreadcrumbPage>
              </BreadcrumbItem>
            */}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex items-center gap-2">
          <SignOut />
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
};
