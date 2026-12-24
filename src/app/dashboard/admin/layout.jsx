import DashboardShell from "@/components/shared/DashboardShell";

export default function AdminDashboardLayout({ children }) {
  return <DashboardShell role="admin">{children}</DashboardShell>;
}
