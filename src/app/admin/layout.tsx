import type { FC } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getActiveServerSession, isAdminUser } from "@/lib/auth-server";
import { USER_ROUTES } from "@/shared/constants/user.routes";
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

export const instant = false;

type Props = Readonly<LayoutProps<"/">>;

const AdminLayout: FC<Props> = async ({ children }) => {
  const session = await getActiveServerSession();

  if (!session) {
    redirect("/auth/login");
  }

  const isAdmin = isAdminUser(session.user.roles);
  const pathname = (await headers()).get("x-pathname") ?? "";
  const isProfileRoute =
    pathname === USER_ROUTES.PROFILE ||
    pathname.startsWith(`${USER_ROUTES.PROFILE}/`);

  if (!isAdmin && !isProfileRoute) {
    redirect(USER_ROUTES.PROFILE);
  }

  const sidebarUser = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image ?? null,
  };

  return (
    <AdminProviders>
      {isAdmin && <OrdersNotifications />}
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as CSSProperties
        }
      >
        <AppSidebar
          variant="inset"
          isAdmin={isAdmin}
          user={sidebarUser}
        />
        <SidebarInset>
          <SiteHeader isAdmin={isAdmin} />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </AdminProviders>
  );
};

export default AdminLayout;
