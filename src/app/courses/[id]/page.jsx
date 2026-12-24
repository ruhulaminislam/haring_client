"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  GraduationCap,
  Loader2,
  Mail,
  RefreshCw,
  SearchX,
  Tag,
  User,
} from "lucide-react";
 
import {
 
  getCourseById,
} from "@/components/datas/courses";
import { authClient } from "@/lib/auth-client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { createCheckoutSession } from "@/components/datas/enrolls";

const levelStyles = {
  beginner: "bg-emerald-500/15 text-emerald-700 ring-emerald-500/20",
  intermediate: "bg-amber-500/15 text-amber-700 ring-amber-500/20",
  advanced: "bg-rose-500/15 text-rose-700 ring-rose-500/20",
};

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

function CourseDetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl bg-card p-5 ring-1 ring-border">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </div>

      <span className="sr-only">Loading course details...</span>
    </div>
  );
}

function CourseDetailsLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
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

  const level = course?.level || "";
  const levelLabel = levelLabels[level] || level;
  const hasInstructor = Boolean(
    course?.instructorName || course?.instructorEmail
  );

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
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to courses
        </Link>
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
        <Empty className="rounded-2xl border border-dashed border-border bg-card/50 py-14">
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
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
          <div className="space-y-6">
            <div className="overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
              {course.thumbnail ? (
                <Image
                  width={1200}
                  height={675}
                  src={course.thumbnail}
                  alt={course.title}
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-[#6D4AFF]/20 via-muted to-muted text-sm text-muted-foreground">
                  No thumbnail
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {course.category && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6D4AFF]/10 px-3 py-1 text-xs font-medium text-[#6D4AFF]">
                  <Tag className="size-3.5" />
                  {course.category}
                </span>
              )}

              {course.level && (
                <Badge
                  variant="outline"
                  className={cn(
                    "border-0 ring-1",
                    levelStyles[level] ||
                      "bg-muted text-foreground ring-border"
                  )}
                >
                  <GraduationCap className="size-3.5" />
                  {levelLabel}
                </Badge>
              )}
            </div>

            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {course.title}
              </h1>
              <h2 className="mt-6 text-base font-semibold">About this course</h2>
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                {course.description}
              </p>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-6">
            <Card className="rounded-2xl bg-card pt-0 ring-1 ring-border">
              <div className="border-b bg-muted/40 p-5">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Price
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight">
                  {formatPrice(course.price)}
                </p>
              </div>

              <CardContent className="space-y-5 p-5">
                <dl className="grid grid-cols-1 gap-3 text-sm">
                  <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
                    <Clock className="size-4 shrink-0 text-[#6D4AFF]" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Duration</dt>
                      <dd className="mt-0.5 font-medium">
                        {course.duration || "—"}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
                    <GraduationCap className="size-4 shrink-0 text-[#6D4AFF]" />
                    <div>
                      <dt className="text-xs text-muted-foreground">Level</dt>
                      <dd className="mt-0.5 font-medium">
                        {levelLabel || "—"}
                      </dd>
                    </div>
                  </div>
                </dl>

                <Button
                  type="button"
                  size="lg"
                  className="h-11 w-full rounded-xl bg-[#6D4AFF] px-4 text-sm font-semibold text-white hover:bg-[#5A3BD9]"
                  onClick={openEnrollDialog}
                >
                  Enroll Now
                  <ArrowRight className="size-4" />
                </Button>
              </CardContent>
            </Card>

            {hasInstructor && (
              <Card className="rounded-2xl bg-card ring-1 ring-border">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Instructor
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#6D4AFF]/10 text-[#6D4AFF]">
                    <User className="size-4" />
                  </div>
                  <div className="min-w-0">
                    {course.instructorName && (
                      <p className="font-medium">{course.instructorName}</p>
                    )}
                    {course.instructorEmail && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Mail className="size-3.5 shrink-0" />
                        <span className="truncate">
                          {course.instructorEmail}
                        </span>
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </aside>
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
