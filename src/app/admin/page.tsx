import { ADMIN_ROUTES } from "@/shared/constants/admin.routes";
import { redirect } from "next/navigation";

export default function DashboardPage() {
  redirect(ADMIN_ROUTES.DASHBOARD);
}
