"use client";

import { useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  CalendarDays,
  CreditCard,
  GraduationCap,
  RefreshCw,
  Users,
} from "lucide-react";

import { getInstructorStudents } from "@/components/datas/enrolls";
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

const paymentStatusStyles = {
  succeeded: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
  paid: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
  completed: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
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

function StudentsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl" />
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
      <span className="sr-only">Loading your students...</span>
    </div>
  );
}

export default function MyStudentsPage() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadStudents = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getInstructorStudents();

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch students");
        }

        setStudents(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        if (ignore) return;
        setStudents([]);
        setError(err?.message || "Failed to fetch students");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadStudents();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const sorted = useMemo(
    () =>
      [...students].sort(
        (a, b) =>
          new Date(b?.createdAt || 0).getTime() -
          new Date(a?.createdAt || 0).getTime()
      ),
    [students]
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Users className="size-6 text-[#6D4AFF]" />
            My Students
          </h1>
          <p className="text-sm text-muted-foreground">
            Students enrolled in your courses.
          </p>
        </div>

        {!isLoading && !error && sorted.length > 0 && (
          <Badge
            variant="outline"
            className="border-0 bg-muted text-foreground ring-1 ring-border"
          >
            {sorted.length} student{sorted.length === 1 ? "" : "s"}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <StudentsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load your students</AlertTitle>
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
              <Users />
            </EmptyMedia>
            <EmptyTitle>No students yet</EmptyTitle>
            <EmptyDescription>
              No one has enrolled in your courses yet.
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
                <TableHead>Enrolled</TableHead>
                <TableHead>Payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((item) => {
                const paymentStatus = String(
                  item?.payment?.status || item?.status || ""
                ).toLowerCase();

                return (
                  <TableRow key={String(item?._id)}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#6D4AFF]/10 text-sm font-semibold text-[#6D4AFF] ring-1 ring-[#6D4AFF]/20">
                          {getInitials(item?.student?.name, item?.student?.email)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {item?.student?.name || "Unknown student"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {item?.student?.email || "No email"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="size-3.5 text-muted-foreground" />
                        <span className="truncate">
                          {item?.courseTitle || "Unknown course"}
                        </span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {formatDate(item?.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-0 ring-1",
                          paymentStatusStyles[paymentStatus] ||
                            neutralBadge
                        )}
                      >
                        <CreditCard className="size-3" />
                        {formatStatus(item?.payment?.status || item?.status) ||
                          "—"}
                      </Badge>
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
