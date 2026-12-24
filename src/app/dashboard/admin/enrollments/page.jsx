"use client";

import { useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  BookMarked,
  CalendarDays,
  CreditCard,
  RefreshCw,
} from "lucide-react";

import { getAllEnrollments } from "@/components/datas/enrolls";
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
import { cn } from "@/lib/utils";

const statusStyles = {
  paid: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
  completed: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
  active: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
  succeeded: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
  pending: "bg-amber-500/10 text-amber-700 ring-amber-500/25",
  processing: "bg-amber-500/10 text-amber-700 ring-amber-500/25",
  failed: "bg-rose-500/10 text-rose-700 ring-rose-500/25",
  canceled: "bg-rose-500/10 text-rose-700 ring-rose-500/25",
  cancelled: "bg-rose-500/10 text-rose-700 ring-rose-500/25",
};

const neutralBadge = "bg-muted text-foreground ring-border";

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

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price)) return "—";
  if (price === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);
}

function formatStatus(value) {
  return String(value || "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function shortId(value) {
  const str = String(value || "");
  return str.length > 12 ? `${str.slice(0, 8)}…` : str || "—";
}

function EnrollmentsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
      <span className="sr-only">Loading enrollments...</span>
    </div>
  );
}

export default function AllEnrollmentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadEnrollments = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getAllEnrollments();

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch enrollments");
        }

        setEnrollments(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        if (ignore) return;
        setEnrollments([]);
        setError(err?.message || "Failed to fetch enrollments");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadEnrollments();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const sorted = useMemo(
    () =>
      [...enrollments].sort(
        (a, b) =>
          new Date(b?.createdAt || 0).getTime() -
          new Date(a?.createdAt || 0).getTime()
      ),
    [enrollments]
  );

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <BookMarked className="size-6 text-[#6D4AFF]" />
            All Enrollments
          </h1>
          <p className="text-sm text-muted-foreground">
            Every course enrollment across the platform.
          </p>
        </div>

        {!isLoading && !error && sorted.length > 0 && (
          <Badge
            variant="outline"
            className="border-0 bg-muted text-foreground ring-1 ring-border"
          >
            {sorted.length} enrollment{sorted.length === 1 ? "" : "s"}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <EnrollmentsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load enrollments</AlertTitle>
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
      ) : sorted.length === 0 ? (
        <Empty className="rounded-[1.75rem] border border-dashed border-border bg-card/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookMarked />
            </EmptyMedia>
            <EmptyTitle>No enrollments</EmptyTitle>
            <EmptyDescription>
              There are no course enrollments yet.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Enrolled</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((item) => {
                const status = String(item?.status || "").toLowerCase();
                return (
                  <TableRow key={String(item?._id)}>
                    <TableCell>
                      <span
                        className="font-mono text-xs"
                        title={String(item?.studentId || "")}
                      >
                        {shortId(item?.studentId)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className="font-mono text-xs"
                        title={
                          item?.courseId?._id
                            ? String(item.courseId._id)
                            : String(item?.courseId || "")
                        }
                      >
                        {shortId(
                          item?.courseId?._id || item?.courseId
                        )}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className="font-mono text-xs"
                        title={String(item?.instructorId || "")}
                      >
                        {shortId(item?.instructorId)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="size-3.5 text-muted-foreground" />
                        {formatPrice(item?.amount)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-0 ring-1",
                          statusStyles[status] || neutralBadge
                        )}
                      >
                        {formatStatus(item?.status) || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {formatDate(item?.createdAt)}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </main>
  );
}
