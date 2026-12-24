"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  CalendarDays,
  RefreshCw,
  ShieldCheck,
  ShieldOff,
  UserRound,
} from "lucide-react";

import { getUsers, updateUserStatus } from "@/components/datas/users";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const roleStyles = {
  admin: "bg-violet-500/10 text-violet-700 ring-violet-500/25",
  instructor: "bg-sky-500/10 text-sky-700 ring-sky-500/25",
  student: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
};

const neutralBadge = "bg-muted text-foreground ring-border";

function isBlockedUser(user) {
  return Boolean(user?.isBlocked || user?.banned);
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatStatus(value) {
  return String(value || "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getInitials(name, email) {
  const source = String(name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function UsersSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
      <span className="sr-only">Loading users...</span>
    </div>
  );
}

export default function UserManagementTable({ roleFilter = "all" }) {
  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id;

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [statusTarget, setStatusTarget] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadUsers = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getUsers();

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch users");
        }

        setUsers(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        if (ignore) return;
        setUsers([]);
        setError(err?.message || "Failed to fetch users");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadUsers();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const filteredUsers = useMemo(() => {
    const list =
      roleFilter === "all"
        ? users
        : users.filter(
            (user) => String(user?.role || "").toLowerCase() === roleFilter
          );

    return [...list].sort(
      (a, b) =>
        new Date(b?.createdAt || 0).getTime() -
        new Date(a?.createdAt || 0).getTime()
    );
  }, [users, roleFilter]);

  const handleStatusChange = useCallback(async () => {
    if (!statusTarget) return;

    const nextBlocked = !isBlockedUser(statusTarget);

    try {
      setIsUpdating(true);

      const result = await updateUserStatus(
        String(statusTarget._id),
        nextBlocked
      );

      if (result?.success === false) {
        throw new Error(result.message || "Failed to update user status");
      }

      const updated = result?.data;
      if (updated?._id) {
        setUsers((prev) =>
          prev.map((user) =>
            String(user?._id) === String(updated._id)
              ? { ...user, ...updated }
              : user
          )
        );
      }

      toast.add({
        type: "success",
        description: nextBlocked ? "User blocked." : "User unblocked.",
      });
    } catch (err) {
      toast.add({
        type: "error",
        description: err?.message || "Failed to update user status",
      });
    } finally {
      setIsUpdating(false);
      setStatusTarget(null);
    }
  }, [statusTarget]);

  if (isLoading) {
    return <UsersSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Could not load users</AlertTitle>
        <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
          <span>{error}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            <RefreshCw className="size-3.5" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (filteredUsers.length === 0) {
    return (
      <Empty className="rounded-[1.75rem] border border-dashed border-border bg-card/50">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserRound />
          </EmptyMedia>
          <EmptyTitle>No users found</EmptyTitle>
          <EmptyDescription>
            {roleFilter === "all"
              ? "There are no users in the system yet."
              : `There are no ${roleFilter} accounts yet.`}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => {
              const blocked = isBlockedUser(user);
              const role = String(user?.role || "student").toLowerCase();
              const isSelf =
                currentUserId && String(user?._id) === String(currentUserId);

              return (
                <TableRow key={String(user?._id)}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#6D4AFF]/10 text-sm font-semibold text-[#6D4AFF] ring-1 ring-[#6D4AFF]/20">
                        {getInitials(user?.name, user?.email)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {user?.name || "Unknown user"}
                          {isSelf && (
                            <span className="ml-2 text-xs text-muted-foreground">
                              (you)
                            </span>
                          )}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user?.email || "No email"}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "border-0 ring-1",
                        roleStyles[role] || neutralBadge
                      )}
                    >
                      {formatStatus(user?.role) || "Student"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "border-0 ring-1",
                        blocked
                          ? "bg-rose-500/10 text-rose-700 ring-rose-500/25"
                          : "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25"
                      )}
                    >
                      {blocked ? "Blocked" : "Active"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      {formatDate(user?.createdAt)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant={blocked ? "outline" : "destructive"}
                      size="sm"
                      disabled={isSelf}
                      title={
                        isSelf ? "You cannot block your own account" : undefined
                      }
                      onClick={() => setStatusTarget(user)}
                    >
                      {blocked ? (
                        <>
                          <ShieldCheck className="size-3.5" />
                          Unblock
                        </>
                      ) : (
                        <>
                          <ShieldOff className="size-3.5" />
                          Block
                        </>
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open && !isUpdating) setStatusTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isBlockedUser(statusTarget) ? "Unblock user?" : "Block user?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isBlockedUser(statusTarget)
                ? `${statusTarget?.name || statusTarget?.email || "This user"} will regain access to their account.`
                : `${statusTarget?.name || statusTarget?.email || "This user"} will be signed out and blocked from accessing the platform.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant={
                isBlockedUser(statusTarget) ? "default" : "destructive"
              }
              onClick={handleStatusChange}
              disabled={isUpdating}
            >
              {isUpdating
                ? "Updating..."
                : isBlockedUser(statusTarget)
                  ? "Unblock"
                  : "Block"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
