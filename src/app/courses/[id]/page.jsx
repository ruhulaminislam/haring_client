"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  GraduationCap,
  Layers,
  Loader2,
  Mail,
  Play,
  RefreshCw,
  SearchX,
  ShieldCheck,
  Tag,
  User,
} from "lucide-react";

import { getCourseById } from "@/components/datas/courses";
import {
  createCheckoutSession,
  getEnrollments,
} from "@/components/datas/enrolls";
import { authClient } from "@/lib/auth-client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import Image from "next/image";

const levelLabels = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

function formatPrice(value) {
  const price = Number(value);

  if (value === undefined || value === null || value === "" || Number.isNaN(price)) {
    return "—";
  }

  if (price === 0) {
    return "Free";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);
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

function formatStatus(value) {
  if (!value) return "";
  return String(value)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getEnrollmentState(enrollment) {
  const rawStatus = String(enrollment?.status || "").toLowerCase();

  if (["paid", "completed", "active", "succeeded"].includes(rawStatus)) {
    return {
      key: "active",
      label: rawStatus === "completed" ? "Course completed" : "Active learning",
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
      label: "Enrollment not active",
      isActive: false,
      chip: "bg-rose-500/10 text-rose-700 ring-rose-500/25",
    };
  }

  return {
    key: "other",
    label: enrollment?.status ? formatStatus(enrollment.status) : "Enrolled",
    isActive: false,
    chip: "bg-muted text-foreground ring-border",
  };
}

function CourseDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-72 w-full rounded-[2rem]" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Skeleton className="h-56 w-full rounded-3xl" />
          <Skeleton className="h-32 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
      <span className="sr-only">Loading course details...</span>
    </div>
  );
}

function CourseDetailsLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Skeleton className="h-4 w-32" />
      </div>
      <CourseDetailsSkeleton />
    </main>
  );
}

export default function CourseDetailsPage() {
  return (
    <Suspense fallback={<CourseDetailsLoading />}>
      <CourseDetailsContent />
    </Suspense>
  );
}

