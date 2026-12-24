"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  Check,
  ClipboardCheck,
  Mail,
  RefreshCw,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import {
  getInstructorRequests,
  updateInstructorRequestStatus,
} from "@/components/datas/requstinstructor";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const statusConfig = {
  pending: {
    label: "Pending",
    chip: "bg-amber-500/10 text-amber-700 ring-amber-500/25",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    chip: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    chip: "bg-rose-500/10 text-rose-700 ring-rose-500/25",
    dot: "bg-rose-500",
  },
};

function getStatus(request) {
  return String(
    request?.instructorRequest?.status || request?.instructorRequestStatus || ""
  ).toLowerCase();
}

function formatDate(value) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getInitials(name, email) {
  const source = String(name || email || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function RequestCard({ request, actingId, onAction }) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [reason, setReason] = useState("");

  const status = getStatus(request);
  const config = statusConfig[status] || statusConfig.pending;
  const isPending = status === "pending";
  const isActing = actingId === String(request?._id);
  const requestedAt = formatDate(request?.instructorRequest?.requestedAt);

  const handleApprove = () => onAction(request, "approved");

  const handleRejectConfirm = () => {
    const trimmed = reason.trim();
    onAction(request, "rejected", trimmed || undefined);
    setIsRejecting(false);
    setReason("");
  };

  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-3xl bg-card p-5 ring-1 transition-shadow hover:shadow-md",
        isPending ? "ring-amber-500/40" : "ring-border"
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#6D4AFF]/10 text-sm font-semibold text-[#6D4AFF] ring-1 ring-[#6D4AFF]/20">
          {getInitials(request?.name, request?.email)}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight">
            {request?.name || "Unknown student"}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <Mail className="size-3.5 shrink-0" />
            {request?.email || "No email"}
          </p>
        </div>

        <Badge
          variant="outline"
          className={cn("shrink-0 border-0 ring-1", config.chip)}
        >
          <span className={cn("size-1.5 rounded-full", config.dot)} />
          {config.label}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <UserRound className="size-3.5" />
          <span className="capitalize">{request?.role || "student"}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" />
          Requested {requestedAt || "recently"}
        </span>
      </div>

      {request?.instructorRequest?.rejectionReason && (
        <p className="rounded-xl bg-rose-500/5 px-3 py-2 text-xs text-rose-700 ring-1 ring-rose-500/20">
          Rejection reason: {request.instructorRequest.rejectionReason}
        </p>
      )}

      {isPending && (
        <div className="mt-auto space-y-3 border-t border-border/70 pt-4">
          {isRejecting ? (
            <div className="space-y-2">
              <Textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Reason for rejection (optional)"
                rows={2}
                className="text-sm"
              />
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={handleRejectConfirm}
                  disabled={isActing}
                  className="h-8 rounded-lg px-3 text-xs font-semibold"
                >
                  {isActing ? "Rejecting..." : "Confirm reject"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsRejecting(false);
                    setReason("");
                  }}
                  disabled={isActing}
                  className="h-8 rounded-lg px-3 text-xs"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleApprove}
                disabled={isActing}
                className="h-8 flex-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Check className="size-3.5" />
                {isActing ? "Approving..." : "Approve"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsRejecting(true)}
                disabled={isActing}
                className="h-8 flex-1 rounded-lg px-3 text-xs font-semibold text-rose-600 ring-rose-500/30 hover:bg-rose-500/10 hover:text-rose-700"
              >
                <X className="size-3.5" />
                Reject
              </Button>
            </div>
          )}
        </div>
      )}

      {!isPending && status === "approved" && (
        <p className="mt-auto flex items-center gap-1.5 text-xs text-emerald-700">
          <BadgeCheck className="size-3.5" />
          Now an instructor
        </p>
      )}

      {!isPending && status === "rejected" && (
        <p className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <XCircle className="size-3.5" />
          Remains a student
        </p>
      )}
    </article>
  );
}

function RequestsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-4 rounded-3xl bg-card p-5 ring-1 ring-border"
        >
          <div className="flex items-start gap-3">
            <Skeleton className="size-11 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-3 w-1/2" />
          <div className="flex gap-2 border-t border-border/70 pt-4">
            <Skeleton className="h-8 flex-1 rounded-lg" />
            <Skeleton className="h-8 flex-1 rounded-lg" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading instructor requests...</span>
    </div>
  );
}

export default function InstructorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadRequests = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getInstructorRequests();

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch requests");
        }

        setRequests(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        if (ignore) return;
        setRequests([]);
        setError(err?.message || "Failed to fetch instructor requests");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadRequests();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const sortedRequests = useMemo(
    () =>
      [...requests].sort((a, b) => {
        const aPending = getStatus(a) === "pending" ? 0 : 1;
        const bPending = getStatus(b) === "pending" ? 0 : 1;
        if (aPending !== bPending) return aPending - bPending;
        const aTime = new Date(
          a?.instructorRequest?.requestedAt || a?.updatedAt || 0
        ).getTime();
        const bTime = new Date(
          b?.instructorRequest?.requestedAt || b?.updatedAt || 0
        ).getTime();
        return bTime - aTime;
      }),
    [requests]
  );

  const pendingCount = useMemo(
    () => requests.filter((item) => getStatus(item) === "pending").length,
    [requests]
  );

  const handleAction = useCallback(
    async (request, action, reason) => {
      const id = String(request?._id || "");
      if (!id || actingId) return;

      setActingId(id);

      try {
        const result = await updateInstructorRequestStatus(
          id,
          action,
          reason
        );

        if (result?.success === false) {
          throw new Error(result.message || "Failed to update request");
        }

        const updated = result?.data;
        if (updated?._id) {
          setRequests((prev) =>
            prev.map((item) =>
              String(item?._id) === id ? { ...item, ...updated } : item
            )
          );
        } else {
          setReloadKey((key) => key + 1);
        }

        toast.add({
          type: "success",
          description:
            action === "approved"
              ? "Instructor request approved."
              : "Instructor request rejected.",
        });
      } catch (err) {
        toast.add({
          type: "error",
          description: err?.message || "Failed to update request",
        });
      } finally {
        setActingId(null);
      }
    },
    [actingId]
  );

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <ClipboardCheck className="size-6 text-[#6D4AFF]" />
            Instructor Requests
          </h1>
          <p className="text-sm text-muted-foreground">
            Review student applications to become instructors.
          </p>
        </div>

        {!isLoading && !error && requests.length > 0 && (
          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <Badge className="border-0 bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/25">
                {pendingCount} pending
              </Badge>
            )}
            <Badge
              variant="outline"
              className="border-0 bg-muted text-foreground ring-1 ring-border"
            >
              {requests.length} total
            </Badge>
          </div>
        )}
      </div>

      {isLoading ? (
        <RequestsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load requests</AlertTitle>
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
      ) : sortedRequests.length === 0 ? (
        <Empty className="rounded-[1.75rem] border border-dashed border-border bg-card/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ClipboardCheck />
            </EmptyMedia>
            <EmptyTitle>No instructor requests</EmptyTitle>
            <EmptyDescription>
              There are no instructor requests to review right now.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-3.5" />
              Refresh
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sortedRequests.map((request) => (
            <RequestCard
              key={String(request?._id)}
              request={request}
              actingId={actingId}
              onAction={handleAction}
            />
          ))}
        </div>
      )}
    </main>
  );
}
