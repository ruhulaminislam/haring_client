"use client";

import { useEffect, useMemo, useState } from "react";

import {
  AlertCircle,
  CalendarDays,
  CreditCard,
  Receipt,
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
  return str.length > 16 ? `${str.slice(0, 12)}…` : str || "—";
}

function PaymentsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <Skeleton className="h-10 w-full rounded-xl" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
      <span className="sr-only">Loading payments...</span>
    </div>
  );
}

export default function PaymentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadPayments = async () => {
      setIsLoading(true);
      setError("");

      try {
        const result = await getAllEnrollments();

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch payments");
        }

        setEnrollments(Array.isArray(result?.data) ? result.data : []);
      } catch (err) {
        if (ignore) return;
        setEnrollments([]);
        setError(err?.message || "Failed to fetch payments");
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };

    loadPayments();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const payments = useMemo(
    () =>
      enrollments
        .filter((item) => item?.payment)
        .sort(
          (a, b) =>
            new Date(b?.payment?.paidAt || b?.createdAt || 0).getTime() -
            new Date(a?.payment?.paidAt || a?.createdAt || 0).getTime()
        ),
    [enrollments]
  );

  const totalRevenue = useMemo(
    () =>
      payments
        .filter((item) => {
          const status = String(
            item?.payment?.status || item?.status || ""
          ).toLowerCase();
          return ["succeeded", "paid", "completed"].includes(status);
        })
        .reduce((sum, item) => sum + (Number(item?.amount) || 0), 0),
    [payments]
  );

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Receipt className="size-6 text-[#6D4AFF]" />
            Payments
          </h1>
          <p className="text-sm text-muted-foreground">
            All payment records from course enrollments.
          </p>
        </div>

        {!isLoading && !error && payments.length > 0 && (
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-0 bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/25"
            >
              {formatPrice(totalRevenue)} collected
            </Badge>
            <Badge
              variant="outline"
              className="border-0 bg-muted text-foreground ring-1 ring-border"
            >
              {payments.length} payment{payments.length === 1 ? "" : "s"}
            </Badge>
          </div>
        )}
      </div>

      {isLoading ? (
        <PaymentsSkeleton />
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load payments</AlertTitle>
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
      ) : payments.length === 0 ? (
        <Empty className="rounded-[1.75rem] border border-dashed border-border bg-card/50">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Receipt />
            </EmptyMedia>
            <EmptyTitle>No payments</EmptyTitle>
            <EmptyDescription>
              There are no payment records yet.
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
                <TableHead>Amount</TableHead>
                <TableHead>Gateway</TableHead>
                <TableHead>Payment ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Paid on</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((item) => {
                const payment = item?.payment || {};
                const status = String(
                  payment.status || item?.status || ""
                ).toLowerCase();
                return (
                  <TableRow key={String(item?._id)}>
                    <TableCell>
                      <span className="font-mono text-xs">
                        {shortId(item?.studentId)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs">
                        {shortId(item?.courseId?._id || item?.courseId)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <CreditCard className="size-3.5 text-muted-foreground" />
                        {formatPrice(item?.amount)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-0 bg-muted text-foreground ring-1 ring-border"
                        )}
                      >
                        {formatStatus(payment.gateway) || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span
                        className="font-mono text-xs text-muted-foreground"
                        title={String(payment.intentId || "")}
                      >
                        {shortId(payment.intentId)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-0 ring-1",
                          paymentStatusStyles[status] || neutralBadge
                        )}
                      >
                        {formatStatus(payment.status || item?.status) || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {formatDate(payment.paidAt || item?.createdAt)}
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
