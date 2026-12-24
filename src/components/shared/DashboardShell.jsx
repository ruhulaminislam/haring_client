"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  BookOpen,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  Receipt,
  UserRound,
  Users,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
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
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "All Users", href: "/dashboard/admin/users", icon: Users },
    {
      label: "Instructor Requests",
      href: "/dashboard/admin/instructor-requests",
      icon: ClipboardCheck,
    },
    { label: "All Instructors", href: "/dashboard/admin/instructors", icon: UserRound },
    { label: "All Courses", href: "/dashboard/admin/courses", icon: BookOpen },
    {
      label: "All Enrollments",
      href: "/dashboard/admin/enrollments",
      icon: Receipt,
    },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
  ],
};

export default function DashboardShell({ role, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const links = sidebarLinks[role] || [];

  // Refresh the session once per dashboard mount, bypassing the cookie
  // cache, so role changes made outside Better Auth (e.g. admin approval)
  // take effect without requiring a new login.
  useEffect(() => {
    refetch({ query: { disableCookieCache: true } });
  }, [refetch]);

  useEffect(() => {
    if (isPending || !session?.user) return;

    const userRole = session.user.role || "student";

    if (session.user.isBlocked && pathname !== `/dashboard/${role}`) {
      router.replace("/unauthorized");
      return;
    }

    if (userRole !== role) {
      router.replace("/dashboard");
    }
  }, [isPending, session, role, router, pathname]);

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
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    isActive
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-sidebar-foreground"
                  )}
                >
                  {Icon && <Icon className="size-4 shrink-0" />}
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
