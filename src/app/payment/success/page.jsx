"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  ShieldCheck,
  User,
} from "lucide-react";

import { getCourseById } from "@/components/datas/courses";
import { verifyCheckoutSession } from "@/components/datas/enrolls";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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

function isValidCourseId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

function SuccessPageLoading() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <Skeleton className="h-80 w-full rounded-2xl" />
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<SuccessPageLoading />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const courseId = searchParams.get("courseId") || "";

  const [course, setCourse] = useState(null);
  const [isCourseLoading, setIsCourseLoading] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("idle");
  const [verificationError, setVerificationError] = useState("");
  const [enrollment, setEnrollment] = useState(null);

  useEffect(() => {
    let ignore = false;

    const verifyPayment = async () => {
      if (!sessionId) {
        setVerificationStatus("error");
        setVerificationError("No checkout session reference was provided.");
        return;
      }

      setVerificationStatus("verifying");
      setVerificationError("");

      try {
        const result = await verifyCheckoutSession(sessionId);

        if (ignore) return;

        if (result?.success && result?.data?.enrollment) {
          setEnrollment(result.data.enrollment);
          setVerificationStatus("verified");
        } else {
          setVerificationError(
            result?.message || "Unable to verify this payment."
          );
          setVerificationStatus("error");
        }
      } catch {
        if (!ignore) {
          setVerificationError(
            "Unable to verify this payment. Please try again."
          );
          setVerificationStatus("error");
        }
      }
    };

    verifyPayment();

    return () => {
      ignore = true;
    };
  }, [sessionId]);

  useEffect(() => {
    let ignore = false;

    const loadCourse = async () => {
      if (!isValidCourseId(courseId)) {
        setCourse(null);
        setIsCourseLoading(false);
        return;
      }

      setIsCourseLoading(true);

      try {
        const result = await getCourseById(courseId);

        if (ignore) return;

        if (result && result.success !== false) {
          setCourse(result);
        } else {
          setCourse(null);
        }
      } catch {
        if (!ignore) setCourse(null);
      } finally {
        if (!ignore) setIsCourseLoading(false);
      }
    };

    loadCourse();

    return () => {
      ignore = true;
    };
  }, [courseId]);

  const canOpenCourse = isValidCourseId(courseId);
  const isVerified = verificationStatus === "verified";
  const isVerificationError = verificationStatus === "error";

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <Card className="rounded-2xl bg-card pt-0 ring-1 ring-border">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div
              className={cn(
                "flex size-14 items-center justify-center rounded-2xl ring-1",
                isVerified &&
                  "bg-emerald-500/15 text-emerald-700 ring-emerald-500/20",
                isVerificationError &&
                  "bg-destructive/10 text-destructive ring-destructive/20",
                !isVerified &&
                  !isVerificationError &&
                  "bg-[#6D4AFF]/10 text-[#6D4AFF] ring-[#6D4AFF]/15"
              )}
            >
              {isVerified ? (
                <CheckCircle2 className="size-7" />
              ) : isVerificationError ? (
                <AlertCircle className="size-7" />
              ) : (
                <Loader2 className="size-7 animate-spin" />
              )}
            </div>

            <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
              {isVerified
                ? "Enrollment confirmed"
                : isVerificationError
                  ? "Payment verification failed"
                  : "Verifying your payment"}
            </h1>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {isVerified
                ? "Your payment was verified securely and your course enrollment is confirmed."
                : isVerificationError
                  ? "We could not confirm this payment, so no enrollment was created or marked as paid."
                  : "Please wait while we confirm your payment with Stripe and save your enrollment."}
            </p>

            <div
              className={cn(
                "mt-5 w-full rounded-xl p-4 text-left text-sm ring-1",
                isVerified &&
                  "bg-emerald-500/5 text-emerald-800 ring-emerald-500/20",
                isVerificationError &&
                  "bg-destructive/5 text-destructive ring-destructive/20",
                !isVerified &&
                  !isVerificationError &&
                  "bg-muted/50 text-muted-foreground ring-border"
              )}
            >
              <p className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#6D4AFF]" />
                <span>
                  {isVerified
                    ? "The backend verified this checkout session directly with Stripe and saved your enrollment."
                    : isVerificationError
                      ? verificationError
                      : "We are checking the checkout session against your student account and course records."}
                </span>
              </p>
            </div>

            {enrollment && (
              <div className="mt-5 w-full rounded-xl bg-muted/50 p-4 text-left ring-1 ring-border">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Enrollment status
                    </p>
                    <p className="mt-1 text-base font-semibold capitalize">
                      {enrollment.status}
                    </p>
                  </div>

                  {enrollment.payment?.status && (
                    <Badge
                      variant="outline"
                      className="border-0 bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/20"
                    >
                      Payment {enrollment.payment.status}
                    </Badge>
                  )}
                </div>

                <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <div className="text-muted-foreground">
                    Amount:{" "}
                    <span className="font-medium text-foreground">
                      {formatPrice(enrollment.amount)}
                    </span>
                  </div>
                  {enrollment.payment?.paidAt && (
                    <div className="text-muted-foreground">
                      Confirmed:{" "}
                      <span className="font-medium text-foreground">
                        {new Intl.DateTimeFormat("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        }).format(new Date(enrollment.payment.paidAt))}
                      </span>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {sessionId && (
              <p className="mt-3 w-full break-all text-xs text-muted-foreground">
                Checkout reference:{" "}
                <span className="font-medium text-foreground">
                  {sessionId}
                </span>
              </p>
            )}
          </div>

          {isCourseLoading && (
            <div className="mt-6 space-y-3 rounded-2xl border border-border p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          )}

          {!isCourseLoading && course && (
            <div className="mt-6 rounded-2xl border border-border bg-muted/30 p-5">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Course
              </p>
              <h2 className="mt-1 text-base font-semibold">{course.title}</h2>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {course.category && (
                  <Badge variant="outline" className="border-0 ring-1 ring-border">
                    {course.category}
                  </Badge>
                )}

                {course.level && (
                  <Badge
                    variant="outline"
                    className={cn(
                      "border-0 capitalize ring-1",
                      course.level === "beginner" &&
                        "bg-emerald-500/15 text-emerald-700 ring-emerald-500/20",
                      course.level === "intermediate" &&
                        "bg-amber-500/15 text-amber-700 ring-amber-500/20",
                      course.level === "advanced" &&
                        "bg-rose-500/15 text-rose-700 ring-rose-500/20"
                    )}
                  >
                    <GraduationCap className="size-3.5" />
                    {course.level}
                  </Badge>
                )}
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="size-3.5 shrink-0" />
                  <span className="truncate">
                    {course.instructorName || "Instructor"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-3.5 shrink-0" />
                  <span className="truncate">{course.duration || "—"}</span>
                </div>
                <div className="font-semibold text-foreground">
                  {formatPrice(course.price)}
                </div>
              </dl>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            {canOpenCourse && (
              <Link
                href={`/courses/${courseId}`}
                className={buttonVariants({
                  size: "lg",
                  className:
                    "h-11 rounded-xl bg-[#6D4AFF] px-4 text-sm font-semibold text-white hover:bg-[#5A3BD9]",
                })}
              >
                <ArrowLeft className="size-4" />
                Back to course
              </Link>
            )}

            <Link
              href="/courses"
              className={buttonVariants({
                variant: canOpenCourse ? "outline" : "default",
                size: "lg",
                className: cn(
                  "h-11 rounded-xl px-4 text-sm font-semibold",
                  !canOpenCourse &&
                    "bg-[#6D4AFF] text-white hover:bg-[#5A3BD9]"
                ),
              })}
            >
              Browse courses
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
