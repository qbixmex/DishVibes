import type { MenuItem } from "@/app/admin/(interfaces)/menu-item";
import { ADMIN_ROUTES } from "@/shared/constants/admin.routes";
import {
  LayoutDashboardIcon,
  UsersIcon,
  FolderIcon,
  CookingPotIcon,
  MailIcon,
  MessageSquareDotIcon,
  CircleQuestionMarkIcon,
  ConciergeBellIcon,
} from "lucide-react";

export const mainNav: MenuItem[] = [
  {
    title: "Dashboard",
    url: ADMIN_ROUTES.DASHBOARD,
    icon: <LayoutDashboardIcon />,
  },
  {
    title: "Categories",
    url: ADMIN_ROUTES.CATEGORIES,
    icon: <FolderIcon />,
  },
  {
    title: "Dishes",
    url: ADMIN_ROUTES.DISHES,
    icon: <CookingPotIcon />,
  },
  {
    title: "Orders",
    url: ADMIN_ROUTES.ORDERS,
    icon: <ConciergeBellIcon />,
  },
  {
    title: "Mails",
    url: ADMIN_ROUTES.MAILS,
    icon: <MailIcon />,
  },
  {
    title: "Feedback",
    url: ADMIN_ROUTES.FEEDBACK,
    icon: <MessageSquareDotIcon />,
  },
  {
    title: "Questions",
    url: ADMIN_ROUTES.QUESTIONS,
    icon: <CircleQuestionMarkIcon />,
  },
  {
    title: "Users",
    url: ADMIN_ROUTES.USERS,
    icon: <UsersIcon />,
  },
];