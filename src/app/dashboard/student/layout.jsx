import DashboardShell from "@/components/shared/DashboardShell";

export default function StudentDashboardLayout({ children }) {
  return <DashboardShell role="student">{children}</DashboardShell>;
}
