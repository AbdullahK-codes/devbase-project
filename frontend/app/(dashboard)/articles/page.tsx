"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchAPI } from "@/lib/api";
import { Article } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChip } from "@/components/ui/FilterChip";
import { Badge } from "@/components/ui/Badge";

type CategoryFilter = "ALL" | string;

const searchIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

const plusIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);

const docIcon = (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
    />
  </svg>
);

const arrowIcon = (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.5}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const clockIcon = (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

function ArticlesSkeleton() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <Skeleton width="6rem" height="0.75rem" className="mb-3" />
        <Skeleton width="50%" height="2.5rem" />
        <div className="mt-3 max-w-xl">
          <SkeletonText lines={1} />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6 h-64"
          >
            <Skeleton width="5rem" height="1.25rem" className="mb-4" />
            <Skeleton width="90%" height="1.25rem" />
            <Skeleton width="80%" height="1.25rem" className="mt-2" />
            <div className="mt-4">
              <SkeletonText lines={2} />
            </div>
            <div className="mt-auto pt-4">
              <Skeleton width="40%" height="0.75rem" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatDate(date: string | undefined): string {
  if (!date) return "Unknown date";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function stripMarkdown(input: string): string {
  if (!input) return "";
  return input
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]+`/g, " ")
    .replace(/!\[[^\]]*]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]+\)/g, "$1")
    .replace(/[#>*_~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const deferredQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    let cancelled = false;
    const loadArticles = async () => {
      try {
        setIsLoading(true);
        const response = await fetchAPI(`/articles?page=1&limit=20`);
        const list: Article[] = Array.isArray(response)
          ? (response as Article[])
          : (response.articles ?? []);
        if (!cancelled) {
          setArticles(list);
          setPage(1);
          setTotalPages(response.pagination?.totalPages ?? 1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load articles",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadArticles();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadMore = async () => {
    const nextPage = page + 1;
    if (nextPage > totalPages) return;
    setIsLoadingMore(true);
    try {
      const response = await fetchAPI(`/articles?page=${nextPage}&limit=20`);
      const list: Article[] = Array.isArray(response)
        ? (response as Article[])
        : (response.articles ?? []);
      setArticles((prev) => [...prev, ...list]);
      setPage(nextPage);
    } catch {
      // silently fail; user can retry
    } finally {
      setIsLoadingMore(false);
    }
  };

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      for (const c of a.categories ?? []) {
        if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [articles]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return articles.filter((a) => {
      if (
        categoryFilter !== "ALL" &&
        !(a.categories ?? []).includes(categoryFilter)
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        a.title,
        stripMarkdown(a.content),
        ...(a.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, deferredQuery, categoryFilter]);

  if (isLoading) return <ArticlesSkeleton />;

  if (error) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card p-8">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              {plusIcon}
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900">
                Could not load articles
              </h3>
              <p className="text-sm text-zinc-500 mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Workspace"
        title="Knowledge Base"
        description="Internal guides, technical documentation, and team playbooks."
        actions={
          <>
            <div className="relative w-full sm:w-72">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400 pointer-events-none">
                {searchIcon}
              </span>
              <input
                type="text"
                placeholder="Search articles…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full h-10 pl-10 pr-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
              />
            </div>
            <Link href="/articles/create">
              <Button variant="primary" size="md" leftIcon={plusIcon}>
                New article
              </Button>
            </Link>
          </>
        }
      >
        {categories.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <FilterChip
              active={categoryFilter === "ALL"}
              onClick={() => setCategoryFilter("ALL")}
              count={articles.length}
            >
              All
            </FilterChip>
            {categories.map((c) => (
              <FilterChip
                key={c.name}
                active={categoryFilter === c.name}
                onClick={() =>
                  setCategoryFilter(
                    categoryFilter === c.name ? "ALL" : c.name,
                  )
                }
                count={c.count}
              >
                {c.name}
              </FilterChip>
            ))}
          </div>
        ) : null}
      </PageHeader>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            tone="neutral"
            icon={docIcon}
            title={
              articles.length === 0
                ? "Your knowledge base is empty"
                : "No articles match your filters"
            }
            description={
              articles.length === 0
                ? "Draft your first guide to get the team moving faster."
                : "Try a different keyword or category."
            }
            action={
              articles.length === 0 ? (
                <Link href="/articles/create">
                  <Button variant="primary" size="md" leftIcon={plusIcon}>
                    Create first article
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setCategoryFilter("ALL");
                    setSearchQuery("");
                  }}
                >
                  Clear filters
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filtered.map((article) => {
            const id = article.id || article._id || "";
            const preview = stripMarkdown(article.content);
            const visibleTags = (article.tags ?? []).slice(0, 3);
            const extraTags = (article.tags ?? []).length - visibleTags.length;
            return (
              <Link
                key={id}
                href={`/articles/${id}`}
                className="group flex flex-col h-full"
              >
                <Card hoverable className="flex flex-col h-full">
                  <div className="flex flex-wrap gap-1.5 mb-4 min-h-[1.5rem]">
                    {article.categories?.length ? (
                      article.categories.map((c) => (
                        <Badge key={c} variant="neutral">
                          {c}
                        </Badge>
                      ))
                    ) : (
                      <span className="invisible">
                        <Badge variant="neutral">none</Badge>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-zinc-900 group-hover:text-zinc-700 transition-colors leading-snug line-clamp-2 mb-2 min-h-[3rem]">
                    {article.title}
                  </h3>

                  <p className="text-sm text-zinc-500 leading-relaxed line-clamp-3 flex-1">
                    {preview}
                  </p>

                  <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex items-center gap-1.5 text-xs text-zinc-500 shrink-0">
                        {clockIcon}
                        <span className="tabular-nums">
                          {formatDate(article.createdAt)}
                        </span>
                      </span>
                      {visibleTags.length > 0 ? (
                        <div className="flex items-center gap-1 min-w-0 overflow-hidden">
                          {visibleTags.map((t) => (
                            <span
                              key={t}
                              className="text-[11px] font-medium text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded truncate"
                            >
                              #{t}
                            </span>
                          ))}
                          {extraTags > 0 ? (
                            <span className="text-[11px] font-medium text-zinc-400 shrink-0">
                              +{extraTags}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                    <span className="text-zinc-300 group-hover:text-zinc-700 group-hover:translate-x-0.5 transition-all shrink-0">
                      {arrowIcon}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {page < totalPages && filtered.length > 0 && (
        <div className="flex justify-center pt-4 pb-8">
          <Button
            variant="outline"
            size="md"
            onClick={loadMore}
            loading={isLoadingMore}
          >
            {isLoadingMore ? "Loading..." : "Load more articles"}
          </Button>
        </div>
      )}
    </div>
  );
}
