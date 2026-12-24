"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const [isSessionFresh, setIsSessionFresh] = useState(false);

  // Bypass the cookie cache once so role changes made outside Better Auth
  // (e.g. admin approval) are reflected without requiring a new login.
  useEffect(() => {
    let ignore = false;

    refetch({ query: { disableCookieCache: true } }).finally(() => {
      if (!ignore) setIsSessionFresh(true);
    });

    return () => {
      ignore = true;
    };
  }, [refetch]);

  useEffect(() => {
    if (!isSessionFresh || isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = session.user.role || "student";
    router.replace(`/dashboard/${role}`);
  }, [isSessionFresh, isPending, router, session]);

  return (
    <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
      Loading dashboard...
    </div>
  );
}
