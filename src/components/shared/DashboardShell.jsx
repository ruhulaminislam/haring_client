"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const sidebarLinks = {
  student: [
    { label: "Dashboard", href: "/dashboard/student" },
    { label: "My Enrollments", href: "/dashboard/student/enrollments" },
    {
      label: "Request Instructor",
      href: "/dashboard/student/request-instructor",
    },
  ],
  instructor: [
    { label: "Dashboard", href: "/dashboard/instructor" },
    { label: "Add Course", href: "/dashboard/instructor/add-course" },
    { label: "My Courses", href: "/dashboard/instructor/courses" },
    { label: "My Students", href: "/dashboard/instructor/students" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin" },
    { label: "All Users", href: "/dashboard/admin/users" },
    { label: "All Instructors", href: "/dashboard/admin/instructors" },
    { label: "All Courses", href: "/dashboard/admin/courses" },
    { label: "All Enrollments", href: "/dashboard/admin/enrollments" },
    { label: "Payments", href: "/dashboard/admin/payments" },
  ],
};

export default function DashboardShell({ role, children }) {
  const pathname = usePathname();
  const links = sidebarLinks[role] || [];

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <aside className="w-full shrink-0 border-b border-sidebar-border bg-sidebar text-sidebar-foreground md:w-64 md:border-r md:border-b-0">
        <div className="flex flex-col gap-1 p-4">
          <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {role} dashboard
          </p>

          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    isActive
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-sidebar-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <section className="min-w-0 flex-1 p-6">{children}</section>
    </div>
  );
}