function CourseDetailsContent() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";

  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const [isEnrollDialogOpen, setIsEnrollDialogOpen] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [enrollment, setEnrollment] = useState(null);
  const [isEnrollmentLoading, setIsEnrollmentLoading] = useState(true);
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();

  useEffect(() => {
    let ignore = false;

    const loadCourse = async () => {
      setIsLoading(true);
      setError("");
      setIsNotFound(false);
      setCourse(null);

      if (!id) {
        setIsNotFound(true);
        setIsLoading(false);
        return;
      }

      try {
        const result = await getCourseById(id);

        if (ignore) return;

        if (!result) {
          setIsNotFound(true);
          return;
        }

        if (result.success === false) {
          const message = result.message || "Failed to fetch course";
          if (message.toLowerCase().includes("not found")) {
            setIsNotFound(true);
          } else {
            throw new Error(message);
          }
          return;
        }

        setCourse(result);
      } catch (err) {
        if (ignore) return;
        setCourse(null);
        setError(err?.message || "Failed to fetch course");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadCourse();

    return () => {
      ignore = true;
    };
  }, [id, reloadKey]);

  useEffect(() => {
    let ignore = false;

    const loadEnrollment = async () => {
      setIsEnrollmentLoading(true);

      if (
        !id ||
        isSessionPending ||
        session?.user?.isBlocked ||
        session?.user?.role !== "student"
      ) {
        setEnrollment(null);
        setIsEnrollmentLoading(false);
        return;
      }

      try {
        const result = await getEnrollments();

        if (ignore) return;

        const list = Array.isArray(result?.data) ? result.data : [];
        const match = list.find(
          (item) => String(item?.courseId || "") === String(id)
        );

        setEnrollment(match || null);
      } catch {
        if (!ignore) setEnrollment(null);
      } finally {
        if (!ignore) setIsEnrollmentLoading(false);
      }
    };

    loadEnrollment();

    return () => {
      ignore = true;
    };
  }, [id, isSessionPending, session?.user?.role, session?.user?.isBlocked]);

  const userRole = session?.user?.role;
  const canEnroll =
    !session?.user?.isBlocked && (!userRole || userRole === "student");
  const level = course?.level || "";
  const levelLabel = levelLabels[level] || level;
  const hasInstructor = Boolean(
    course?.instructorName || course?.instructorEmail
  );
  const enrollmentState = getEnrollmentState(enrollment);
  const hasEnrollment = Boolean(enrollment);
  const formattedPrice = formatPrice(course?.price);

  const enrollmentAmount = formatPrice(enrollment?.amount);
  const enrolledOn = formatDate(
    enrollment?.createdAt ||
      enrollment?.payment?.paidAt ||
      enrollment?.updatedAt
  );
  const paidOn = formatDate(enrollment?.payment?.paidAt);
  const paymentStatus = enrollment?.payment?.status
    ? formatStatus(enrollment.payment.status)
    : null;
  const paymentConfirmed =
    enrollmentState.key === "active" ||
    ["paid", "succeeded", "completed"].includes(
      String(enrollment?.payment?.status || "").toLowerCase()
    );

  const instructorInitials = String(
    course?.instructorName || course?.instructorEmail || "I"
  )
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const learningSteps = enrollment
    ? [
        {
          title: "Enrollment started",
          detail: enrolledOn ? `Started on ${enrolledOn}` : "Enrollment created",
          done: true,
          failed: false,
        },
        {
          title: "Payment",
          detail: paymentConfirmed
            ? [enrollmentAmount, paidOn ? `Paid on ${paidOn}` : paymentStatus]
                .filter(Boolean)
                .join(" · ") || "Payment confirmed"
            : paymentStatus
              ? `Payment ${paymentStatus}`
              : "Payment not confirmed yet",
          done: paymentConfirmed,
          failed: enrollmentState.key === "issue",
        },
        {
          title: "Course access",
          detail: enrollmentState.isActive
            ? "Active — your course is ready to open"
            : enrollmentState.key === "pending"
              ? "Waiting for payment confirmation"
              : "Access is not active yet",
          done: enrollmentState.isActive,
          failed: false,
        },
      ]
    : [];

  const openEnrollDialog = () => {
    setCheckoutError("");
    setIsEnrollDialogOpen(true);
  };

  const handleContinueToEnrollment = async () => {
    if (!course?._id || isCheckoutLoading) return;

    setIsCheckoutLoading(true);
    setCheckoutError("");

    try {
      const { data: currentSession } = await authClient.getSession();
      const user = currentSession?.user;

      if (!user) {
        setCheckoutError(
          "Please log in to your student account to continue."
        );
        setIsCheckoutLoading(false);
        return;
      }

      if (user.role && user.role !== "student") {
        setCheckoutError("Only student accounts can enroll in courses.");
        setIsCheckoutLoading(false);
        return;
      }

      const result = await createCheckoutSession(course._id);

      if (result?.success === false) {
        throw new Error(result.message || "Unable to start checkout");
      }

      const checkoutUrl = result?.data?.url || result?.url;

      if (!checkoutUrl) {
        throw new Error("Checkout URL was not returned");
      }

      window.location.assign(checkoutUrl);
    } catch (err) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) {
        throw err;
      }

      setCheckoutError(
        err?.message || "Unable to start checkout. Please try again."
      );
      setIsCheckoutLoading(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to courses
        </Link>

        {hasEnrollment && (
          <Link
            href="/dashboard/student/enrollments"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D4AFF] transition-colors hover:text-[#5A3BD9]"
          >
            My Learning
            <ArrowRight className="size-4" />
          </Link>
        )}
      </div>

      {isLoading && <CourseDetailsSkeleton />}

      {!isLoading && error && (
        <Alert variant="destructive" className="rounded-2xl bg-card p-4">
          <AlertCircle className="size-4" />
          <AlertTitle>Could not load course details</AlertTitle>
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

      {!isLoading && !error && isNotFound && (
        <Empty className="rounded-3xl border border-dashed border-border bg-card/50 py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX className="size-4" />
            </EmptyMedia>
            <EmptyTitle>Course not found</EmptyTitle>
            <EmptyDescription>
              This course may have been removed, or the link is invalid. Browse
              the available courses to find something new to learn.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link
              href="/courses"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Back to courses
            </Link>
          </EmptyContent>
        </Empty>
      )}

      {!isLoading && !error && !isNotFound && course && (
        <div className="space-y-6">
          <section className="relative overflow-hidden rounded-[2rem] bg-[#1E1245] p-6 text-white sm:p-8 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.22) 1px, transparent 0)",
                backgroundSize: "22px 22px",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -left-16 size-72 rounded-full bg-[#6D4AFF] opacity-50 blur-3xl"
            />

            <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {course.category && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur-sm">
                      <Tag className="size-3.5" />
                      {course.category}
                    </span>
                  )}

                  {level && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur-sm">
                      <GraduationCap className="size-3.5" />
                      {levelLabel}
                    </span>
                  )}

                  {hasEnrollment && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-medium text-emerald-100 ring-1 ring-emerald-300/30 backdrop-blur-sm">
                      <CheckCircle2 className="size-3.5" />
                      {enrollmentState.label}
                    </span>
                  )}
                </div>

                <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  {course.title}
                </h1>

                {course.description && (
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/70 sm:text-base">
                    {course.description}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
                  {course.instructorName && (
                    <span className="inline-flex items-center gap-1.5">
                      <User className="size-4" />
                      {course.instructorName}
                    </span>
                  )}
                  {course.duration && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4" />
                      {course.duration}
                    </span>
                  )}
                  {course.level && (
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="size-4" />
                      {levelLabel}
                    </span>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {hasEnrollment ? (
                    <Link
                      href="/dashboard/student/enrollments"
                      className={buttonVariants({
                        size: "lg",
                        className:
                          "h-11 rounded-xl bg-white px-5 text-sm font-semibold text-[#1E1245] hover:bg-white/90",
                      })}
                    >
                      <BookOpen className="size-4" />
                      Back to My Learning
                    </Link>
                  ) : isEnrollmentLoading || isSessionPending ? (
                    <Skeleton className="h-11 w-44 rounded-xl bg-white/15" />
                  ) : canEnroll ? (
                    <Button
                      type="button"
                      size="lg"
                      className="h-11 rounded-xl bg-[#6D4AFF] px-5 text-sm font-semibold text-white hover:bg-[#5A3BD9]"
                      onClick={openEnrollDialog}
                    >
                      {enrollmentState.key === "pending"
                        ? "Complete enrollment"
                        : "Enroll now"}
                      <ArrowRight className="size-4" />
                    </Button>
                  ) : null}

                  <span className="inline-flex items-center gap-2 text-sm text-white/70">
                    <CreditCard className="size-4" />
                    {formattedPrice === "Free"
                      ? "Free course"
                      : `${formattedPrice} one-time`}
                  </span>
                </div>
              </div>

              <div className="relative">
                <div className="overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/15 shadow-2xl shadow-black/30">
                  {course.thumbnail ? (
                    <Image
                      width={1200}
                      height={675}
                      src={course.thumbnail}
                      alt={course.title}
                      className="aspect-video w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-[#6D4AFF]/45 via-white/10 to-transparent text-sm text-white/60">
                      <BookOpen className="size-10 opacity-60" />
                    </div>
                  )}
                </div>
                {hasEnrollment && (
                  <div className="absolute -bottom-4 left-4 inline-flex items-center gap-2 rounded-xl bg-card px-3.5 py-2.5 text-xs font-medium text-foreground shadow-lg ring-1 ring-border">
                    <span
                      className={cn(
                        "inline-flex size-6 items-center justify-center rounded-full",
                        enrollmentState.isActive
                          ? "bg-emerald-500/15 text-emerald-600"
                          : enrollmentState.key === "pending"
                            ? "bg-amber-500/15 text-amber-600"
                            : "bg-rose-500/15 text-rose-600"
                      )}
                    >
                      {enrollmentState.isActive ? (
                        <Play className="size-3 fill-current" />
                      ) : (
                        <Clock className="size-3.5" />
                      )}
                    </span>
                    {enrollmentState.isActive
                      ? "Course access is active"
                      : enrollmentState.label}
                  </div>
                )}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start">
            <div className="space-y-6">
              <section className="rounded-3xl bg-card p-5 ring-1 ring-border sm:p-6">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#6D4AFF]/10 text-[#6D4AFF]">
                    <BookOpen className="size-4" />
                  </span>
                  <h2 className="text-base font-semibold tracking-tight">
                    Course overview
                  </h2>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {course.description || "No description provided for this course."}
                </p>
              </section>

              <section className="rounded-3xl bg-card p-5 ring-1 ring-border sm:p-6">
                <h2 className="text-base font-semibold tracking-tight">
                  Course at a glance
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <div className="rounded-2xl bg-muted/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="size-3.5 text-[#6D4AFF]" />
                      Duration
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {course.duration || "—"}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-muted/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <GraduationCap className="size-3.5 text-[#6D4AFF]" />
                      Level
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {levelLabel || "—"}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-muted/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Tag className="size-3.5 text-[#6D4AFF]" />
                      Category
                    </dt>
                    <dd className="mt-1 truncate text-sm font-semibold">
                      {course.category || "—"}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-muted/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CreditCard className="size-3.5 text-[#6D4AFF]" />
                      Price
                    </dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {formattedPrice}
                    </dd>
                  </div>
                </dl>
              </section>

              {hasInstructor && (
                <section className="rounded-3xl bg-card p-5 ring-1 ring-border sm:p-6">
                  <h2 className="text-base font-semibold tracking-tight">
                    Instructor
                  </h2>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#6D4AFF]/10 text-sm font-semibold text-[#6D4AFF] ring-1 ring-[#6D4AFF]/15">
                      {instructorInitials || (
                        <User className="size-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      {course.instructorName && (
                        <p className="font-semibold">{course.instructorName}</p>
                      )}
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Course instructor
                      </p>
                      {course.instructorEmail && (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Mail className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {course.instructorEmail}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              )}
            </div>

            <aside className="space-y-6 lg:sticky lg:top-6">
              {hasEnrollment ? (
                <section className="overflow-hidden rounded-3xl bg-card ring-1 ring-border">
                  <div className="relative overflow-hidden bg-gradient-to-br from-[#6D4AFF]/15 via-card to-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-[#6D4AFF] uppercase">
                        <Play className="size-3.5 fill-current" />
                        Learning dashboard
                      </p>
                      <CheckCircle2 className="size-5 text-emerald-600" />
                    </div>
                    <h2 className="mt-2 text-xl font-semibold tracking-tight">
                      {enrollmentState.isActive
                        ? "You're enrolled"
                        : enrollmentState.label}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {enrollmentState.isActive
                        ? "Your enrollment is confirmed and course access is active."
                        : "Your enrollment is recorded. Check the status below."}
                    </p>
                    <span
                      className={cn(
                        "mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1",
                        enrollmentState.chip
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {enrollmentState.label}
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Learning path
                    </p>
                    <ol className="mt-4 space-y-0">
                      {learningSteps.map((step, index) => {
                        const isLast = index === learningSteps.length - 1;

                        return (
                          <li key={step.title} className="relative flex gap-3 pb-5 last:pb-0">
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute top-6 left-[11px] h-[calc(100%-24px)] w-px",
                                  step.done ? "bg-[#6D4AFF]/30" : "bg-border"
                                )}
                              />
                            )}
                            <span
                              className={cn(
                                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full ring-1",
                                step.failed
                                  ? "bg-rose-500/10 text-rose-600 ring-rose-500/25"
                                  : step.done
                                    ? "bg-[#6D4AFF] text-white ring-[#6D4AFF]"
                                    : "bg-muted text-muted-foreground ring-border"
                              )}
                            >
                              {step.done ? (
                                <Check className="size-3.5" />
                              ) : step.failed ? (
                                <AlertCircle className="size-3.5" />
                              ) : (
                                <span className="size-1.5 rounded-full bg-current" />
                              )}
                            </span>
                            <div className="min-w-0 pt-0.5">
                              <p className="text-sm font-medium">
                                {step.title}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {step.detail}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>

                    <dl className="mt-5 space-y-2 rounded-2xl bg-muted/60 p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-muted-foreground">Enrolled on</dt>
                        <dd className="font-medium">
                          {enrolledOn || "Not available"}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-muted-foreground">Amount</dt>
                        <dd className="font-medium">
                          {enrollmentAmount || "—"}
                        </dd>
                      </div>
                      {paymentStatus && (
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-muted-foreground">Payment</dt>
                          <dd className="font-medium">{paymentStatus}</dd>
                        </div>
                      )}
                    </dl>

                    <div className="mt-5 flex flex-col gap-2">
                      {!enrollmentState.isActive && (
                        <Button
                          type="button"
                          size="lg"
                          className="h-11 w-full rounded-xl bg-[#6D4AFF] px-4 text-sm font-semibold text-white hover:bg-[#5A3BD9]"
                          onClick={openEnrollDialog}
                        >
                          <CreditCard className="size-4" />
                          Complete enrollment
                        </Button>
                      )}
                      <Link
                        href="/dashboard/student/enrollments"
                        className={buttonVariants({
                          variant: "outline",
                          size: "lg",
                          className:
                            "h-11 w-full rounded-xl text-sm font-medium",
                        })}
                      >
                        <BookOpen className="size-4" />
                        Back to My Learning
                      </Link>
                    </div>
                  </div>
                </section>
              ) : (
                <section className="overflow-hidden rounded-3xl bg-card ring-1 ring-border">
                  <div className="relative overflow-hidden bg-gradient-to-br from-[#6D4AFF]/15 via-card to-card p-5">
                    <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-[#6D4AFF] uppercase">
                      <GraduationCap className="size-3.5" />
                      Enrollment
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-tight">
                      {formattedPrice}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      One-time payment for full course access.
                    </p>
                  </div>

                  <div className="space-y-5 p-5">
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div className="rounded-2xl bg-muted/60 p-3">
                        <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Clock className="size-3.5 text-[#6D4AFF]" />
                          Duration
                        </dt>
                        <dd className="mt-1 font-medium">
                          {course.duration || "—"}
                        </dd>
                      </div>
                      <div className="rounded-2xl bg-muted/60 p-3">
                        <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <GraduationCap className="size-3.5 text-[#6D4AFF]" />
                          Level
                        </dt>
                        <dd className="mt-1 font-medium">
                          {levelLabel || "—"}
                        </dd>
                      </div>
                    </dl>

                    {isEnrollmentLoading || isSessionPending ? (
                      <Skeleton className="h-11 w-full rounded-xl" />
                    ) : canEnroll ? (
                      <Button
                        type="button"
                        size="lg"
                        className="h-11 w-full rounded-xl bg-[#6D4AFF] px-4 text-sm font-semibold text-white hover:bg-[#5A3BD9]"
                        onClick={openEnrollDialog}
                      >
                        Enroll Now
                        <ArrowRight className="size-4" />
                      </Button>
                    ) : null}

                    <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                      <ShieldCheck className="size-3.5 text-emerald-600" />
                      Secure checkout powered by Stripe
                    </p>
                  </div>
                </section>
              )}

              <section className="rounded-3xl bg-muted/50 p-5 ring-1 ring-border">
                <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <CalendarDays className="size-3.5" />
                  Course added
                </p>
                <p className="mt-1.5 text-sm font-medium">
                  {formatDate(course.createdAt) || "Not available"}
                </p>
              </section>
            </aside>
          </div>
        </div>
      )}

      <Dialog
        open={isEnrollDialogOpen}
        onOpenChange={(open) => {
          setIsEnrollDialogOpen(open);
          if (!open) setCheckoutError("");
        }}
      >
        <DialogContent className="gap-0 overflow-hidden rounded-2xl bg-card p-0 ring-1 ring-border sm:max-w-md">
          <div className="p-6">
            <DialogHeader className="items-center text-center">
              <div className="mb-2 flex size-14 items-center justify-center rounded-2xl bg-[#6D4AFF]/10 text-[#6D4AFF] ring-1 ring-[#6D4AFF]/15">
                <GraduationCap className="size-7" />
              </div>
              <DialogTitle className="text-xl font-semibold tracking-tight">
                Ready to start learning?
              </DialogTitle>
              <DialogDescription className="max-w-sm text-sm leading-relaxed">
                Welcome! You are one step closer to building new skills. Take a
                look at the course you selected.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-5 rounded-xl bg-muted/50 p-4 ring-1 ring-border">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Selected course
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {course?.title}
              </p>
            </div>

            {checkoutError && (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
              >
                {checkoutError}
              </p>
            )}
          </div>

          <DialogFooter className="m-0 flex flex-col gap-2 rounded-none border-t border-border bg-muted/30 p-4 sm:flex-col sm:justify-stretch">
            <Button
              type="button"
              size="lg"
              disabled={isCheckoutLoading}
              className="h-11 w-full rounded-xl bg-[#6D4AFF] px-4 text-sm font-semibold text-white hover:bg-[#5A3BD9]"
              onClick={handleContinueToEnrollment}
            >
              {isCheckoutLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : (
                <>
                  Continue to Enrollment
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-11 w-full rounded-xl text-sm font-medium"
                />
              }
            >
              Maybe Later
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
