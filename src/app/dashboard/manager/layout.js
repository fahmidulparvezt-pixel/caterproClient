import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata = { title: "Manager dashboard" };

export default function ManagerLayout({ children }) {
  return <DashboardShell role="manager">{children}</DashboardShell>;
}