"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  Pencil,
  RefreshCw,
} from "lucide-react";

import {
  getAllCourses,
  updateCourse,
} from "@/components/datas/courses";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const levelStyles = {
  beginner: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/25",
  intermediate: "bg-amber-500/15 text-amber-700 ring-amber-500/25",
  advanced: "bg-rose-500/15 text-rose-700 ring-rose-500/25",
};

const neutralBadge = "bg-muted text-foreground ring-border";
const levels = ["beginner", "intermediate", "advanced"];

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
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
      <span className="sr-only">Loading your courses...</span>
    </div>
  );
}

function EditCourseDialog({ course, onOpenChange, onSaved }) {
  const [form, setForm] = useState(() => ({
    title: course?.title || "",
    description: course?.description || "",
    category: course?.category || "",
    level: course?.level || "beginner",
    price: course?.price ?? "",
    duration: course?.duration || "",
    thumbnail: course?.thumbnail || "",
  }));
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) =>
    setForm((prev) => (prev ? { ...prev, [field]: value } : prev));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!course || !form) return;

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      !form.duration.trim() ||
      !form.thumbnail.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const result = await updateCourse(String(course._id), {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        level: form.level,
        price: Number(form.price),
        duration: form.duration.trim(),
        thumbnail: form.thumbnail.trim(),
      });

      if (result?.success === false) {
        throw new Error(result.message || "Failed to update course.");
      }

      toast.add({ type: "success", description: "Course updated." });
      onSaved(result?.data || { ...course, ...form });
      onOpenChange(false);
    } catch (err) {
      const message = err?.message || "Failed to update course.";
      setError(message);
      toast.add({ type: "error", description: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit course</DialogTitle>
          <DialogDescription>
            Update the details of &quot;{course?.title}&quot;.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={3}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-category">Category</Label>
                <Input
                  id="edit-category"
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-level">Level</Label>
                <NativeSelect
                  id="edit-level"
                  value={form.level}
                  onChange={(e) => updateField("level", e.target.value)}
                >
                  {levels.map((level) => (
                    <NativeSelectOption key={level} value={level}>
                      {formatStatus(level)}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-price">Price (USD)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-duration">Duration</Label>
                <Input
                  id="edit-duration"
                  value={form.duration}
                  onChange={(e) => updateField("duration", e.target.value)}
                  placeholder="e.g. 4h 30m"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-thumbnail">Thumbnail URL</Label>
              <Input
                id="edit-thumbnail"
                type="url"
                value={form.thumbnail}
                onChange={(e) => updateField("thumbnail", e.target.value)}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
      </DialogContent>
    </Dialog>
  );
}

export default function MyCoursesPage() {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [editingCourse, setEditingCourse] = useState(null);

  const instructorId = session?.user?.id;

  useEffect(() => {
    if (isSessionPending) return;

    let ignore = false;

    const loadCourses = async () => {
      setIsLoading(true);
      setError("");

      if (!instructorId) {
        setCourses([]);
        setIsLoading(false);
        return;
      }

      try {
        const result = await getAllCourses({ limit: 50 });

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch courses");
        }

        const all = Array.isArray(result?.data) ? result.data : [];
        setCourses(
          all.filter(
            (course) => String(course?.instructorId) === String(instructorId)
          )
        );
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
  }, [instructorId, isSessionPending, reloadKey]);

  const sortedCourses = useMemo(
    () =>
      [...courses].sort(
        (a, b) =>
          new Date(b?.updatedAt || b?.createdAt || 0).getTime() -
          new Date(a?.updatedAt || a?.createdAt || 0).getTime()
      ),
    [courses]
  );

  const handleSaved = useCallback((updatedCourse) => {
    setCourses((prev) =>
      prev.map((course) =>
        String(course?._id) === String(updatedCourse?._id)
          ? { ...course, ...updatedCourse }
          : course
      )
    );
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <BookOpen className="size-6 text-[#6D4AFF]" />
            My Courses
          </h1>
          <p className="text-sm text-muted-foreground">
            Courses you created as an instructor.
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

      {isSessionPending || isLoading ? (
        <CoursesSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load your courses</AlertTitle>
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
            <EmptyTitle>No courses yet</EmptyTitle>
            <EmptyDescription>
              You haven&apos;t created any courses. Add your first course to
              get started.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Updated</TableHead>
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
                    <TableCell>{course?.duration || "—"}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {formatDate(course?.updatedAt || course?.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingCourse(course)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {editingCourse && (
        <EditCourseDialog
          course={editingCourse}
          onOpenChange={(open) => {
            if (!open) setEditingCourse(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </main>
  );
}
