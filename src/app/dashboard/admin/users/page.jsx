import { Users } from "lucide-react";

import UserManagementTable from "@/components/shared/UserManagementTable";

export default function AllUsersPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Users className="size-6 text-[#6D4AFF]" />
          All Users
        </h1>
        <p className="text-sm text-muted-foreground">
          View and manage every account on the platform.
        </p>
      </div>

      <UserManagementTable roleFilter="all" />
    </main>
  );
}
