"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { ArrowLeft, Home, ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  const router = useRouter();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#1E1245] px-4 py-16 text-white">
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
        className="pointer-events-none absolute -top-32 left-1/4 size-80 rounded-full bg-[#6D4AFF] opacity-50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-1/4 size-72 rounded-full bg-[#6D4AFF] opacity-30 blur-3xl"
      />

      <div className="relative w-full max-w-md text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-white/10 text-[#B79CFF] ring-1 ring-white/15 backdrop-blur-sm">
          <ShieldAlert className="size-8" />
        </span>

        <p className="mt-6 text-sm font-medium tracking-wide text-[#B79CFF] uppercase">
          403 — Access Denied
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          You don&apos;t have permission to view this page
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
          Your account may not have the required role for this area, or it may
          have been blocked. If you believe this is a mistake, please contact
          support.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6D4AFF] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5A3BD9]"
          >
            <Home className="size-4" />
            Back to Home
          </Link>
          <button
            type="button"
            onClick={handleGoBack}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 px-6 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="size-4" />
            Go Back
          </button>
        </div>
      </div>
    </main>
  );
}
