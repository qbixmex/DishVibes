import { SectionCards } from "@/app/admin/(components)/admin-panel/section-cards";
import styles from "./page.module.css";

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />

          <div className="grid auto-rows-min gap-4 md:grid-cols-3 px-4 lg:px-6">
            <div className={styles.sectionPlaceholder} />
            <div className={styles.sectionPlaceholder} />
            <div className={styles.sectionPlaceholder} />
          </div>

          <div className="grid auto-rows-min gap-4 md:grid-cols-2 px-4 lg:px-6">
            <div className={styles.sectionPlaceholder} />
            <div className={styles.sectionPlaceholder} />
          </div>

          <div className="grid auto-rows-min gap-4 px-4 lg:px-6">
            <div className={styles.sectionPlaceholder} />
          </div>
        </div>
      </div>
    </div>
  );
}
