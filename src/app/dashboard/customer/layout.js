import DashboardShell from "@/components/dashboard/DashboardShell";

export const metadata = { title: "Customer dashboard" };

export default function CustomerLayout({ children }) {
  return <DashboardShell role="customer">{children}</DashboardShell>;
}