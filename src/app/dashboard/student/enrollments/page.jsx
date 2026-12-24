"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  BookMarked,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  GraduationCap,
  LibraryBig,
  Play,
  RefreshCw,
  Search,
  UserRound,
} from "lucide-react";

import { getCourseById } from "@/components/datas/courses";
import { getEnrollments } from "@/components/datas/enrolls";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const levelStyles = {
  beginner: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/25",
  intermediate: "bg-amber-500/15 text-amber-700 ring-amber-500/25",
  advanced: "bg-rose-500/15 text-rose-700 ring-rose-500/25",
};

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

const neutralStatusStyle = "bg-muted text-foreground ring-border";

function isValidCourseId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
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

function formatPrice(value) {
  if (value === undefined || value === null || value === "") return null;

  const price = Number(value);
  if (!Number.isFinite(price)) return null;
  if (price === 0) return "Free";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);
}

function formatStatus(value) {
  if (!value) return "";
  return String(value)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getEnrollmentState(enrollment) {
  const rawStatus = String(enrollment?.status || "").toLowerCase();

  if (
    ["paid", "completed", "active", "succeeded"].includes(rawStatus)
  ) {
    return {
      key: "active",
      label: rawStatus === "completed" ? "Completed" : "Active learning",
      isActive: true,
      chip: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25",
    };
  }

  if (["pending", "processing"].includes(rawStatus)) {
    return {
      key: "pending",
      label: "Payment pending",
      isActive: false,
      chip: "bg-amber-500/10 text-amber-700 ring-amber-500/25",
    };
  }

  if (["failed", "canceled", "cancelled"].includes(rawStatus)) {
    return {
      key: "issue",
      label: "Payment not completed",
      isActive: false,
      chip: "bg-rose-500/10 text-rose-700 ring-rose-500/25",
    };
  }

  return {
    key: "other",
    label: enrollment?.status ? formatStatus(enrollment.status) : "Enrolled",
    isActive: false,
    chip: neutralStatusStyle,
  };
}

function getEnrollmentTime(enrollment) {
  const value =
    enrollment?.createdAt ||
    enrollment?.payment?.paidAt ||
    enrollment?.updatedAt;
  const time = value ? new Date(value).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
}

function Thumbnail({ course, className, iconClassName }) {
  return course?.thumbnail ? (
    <img
      src={course.thumbnail}
      alt={course.title || "Course thumbnail"}
      loading="lazy"
      className={cn(
        "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
        className
      )}
    />
  ) : (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-gradient-to-br from-[#6D4AFF]/25 via-muted to-muted text-muted-foreground",
        className
      )}
    >
      <BookOpen className={cn("size-10 opacity-50", iconClassName)} />
    </div>
  );
}

