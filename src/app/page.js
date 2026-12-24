import Link from "next/link";

import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";

const stats = [
  { icon: BookOpen, label: "Expert-led courses" },
  { icon: GraduationCap, label: "Learn at your pace" },
  { icon: Users, label: "Join a growing community" },
];

export default function Home() {
  return (
    <main className="flex-1">
      <section className="relative overflow-hidden bg-[#1E1245] text-white">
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
          className="pointer-events-none absolute -top-32 -left-20 size-80 rounded-full bg-[#6D4AFF] opacity-50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/3 size-72 rounded-full bg-[#6D4AFF] opacity-30 blur-3xl"
        />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/15 backdrop-blur-sm">
            <Sparkles className="size-3.5" />
            Online learning, made simple
          </span>

          <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Learn new skills from instructors who{" "}
            <span className="text-[#B79CFF]">love what they teach</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
            CourseHub brings you expert-led courses across tech, design, and
            business — learn at your own pace, earn real skills, and grow your
            career.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/courses"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6D4AFF] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5A3BD9]"
            >
              Browse courses
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 px-6 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Get started
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-white/70">
            {stats.map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-2"
              >
                <Icon className="size-4 text-[#B79CFF]" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
