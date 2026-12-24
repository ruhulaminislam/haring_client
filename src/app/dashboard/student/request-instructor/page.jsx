"use client";

import { useCallback, useEffect, useState } from "react";

import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  Clock,
  GraduationCap,
  RefreshCw,
  Send,
  UserRound,
  XCircle,
} from "lucide-react";

import {
  getInstructorRequests,
  instructorRequests,
  cancelInstructorRequest,
} from "@/components/datas/requstinstructor";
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
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const statusConfig = {
  pending: {
    label: "Request pending",
    description:
      "Your instructor request is awaiting admin review. We'll update this page once a decision is made.",
    icon: Clock,
    chip: "bg-amber-500/10 text-amber-700 ring-amber-500/25",
  },
  approved: {
    label: "Request approved",
    description:
      "Congratulations! Your instructor request was approved and your account is now an instructor account.",
    icon: BadgeCheck,
    chip: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
  },
  rejected: {
    label: "Request rejected",
    description:
      "Your instructor request was rejected. You can submit a new request below.",
    icon: XCircle,
    chip: "bg-rose-500/10 text-rose-700 ring-rose-500/25",
  },
};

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

function RequestStatusCard({
  request,
  onRequestAgain,
  onCancel,
  isSubmitting,
  isCancelling,
}) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const status = String(
    request?.instructorRequest?.status ||
      request?.instructorRequestStatus ||
      ""
  ).toLowerCase();
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  const requestedAt = formatDate(request?.instructorRequest?.requestedAt);
  const reviewedAt = formatDate(request?.instructorRequest?.reviewedAt);
  const rejectionReason = request?.instructorRequest?.rejectionReason;

  return (
    <section
      aria-label="Instructor request status"
      className="overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-border"
    >
      <div className="flex flex-col gap-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-2xl ring-1",
                config.chip
              )}
            >
              <Icon className="size-6" />
            </span>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                {config.label}
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {config.description}
              </p>
            </div>
          </div>

          <Badge
            variant="outline"
            className={cn("border-0 ring-1", config.chip)}
          >
            {status ? status.charAt(0).toUpperCase() + status.slice(1) : "—"}
          </Badge>
        </div>

        <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-muted/60 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" />
              Requested on
            </dt>
            <dd className="mt-0.5 font-medium">
              {requestedAt || "Not available"}
            </dd>
          </div>
          <div className="rounded-xl bg-muted/60 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <UserRound className="size-3.5" />
              Reviewed on
            </dt>
            <dd className="mt-0.5 font-medium">
              {reviewedAt || "Pending review"}
            </dd>
          </div>
          <div className="rounded-xl bg-muted/60 px-3 py-2.5">
            <dt className="text-xs text-muted-foreground">Account role</dt>
            <dd className="mt-0.5 font-medium capitalize">
              {request?.role || "student"}
            </dd>
          </div>
        </dl>

        {status === "rejected" && rejectionReason && (
          <Alert className="border-rose-500/30 bg-rose-500/5">
            <AlertCircle className="text-rose-600" />
            <AlertTitle>Rejection reason</AlertTitle>
            <AlertDescription>{rejectionReason}</AlertDescription>
          </Alert>
        )}

        {status === "pending" && (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsConfirmOpen(true)}
              disabled={isCancelling}
              className="h-11 rounded-xl px-5 text-sm font-semibold text-rose-600 ring-rose-500/30 hover:bg-rose-500/10 hover:text-rose-700"
            >
              <XCircle className="size-4" />
              {isCancelling ? "Cancelling..." : "Cancel request"}
            </Button>
          </div>
        )}

        {status === "rejected" && (
          <div>
            <Button
              type="button"
              onClick={onRequestAgain}
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-[#6D4AFF] px-5 text-sm font-semibold text-white hover:bg-[#5A3BD9]"
            >
              <Send className="size-4" />
              {isSubmitting ? "Submitting..." : "Request again"}
            </Button>
          </div>
        )}
      </div>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel instructor request?</AlertDialogTitle>
            <AlertDialogDescription>
              Your pending instructor request will be withdrawn. You can
              submit a new request at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>
              Keep request
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isCancelling}
              onClick={async (event) => {
                event.preventDefault();
                await onCancel();
                setIsConfirmOpen(false);
              }}
            >
              {isCancelling ? "Cancelling..." : "Cancel request"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function RequestInstructorSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-64 w-full rounded-[1.75rem]" />
      <span className="sr-only">Loading your instructor request...</span>
    </div>
  );
}

export default function RequestInstructorPage() {
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadRequest = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getInstructorRequests();

        if (ignore) return;

        if (result?.success === false) {
          if (/not found/i.test(result?.message || "")) {
            setRequest(null);
          } else {
            throw new Error(
              result.message || "Failed to fetch instructor request"
            );
          }
        } else {
          setRequest(result?.data || null);
        }
      } catch (err) {
        if (ignore) return;
        setRequest(null);
        setError(err?.message || "Failed to fetch instructor request");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadRequest();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const handleSubmit = useCallback(async () => {
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const result = await instructorRequests();

      if (result?.success === false) {
        throw new Error(
          result.message || "Failed to submit instructor request"
        );
      }

      setReloadKey((key) => key + 1);
    } catch (err) {
      setSubmitError(
        err?.message || "Failed to submit instructor request"
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleCancel = useCallback(async () => {
    setIsCancelling(true);

    try {
      const result = await cancelInstructorRequest();

      if (result?.success === false) {
        throw new Error(
          result.message || "Failed to cancel instructor request"
        );
      }

      setRequest(null);
      toast.add({
        type: "success",
        description: "Instructor request cancelled.",
      });
    } catch (err) {
      toast.add({
        type: "error",
        description:
          err?.message || "Failed to cancel instructor request",
      });
    } finally {
      setIsCancelling(false);
    }
  }, []);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6">
      <div className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <GraduationCap className="size-6 text-[#6D4AFF]" />
          Request Instructor
        </h1>
        <p className="text-sm text-muted-foreground">
          Apply to become an instructor and manage your own courses.
        </p>
      </div>

      {isLoading ? (
        <RequestInstructorSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load your request</AlertTitle>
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
      ) : request ? (
        <RequestStatusCard
          request={request}
          onRequestAgain={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          isCancelling={isCancelling}
        />
      ) : (
        <Empty className="rounded-[1.75rem] border border-dashed border-border bg-card/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCap />
            </EmptyMedia>
            <EmptyTitle>No instructor request yet</EmptyTitle>
            <EmptyDescription>
              You haven&apos;t requested to become an instructor. Submit a
              request and an admin will review it.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {submitError && (
              <Alert variant="destructive" className="w-full text-left">
                <AlertCircle />
                <AlertTitle>Request failed</AlertTitle>
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="h-11 rounded-xl bg-[#6D4AFF] px-5 text-sm font-semibold text-white hover:bg-[#5A3BD9]"
            >
              <Send className="size-4" />
              {isSubmitting ? "Submitting..." : "Request to become an instructor"}
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </main>
  );
}
