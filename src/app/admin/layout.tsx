import type { FC } from "react";
import type { Metadata } from "next";
import { AdminProviders } from "./(components)/admin-providers";
import { OrdersNotifications } from "./(components)/orders-notifications";
import type { CSSProperties } from "react";
import { AppSidebar } from "@/app/admin/(components)/admin-panel/app-sidebar";
import { SiteHeader } from "@/app/admin/(components)/admin-panel/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export const metadata: Metadata = {
  title: "Admin | Dish Vibes",
  description: "Restaurant application admin area",
};

type Props = Readonly<LayoutProps<"/">>;

const AdminLayout: FC<Props> = ({ children }) => {
  return (
    <AdminProviders>
      <OrdersNotifications />
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </AdminProviders>
  );
};

export default AdminLayout;
