import { CameraIcon, FileTextIcon } from "lucide-react";

export const user = {
  name: "John Doe",
  email: "johnny@domain.com",
  avatar: "/avatars/shadcn.jpg",
};

export const navClouds = [
  {
    title: "Capture",
    icon: <CameraIcon />,
    isActive: true,
    url: "#",
    items: [
      {
        title: "Active Proposals",
        url: "#",
      },
      {
        title: "Archived",
        url: "#",
      },
    ],
  },
  {
    title: "Proposal",
    icon: <FileTextIcon />,
    url: "#",
    items: [
      {
        title: "Active Proposals",
        url: "#",
      },
      {
        title: "Archived",
        url: "#",
      },
    ],
  },
  {
    title: "Prompts",
    icon: <FileTextIcon />,
    url: "#",
    items: [
      {
        title: "Active Proposals",
        url: "#",
      },
      {
        title: "Archived",
        url: "#",
      },
    ],
  },
];
