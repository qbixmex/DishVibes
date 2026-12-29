"use client";

import type { FC, ComponentProps } from "react";
import Link from "next/link";
import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { CircleUserRoundIcon, Utensils } from "lucide-react";
import { user as defaultUser } from "./data";
import { NavUser } from "./nav-user";
import { ADMIN_ROUTES } from "@/shared/constants/admin.routes";
import { USER_ROUTES } from "@/shared/constants/user.routes";

type Props = Readonly<
  ComponentProps<typeof Sidebar> & {
    isAdmin?: boolean;
    user?: {
      name: string;
      email: string;
      image?: string | null;
    } | null;
  }
>;

export const AppSidebar: FC<Props> = ({
  isAdmin = true,
  user,
  ...props
}) => {
  const sidebarUser = user
    ? { name: user.name, email: user.email, avatar: user.image ?? null }
    : defaultUser;

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={
                <Link href={isAdmin ? ADMIN_ROUTES.DASHBOARD : USER_ROUTES.PROFILE} />
              }
            >
              <Utensils className="size-5!" />
              <span className="text-base font-semibold">Dish Vibes</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Perfil"
                  render={<Link href={USER_ROUTES.PROFILE} />}
                >
                  <CircleUserRoundIcon />
                  <span>Perfil</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {isAdmin && (
          <>
            <NavMain />
            <NavSecondary className="mt-auto" />
          </>
        )}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarUser} isAdmin={isAdmin} />
      </SidebarFooter>
    </Sidebar>
  );
};
