"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { deleteCourse, getAllCourses } from "@/components/datas/courses";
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
import { cn } from "@/lib/utils";

const levelStyles = {
  beginner: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/25",
  intermediate: "bg-amber-500/15 text-amber-700 ring-amber-500/25",
  advanced: "bg-rose-500/15 text-rose-700 ring-rose-500/25",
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

function CoursesSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
      <span className="sr-only">Loading courses...</span>
    </div>
  );
}

export default function AllCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadCourses = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getAllCourses({ limit: 50 });

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch courses");
        }

        setCourses(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        if (ignore) return;
        setCourses([]);
        setError(err?.message || "Failed to fetch courses");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadCourses();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const sortedCourses = useMemo(
    () =>
      [...courses].sort(
        (a, b) =>
          new Date(b?.createdAt || 0).getTime() -
          new Date(a?.createdAt || 0).getTime()
      ),
    [courses]
  );

  const handleDelete = useCallback(async () => {
    if (!deletingCourse) return;

    try {
      setIsDeleting(true);

      const result = await deleteCourse(String(deletingCourse._id));

      if (result?.success === false) {
        throw new Error(result.message || "Failed to delete course.");
      }

      setCourses((prev) =>
        prev.filter(
          (course) => String(course?._id) !== String(deletingCourse._id)
        )
      );
      toast.add({ type: "success", description: "Course deleted." });
    } catch (err) {
      const message = err?.message || "Failed to delete course.";
      toast.add({ type: "error", description: message });
    } finally {
      setIsDeleting(false);
      setDeletingCourse(null);
    }
  }, [deletingCourse]);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <BookOpen className="size-6 text-[#6D4AFF]" />
            All Courses
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage every course on the platform.
          </p>
        </div>

        {!isLoading && !error && sortedCourses.length > 0 && (
          <Badge
            variant="outline"
            className="border-0 bg-muted text-foreground ring-1 ring-border"
          >
            {sortedCourses.length} course{sortedCourses.length === 1 ? "" : "s"}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <CoursesSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load courses</AlertTitle>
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
      ) : sortedCourses.length === 0 ? (
        <Empty className="rounded-[1.75rem] border border-dashed border-border bg-card/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookOpen />
            </EmptyMedia>
            <EmptyTitle>No courses</EmptyTitle>
            <EmptyDescription>
              There are no courses on the platform yet.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedCourses.map((course) => {
                const level = String(course?.level || "").toLowerCase();
                return (
                  <TableRow key={String(course?._id)}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted text-muted-foreground">
                          {course?.thumbnail ? (
                            <img
                              src={course.thumbnail}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <BookOpen className="size-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {course?.title || "Untitled course"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {course?.category || "Uncategorized"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="truncate text-sm">
                          {course?.instructorName || "Unknown"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {course?.instructorEmail || ""}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-0 ring-1",
                          levelStyles[level] || neutralBadge
                        )}
                      >
                        {formatStatus(course?.level) || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatPrice(course?.price)}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {formatDate(course?.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeletingCourse(course)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog
        open={Boolean(deletingCourse)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingCourse(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete course?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete &quot;{deletingCourse?.title}
              &quot;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
