import type { MenuItem } from "@/app/admin/(interfaces)/menu-item";
import { CircleHelpIcon, SearchIcon, Settings2Icon } from "lucide-react";

export const secondaryNav: MenuItem[] = [
  {
    title: "Settings",
    url: "#",
    icon: <Settings2Icon />,
  },
  {
    title: "Get Help",
    url: "#",
    icon: <CircleHelpIcon />,
  },
  {
    title: "Search",
    url: "#",
    icon: <SearchIcon />,
  },
];
