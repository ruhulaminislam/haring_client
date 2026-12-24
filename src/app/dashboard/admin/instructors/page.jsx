import { UserRound } from "lucide-react";

import UserManagementTable from "@/components/shared/UserManagementTable";

export default function AllInstructorsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <UserRound className="size-6 text-[#6D4AFF]" />
          All Instructors
        </h1>
        <p className="text-sm text-muted-foreground">
          View and manage instructor accounts on the platform.
        </p>
      </div>

      <UserManagementTable roleFilter="instructor" />
    </main>
  );
}
