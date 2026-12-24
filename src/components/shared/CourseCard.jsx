import Link from "next/link";
import { Clock, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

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

export default function CourseCard({ course }) {
  const price = Number(course.price);
  const formattedPrice = Number.isNaN(price)
    ? "—"
    : price === 0
      ? "Free"
      : new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          maximumFractionDigits: price % 1 === 0 ? 0 : 2,
        }).format(price);

  const level = course.level || "beginner";

  return (
    <Link
      href={`/courses/${course._id}`}
      className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D4AFF] focus-visible:ring-offset-2"
    >
      <Card className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card pt-0 ring-1 ring-border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#6D4AFF]/20 via-muted to-muted text-sm text-muted-foreground">
            No thumbnail
          </div>
        )}

        <Badge
          variant="outline"
          className={cn(
            "absolute top-3 left-3 border-0 ring-1 backdrop-blur-sm",
            levelStyles[level] || "bg-background/90 text-foreground ring-border"
          )}
        >
          {levelLabels[level] || level}
        </Badge>
      </div>

      <CardHeader className="gap-1.5">
        {course.category && (
          <p className="text-xs font-medium tracking-wide text-[#6D4AFF] uppercase">
            {course.category}
          </p>
        )}

        <CardTitle className="line-clamp-2 text-base font-semibold">
          {course.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {course.description}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {course.instructorName && (
            <span className="inline-flex items-center gap-1.5">
              <User className="size-3.5" />
              {course.instructorName}
            </span>
          )}

          {course.duration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {course.duration}
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="mt-auto flex items-center justify-between border-t bg-muted/40">
        <span className="text-lg font-semibold tracking-tight">
          {formattedPrice}
        </span>
        <span className="text-xs text-muted-foreground">USD</span>
      </CardFooter>
    </Card>
    </Link>
  );
}
