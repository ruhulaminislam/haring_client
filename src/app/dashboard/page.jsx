"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = session.user.role || "student";
    router.replace(`/dashboard/${role}`);
  }, [isPending, router, session]);

  return (
    <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
      Loading dashboard...
    </div>
  );
}
