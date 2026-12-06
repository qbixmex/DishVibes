import type { FC } from "react";
import type { Metadata } from "next";
import { Logo } from "./(components)/logo";
import { MainNavigation } from "./(components)/main-navigation/main-navigation";
import { SearchDish } from "./(components)/search-dish";
import { Orders } from "./(components)/orders";
import { SignInOut } from "./(components)/sign-in-out";
import { ThemeSwitcher } from "@/shared/components/theme-switcher";
import { PublicProviders } from "./public-providers";
import { MobileMenu } from "./(components)/main-navigation/mobile-menu";
import { FooterSection } from "./(components)/footer-section";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: "Dish Vibes",
  description: "Restaurant application",
};

type Props = Readonly<LayoutProps<"/">>;

const PublicLayout: FC<Props> = ({ children }) => {
  return (
    <PublicProviders>
      <div className={styles.layout}>
        <header className={styles.header}>
          <nav className={styles.topNav}>
            <div className={styles.columnLeft}>
              <Logo />
              <MainNavigation />
            </div>
            <div className={styles.columnRight}>
              <SearchDish />
              <Orders />
              <SignInOut />
              <ThemeSwitcher />
              <MobileMenu />
            </div>
          </nav>
        </header>

        <main className={styles.main}>
          {children}
        </main>

        <footer id={styles.footer}>
          <FooterSection />
        </footer>
      </div>
    </PublicProviders>
  );
};

export default PublicLayout;
