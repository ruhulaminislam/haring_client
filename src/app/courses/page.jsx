"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  SearchX,
} from "lucide-react";

import CourseCard from "@/components/shared/CourseCard";
import { getAllCourses } from "@/components/datas/courses";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";

const COURSES_PER_PAGE = 9;

const SORT_OPTIONS = {
  newest: { label: "Newest", sortBy: "createdAt", order: "desc" },
  oldest: { label: "Oldest", sortBy: "createdAt", order: "asc" },
  "price-asc": { label: "Price: Low to High", sortBy: "price", order: "asc" },
  "price-desc": { label: "Price: High to Low", sortBy: "price", order: "desc" },
  "title-asc": { label: "Title: A to Z", sortBy: "title", order: "asc" },
};

function getPageFromUrl(searchParams) {
  const pageNumber = Number(searchParams.get("page"));
  return Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
}

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("...");
  for (let pageNumber = start; pageNumber <= end; pageNumber++) {
    pages.push(pageNumber);
  }
  if (end < totalPages - 1) pages.push("...");

  pages.push(totalPages);
  return pages;
}

export default function CoursesPage() {
  return (
    <Suspense fallback={null}>
      <CoursesPageContent />
    </Suspense>
  );
}

function CoursesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(() => getPageFromUrl(searchParams));
  const [reloadKey, setReloadKey] = useState(0);

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: COURSES_PER_PAGE,
    totalCourses: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Keep the page state in sync when the browser history changes (Back/Forward).
  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromUrl(new URLSearchParams(window.location.search)));
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Wait a moment after typing before searching.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let ignore = false;

    const loadCourses = async () => {
      setIsLoading(true);
      setError("");

      const selectedSort = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

      try {
        const result = await getAllCourses({
          search,
          category,
          level,
          sortBy: selectedSort.sortBy,
          order: selectedSort.order,
          page,
          limit: COURSES_PER_PAGE,
        });

        if (ignore) return;

        if (result?.success === false) {
          throw new Error(result.message || "Failed to fetch courses");
        }

        setCourses(Array.isArray(result?.data) ? result.data : []);
        setPagination(
          result?.pagination || {
            currentPage: page,
            itemsPerPage: COURSES_PER_PAGE,
            totalCourses: 0,
            totalPages: 0,
          }
        );

        if (Array.isArray(result?.categories)) {
          setCategories(result.categories);
        }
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
  }, [search, category, level, sort, page, reloadKey]);

  const hasActiveFilters = Boolean(search || category || level);

  const updatePageUrl = (nextPage, method) => {
    const params = new URLSearchParams(searchParams.toString());

    if (nextPage > 1) {
      params.set("page", String(nextPage));
    } else {
      params.delete("page");
    }

    const query = params.toString();
    const url = query ? `/courses?${query}` : "/courses";

    router[method](url, { scroll: false });
  };

  const resetPage = () => {
    setPage(1);
    if (page !== 1 || searchParams.has("page")) {
      updatePageUrl(1, "replace");
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setLevel("");
    setSort("newest");
    resetPage();
  };

  const goToPage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages || nextPage === page) {
      return;
    }

    setPage(nextPage);
    updatePageUrl(nextPage, "push");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalCourses = pagination.totalCourses || 0;
  const totalPages = pagination.totalPages || 0;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      {/* Page heading */}
      <div className="mb-8 max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6D4AFF]/10 px-3 py-1 text-xs font-medium text-[#6D4AFF]">
          <BookOpen className="size-3.5" />
          Explore CourseHub
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Browse Courses
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Find the right course to grow your skills. Search by title or
          description, filter by category and level, and sort the results.
        </p>
      </div>

      {/* Search, filters and sort */}
      <section className="rounded-2xl bg-card p-4 ring-1 ring-border sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                resetPage();
              }}
              placeholder="Search courses by title or description..."
              aria-label="Search courses"
              className="h-10 pl-9"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <NativeSelect
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                resetPage();
              }}
              aria-label="Filter by category"
              className="w-full [&_select]:h-10 sm:w-44"
            >
              <NativeSelectOption value="">All categories</NativeSelectOption>
              {categories.map((item) => (
                <NativeSelectOption key={item} value={item}>
                  {item}
                </NativeSelectOption>
              ))}
            </NativeSelect>

            <NativeSelect
              value={level}
              onChange={(event) => {
                setLevel(event.target.value);
                resetPage();
              }}
              aria-label="Filter by level"
              className="w-full [&_select]:h-10 sm:w-36"
            >
              <NativeSelectOption value="">All levels</NativeSelectOption>
              <NativeSelectOption value="beginner">Beginner</NativeSelectOption>
              <NativeSelectOption value="intermediate">
                Intermediate
              </NativeSelectOption>
              <NativeSelectOption value="advanced">Advanced</NativeSelectOption>
            </NativeSelect>

            <NativeSelect
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                resetPage();
              }}
              aria-label="Sort courses"
              className="w-full [&_select]:h-10 sm:w-48"
            >
              {Object.entries(SORT_OPTIONS).map(([value, option]) => (
                <NativeSelectOption key={value} value={value}>
                  {option.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
      </section>

      {/* Result summary */}
      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {isLoading
            ? "Loading courses..."
            : `${totalCourses} ${totalCourses === 1 ? "course" : "courses"} found`}
        </p>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl bg-card ring-1 ring-border"
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex items-center justify-between pt-3">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <Alert variant="destructive" className="rounded-2xl bg-card p-4">
          <AlertCircle className="size-4" />
          <AlertTitle>Could not load courses</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <div className="col-start-2 mt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-3.5" />
              Try again
            </Button>
          </div>
        </Alert>
      )}

      {/* Empty state */}
      {!isLoading && !error && courses.length === 0 && (
        <Empty className="rounded-2xl border border-dashed border-border bg-card/50 py-14">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {hasActiveFilters ? (
                <SearchX className="size-4" />
              ) : (
                <BookOpen className="size-4" />
              )}
            </EmptyMedia>
            <EmptyTitle>No courses found</EmptyTitle>
            <EmptyDescription>
              {hasActiveFilters
                ? "No courses match your current search or filters. Try changing them or clear all filters."
                : "There are no published courses yet. Please check back soon."}
            </EmptyDescription>
          </EmptyHeader>

          {hasActiveFilters && (
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </EmptyContent>
          )}
        </Empty>
      )}

      {/* Course grid */}
      {!isLoading && !error && courses.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Course pagination"
              className="mt-10 flex flex-col items-center gap-3"
            >
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                >
                  <ChevronLeft className="size-3.5" />
                  Previous
                </Button>

                {getPageNumbers(page, totalPages).map((pageNumber, index) =>
                  pageNumber === "..." ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-1.5 text-sm text-muted-foreground"
                    >
                      …
                    </span>
                  ) : (
                    <Button
                      key={pageNumber}
                      type="button"
                      variant={pageNumber === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => goToPage(pageNumber)}
                      aria-current={pageNumber === page ? "page" : undefined}
                      className={
                        pageNumber === page
                          ? "min-w-8 bg-[#6D4AFF] text-white hover:bg-[#5A3BD9]"
                          : "min-w-8"
                      }
                    >
                      {pageNumber}
                    </Button>
                  )
                )}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= totalPages}
                >
                  Next
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
            </nav>
          )}
        </>
      )}
    </main>
  );
}