function SpotlightCard({ enrollment, course }) {
  const courseId = String(enrollment?.courseId || "");
  const canOpenCourse = isValidCourseId(courseId) && course;
  const state = getEnrollmentState(enrollment);
  const instructor = course?.instructorName || course?.instructorEmail;
  const enrolledOn = formatDate(
    enrollment?.createdAt ||
      enrollment?.payment?.paidAt ||
      enrollment?.updatedAt
  );

  return (
    <section
      aria-label="Continue learning"
      className="group relative overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-border transition-shadow hover:shadow-xl"
    >
      <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="relative min-h-52 overflow-hidden bg-muted md:min-h-full">
          <Thumbnail course={course} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/25 backdrop-blur-md">
              <Play className="size-3 fill-current" />
              Continue learning
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-4 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1",
                state.chip
              )}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {state.label}
            </span>
            {course?.category && (
              <span className="text-xs font-medium tracking-wide text-[#6D4AFF] uppercase">
                {course.category}
              </span>
            )}
          </div>

          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Pick up where you left off
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
              {canOpenCourse ? (
                <Link
                  href={`/courses/${courseId}`}
                  className="transition-colors hover:text-[#6D4AFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] focus-visible:ring-offset-2"
                >
                  {course.title || "Untitled course"}
                </Link>
              ) : (
                course?.title || "Course unavailable"
              )}
            </h2>
          </div>

          {course?.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {course.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {instructor && (
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-3.5" />
                {instructor}
              </span>
            )}
            {enrolledOn && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" />
                Enrolled {enrolledOn}
              </span>
            )}
            {course?.duration && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" />
                {course.duration}
              </span>
            )}
          </div>

          {canOpenCourse && (
            <div className="pt-1">
              <Link
                href={`/courses/${courseId}`}
                className={buttonVariants({
                  size: "lg",
                  className:
                    "h-11 rounded-xl bg-[#6D4AFF] px-5 text-sm font-semibold text-white hover:bg-[#5A3BD9]",
                })}
              >
                <Play className="size-4 fill-current" />
                Continue learning
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function LibraryCard({ enrollment, course }) {
  const courseId = String(enrollment?.courseId || "");
  const canOpenCourse = isValidCourseId(courseId) && course;
  const state = getEnrollmentState(enrollment);
  const level = course?.level || "";
  const enrolledOn = formatDate(
    enrollment?.createdAt ||
      enrollment?.payment?.paidAt ||
      enrollment?.updatedAt
  );
  const amount = formatPrice(enrollment?.amount);
  const paymentStatus = enrollment?.payment?.status
    ? formatStatus(enrollment.payment.status)
    : null;
  const enrollmentStatus = enrollment?.status
    ? formatStatus(enrollment.status)
    : null;
  const instructor = course?.instructorName || course?.instructorEmail || null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:flex-row">
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-muted sm:h-auto sm:w-52 lg:w-48">
        <Thumbnail course={course} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {level ? (
            <Badge
              variant="outline"
              className={cn(
                "border-0 backdrop-blur-md ring-1",
                levelStyles[level] || neutralStatusStyle
              )}
            >
              <GraduationCap />
              {formatStatus(level)}
            </Badge>
          ) : (
            <span />
          )}

          {course?.thumbnail && (
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-black/35 text-white ring-1 ring-white/25 backdrop-blur-md transition-colors group-hover:bg-[#6D4AFF]">
              <Play className="size-3.5 fill-current" />
            </span>
          )}
        </div>

        {course?.category && (
          <span className="absolute bottom-3 left-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white ring-1 ring-white/20 backdrop-blur-md">
            {course.category}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1",
              state.chip
            )}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {state.label}
          </span>
          {paymentStatus && (
            <span className="text-[11px] text-muted-foreground">
              Payment {paymentStatus}
            </span>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 text-base font-semibold tracking-tight">
          {canOpenCourse ? (
            <Link
              href={`/courses/${courseId}`}
              className="transition-colors hover:text-[#6D4AFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] focus-visible:ring-offset-2"
            >
              {course.title || "Untitled course"}
            </Link>
          ) : (
            course?.title || "Course unavailable"
          )}
        </h3>

        {course?.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {course.description}
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-muted/60 px-2.5 py-2">
            <dt className="flex items-center gap-1 text-muted-foreground">
              <UserRound className="size-3" />
              Instructor
            </dt>
            <dd className="mt-0.5 truncate font-medium">
              {instructor || "Not specified"}
            </dd>
          </div>
          <div className="rounded-xl bg-muted/60 px-2.5 py-2">
            <dt className="flex items-center gap-1 text-muted-foreground">
              <CalendarDays className="size-3" />
              Enrolled on
            </dt>
            <dd className="mt-0.5 truncate font-medium">
              {enrolledOn || "Not available"}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {enrollmentStatus && (
              <Badge
                variant="outline"
                className={cn(
                  "border-0 ring-1",
                  statusStyles[String(enrollment?.status).toLowerCase()] ||
                    neutralStatusStyle
                )}
              >
                <CheckCircle2 />
                {enrollmentStatus}
              </Badge>
            )}
            {amount && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <CreditCard className="size-3.5" />
                {amount}
              </span>
            )}
          </div>

          {canOpenCourse && (
            <Link
              href={`/courses/${courseId}`}
              className={buttonVariants({
                size: "sm",
                className:
                  "h-8 rounded-lg bg-[#6D4AFF] px-3 text-xs font-semibold text-white hover:bg-[#5A3BD9]",
              })}
            >
              {state.isActive ? "Continue learning" : "Open course"}
              {state.isActive ? (
                <Play className="size-3 fill-current" />
              ) : (
                <ArrowRight className="size-3.5" />
              )}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

function EnrollmentsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-6">
      <Skeleton className="h-56 w-full rounded-[2rem]" />
      <Skeleton className="h-64 w-full rounded-[1.75rem]" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-border sm:flex-row"
          >
            <Skeleton className="h-40 w-full shrink-0 rounded-none sm:h-auto sm:w-52" />
            <div className="flex-1 space-y-3 p-5">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
              <div className="flex items-center justify-between gap-2 pt-2">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-8 w-32 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading your enrollments...</span>
    </div>
  );
}

export default function MyEnrollmentsPage() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadEnrollments = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getEnrollments();

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch enrollments");
        }

        const enrollments = Array.isArray(result?.data) ? result.data : [];

        const settled = await Promise.allSettled(
          enrollments.map(async (enrollment) => {
            const courseId = String(enrollment?.courseId || "");

            if (!isValidCourseId(courseId)) {
              return { enrollment, course: null };
            }

            try {
              const course = await getCourseById(courseId);
              const isValidCourse =
                course && course.success !== false ? course : null;

              return { enrollment, course: isValidCourse };
            } catch {
              return { enrollment, course: null };
            }
          })
        );

        if (ignore) return;

        setItems(
          settled.map((entry, index) =>
            entry.status === "fulfilled"
              ? entry.value
              : { enrollment: enrollments[index], course: null }
          )
        );
      } catch (err) {
        if (ignore) return;
        setItems([]);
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

  const sortedItems = useMemo(
    () =>
      [...items].sort(
        (a, b) =>
          getEnrollmentTime(b.enrollment) - getEnrollmentTime(a.enrollment)
      ),
    [items]
  );

  const counts = useMemo(() => {
    return sortedItems.reduce(
      (accumulator, item) => {
        const state = getEnrollmentState(item.enrollment);
        accumulator.all += 1;
        if (state.key === "active") accumulator.active += 1;
        if (state.key === "pending") accumulator.pending += 1;
        return accumulator;
      },
      { all: 0, active: 0, pending: 0 }
    );
  }, [sortedItems]);

  const spotlightItem = useMemo(
    () =>
      sortedItems.find(
        (item) =>
          getEnrollmentState(item.enrollment).key === "active" &&
          isValidCourseId(String(item.enrollment?.courseId || "")) &&
          item.course
      ) || null,
    [sortedItems]
  );

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return sortedItems.filter((item) => {
      const state = getEnrollmentState(item.enrollment);

      if (filter === "active" && state.key !== "active") return false;
      if (filter === "pending" && state.key !== "pending") return false;

      if (!needle) return true;

      const haystack = [
        item.course?.title,
        item.course?.category,
        item.course?.instructorName,
        item.course?.instructorEmail,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(needle);
    });
  }, [sortedItems, filter, query]);

  const filterOptions = [
    { key: "all", label: "All courses", count: counts.all },
    { key: "active", label: "Active", count: counts.active },
    { key: "pending", label: "Pending", count: counts.pending },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#1E1245] p-6 text-white sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.22) 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[#6D4AFF] opacity-50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/3 size-64 rounded-full bg-fuchsia-500 opacity-20 blur-3xl"
        />

        <div className="relative flex flex-col gap-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur-sm">
                <LibraryBig className="size-3.5" />
                My Learning
              </span>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                My Learning Library
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-white/70 sm:text-base">
                Your enrolled courses in one place. Open a course to continue
                learning and check your enrollment status.
              </p>
            </div>

            {!isLoading && !error && (
              <Link
                href="/courses"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className:
                    "h-9 rounded-xl border-white/20 bg-white/10 px-3.5 text-white hover:bg-white/20 hover:text-white",
                })}
              >
                <BookOpen className="size-4" />
                Browse courses
              </Link>
            )}
          </div>

          {!isLoading && !error && items.length > 0 && (
            <dl className="grid grid-cols-3 gap-3 sm:max-w-lg">
              <div className="rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
                <dt className="flex items-center gap-1.5 text-xs text-white/65">
                  <BookMarked className="size-3.5" />
                  Enrolled
                </dt>
                <dd className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {counts.all}
                </dd>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
                <dt className="flex items-center gap-1.5 text-xs text-white/65">
                  <Play className="size-3.5" />
                  Active
                </dt>
                <dd className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {counts.active}
                </dd>
              </div>
              <div className="rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
                <dt className="flex items-center gap-1.5 text-xs text-white/65">
                  <Clock className="size-3.5" />
                  Pending
                </dt>
                <dd className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {counts.pending}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      {isLoading && <EnrollmentsSkeleton />}

      {!isLoading && error && (
        <Alert variant="destructive" className="rounded-2xl bg-card p-4">
          <AlertCircle className="size-4" />
          <AlertTitle>Could not load enrollments</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <div className="col-start-2 mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
            <Link
              href="/courses"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Browse courses
            </Link>
          </div>
        </Alert>
      )}

      {!isLoading && !error && items.length === 0 && (
        <Empty className="rounded-3xl border border-dashed border-border bg-card/50 py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCap className="size-4" />
            </EmptyMedia>
            <EmptyTitle>Your library is empty</EmptyTitle>
            <EmptyDescription>
              You have not enrolled in any courses yet. Explore available
              courses and start building your learning library today.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/courses"
              className={buttonVariants({
                size: "sm",
                className:
                  "rounded-lg bg-[#6D4AFF] text-white hover:bg-[#5A3BD9]",
              })}
            >
              <BookOpen className="size-3.5" />
              Browse courses
            </Link>
          </EmptyContent>
        </Empty>
      )}

      {!isLoading && !error && items.length > 0 && (
        <>
          {spotlightItem && (
            <SpotlightCard
              enrollment={spotlightItem.enrollment}
              course={spotlightItem.course}
            />
          )}

          <section className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Your courses
                </h2>
                <p className="text-sm text-muted-foreground">
                  {sortedItems.length}{" "}
                  {sortedItems.length === 1 ? "course" : "courses"} in your
                  library
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search your courses"
                  aria-label="Search your courses"
                  className="h-9 rounded-xl bg-card pl-9"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {filterOptions.map((option) => {
                const isSelected = filter === option.key;

                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setFilter(option.key)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] focus-visible:ring-offset-2",
                      isSelected
                        ? "bg-[#6D4AFF] text-white ring-[#6D4AFF]"
                        : "bg-card text-muted-foreground ring-border hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {option.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] tabular-nums",
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredItems.length === 0 ? (
              <Empty className="rounded-3xl border border-dashed border-border bg-card/50 py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Search className="size-4" />
                  </EmptyMedia>
                  <EmptyTitle>No matching courses</EmptyTitle>
                  <EmptyDescription>
                    None of your courses match this search or filter.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFilter("all");
                      setQuery("");
                    }}
                  >
                    Clear filters
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {filteredItems.map(({ enrollment, course }) => (
                  <LibraryCard
                    key={enrollment?._id || String(enrollment?.courseId)}
                    enrollment={enrollment}
                    course={course}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
