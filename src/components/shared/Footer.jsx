import Link from "next/link";

import { GraduationCap } from "lucide-react";

const footerLinks = [
  { name: "Home", href: "/" },
  { name: "All Courses", href: "/courses" },
];

export default async function Footer() {
  "use cache";

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-base-100 text-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#6D4AFF] text-white">
              <GraduationCap className="size-4" />
            </span>
            CourseHub
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Learn new skills from expert instructors. Browse courses, enroll
            instantly, and learn at your own pace.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-col gap-2 text-sm">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <p className="text-xs text-muted-foreground">
            © {year} CourseHub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
