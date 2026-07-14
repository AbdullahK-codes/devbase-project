"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchAPI } from "@/lib/api";
import { Incident } from "@/types";
import { timeAgo } from "@/lib/utils";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterChip } from "@/components/ui/FilterChip";
import { severityTone } from "@/lib/badge-styles";

type StatusFilter = "ALL" | "OPEN" | "INVESTIGATING" | "FIXED" | "CLOSED";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "INVESTIGATING", label: "Investigating" },
  { value: "FIXED", label: "Fixed" },
  { value: "CLOSED", label: "Closed" },
];

const alertIcon = (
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
      d="M12 9v2m0 4h.01M5 19h14a2 2 0 001.84-2.75L13.74 4a2 2 0 00-3.48 0L3.16 16.25A2 2 0 005 19z"
    />
  </svg>
);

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

const arrowIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const checkIcon = (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

function IncidentsSkeleton() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <Skeleton width="6rem" height="0.75rem" className="mb-3" />
        <Skeleton width="40%" height="2.5rem" />
        <div className="mt-3 max-w-xl">
          <SkeletonText lines={1} />
        </div>
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card">
        <div className="px-6 py-5 border-b border-zinc-100">
          <Skeleton width="100%" height="2rem" />
        </div>
        <div className="divide-y divide-zinc-100">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <Skeleton width="2.5rem" height="2.5rem" />
              <div className="flex-1">
                <Skeleton width="60%" height="0.9rem" />
                <Skeleton width="30%" height="0.7rem" className="mt-2" />
              </div>
              <Skeleton width="5rem" height="1.5rem" />
              <Skeleton width="5rem" height="1.5rem" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const deferredQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    let cancelled = false;
    const loadIncidents = async () => {
      try {
        setIsLoading(true);
        const response = await fetchAPI("/incidents?page=1&limit=20");
        const list: Incident[] = Array.isArray(response)
          ? (response as Incident[])
          : (response.incidents ?? []);
        if (!cancelled) {
          setIncidents(list);
          setPage(1);
          setTotalPages(response.pagination?.totalPages ?? 1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to fetch incidents",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadIncidents();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadMore = async () => {
    const nextPage = page + 1;
    if (nextPage > totalPages) return;
    setIsLoadingMore(true);
    try {
      const response = await fetchAPI(`/incidents?page=${nextPage}&limit=20`);
      const list: Incident[] = Array.isArray(response)
        ? (response as Incident[])
        : (response.incidents ?? []);
      setIncidents((prev) => [...prev, ...list]);
      setPage(nextPage);
    } catch {
      // silently fail; user can retry
    } finally {
      setIsLoadingMore(false);
    }
  };

  const counts = useMemo(() => {
    const c: Record<StatusFilter, number> = {
      ALL: incidents.length,
      OPEN: 0,
      INVESTIGATING: 0,
      FIXED: 0,
      CLOSED: 0,
    };
    for (const i of incidents) {
      const s = i.status?.toUpperCase() as StatusFilter;
      if (s in c && s !== "ALL") c[s] += 1;
    }
    return c;
  }, [incidents]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return incidents.filter((i) => {
      if (statusFilter !== "ALL" && i.status?.toUpperCase() !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        i.title?.toLowerCase().includes(q) ||
        i.description?.toLowerCase().includes(q)
      );
    });
  }, [incidents, deferredQuery, statusFilter]);

  if (isLoading) return <IncidentsSkeleton />;

  if (error) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card p-8">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              {alertIcon}
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900">
                Could not load incidents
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
        title="Incidents"
        description="Track, investigate, and resolve system issues and bug reports."
        actions={
          <>
            <div className="relative w-full sm:w-72">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400 pointer-events-none">
                {searchIcon}
              </span>
              <input
                type="text"
                placeholder="Search incidents…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full h-10 pl-10 pr-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
              />
            </div>
            <Link href="/incidents/create">
              <Button variant="primary" size="md" leftIcon={alertIcon}>
                Report incident
              </Button>
            </Link>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.value}
              active={statusFilter === opt.value}
              onClick={() => setStatusFilter(opt.value)}
              count={counts[opt.value]}
            >
              {opt.label}
            </FilterChip>
          ))}
        </div>
      </PageHeader>

      <Card padded={false}>
        {filtered.length === 0 ? (
          <EmptyState
            tone="success"
            icon={checkIcon}
            title={
              incidents.length === 0
                ? "Inbox zero"
                : "No incidents match your filters"
            }
            description={
              incidents.length === 0
                ? "No active incidents reported. Your systems are running flawlessly."
                : "Try clearing the search or switching the status filter."
            }
            action={
              incidents.length === 0 ? (
                <Link href="/incidents/create">
                  <Button variant="outline" size="md" leftIcon={alertIcon}>
                    Report the first one
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setStatusFilter("ALL");
                    setSearchQuery("");
                  }}
                >
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-zinc-100">
            {filtered.map((incident) => {
              const id = incident.id || incident._id || "";
              const sev = severityTone(incident.severity);
              return (
                <li key={id} className="relative">
                  <Link
                    href={`/incidents/${id}`}
                    className="group flex items-center gap-4 px-6 py-4 hover:bg-zinc-50 transition-colors"
                  >
                    <span
                      aria-hidden="true"
                      className={[
                        "absolute left-0 top-0 bottom-0 w-1 rounded-r",
                        sev.solid.split(" ")[0],
                      ].join(" ")}
                    />
                    <div className="min-w-0 flex-1 pl-3">
                      <p className="font-semibold text-zinc-900 truncate group-hover:text-zinc-700 transition-colors">
                        {incident.title}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Reported {timeAgo(incident.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="severity" value={incident.severity} />
                      <Badge
                        variant="status"
                        value={incident.status}
                        pulse={
                          incident.status === "OPEN" ||
                          incident.status === "INVESTIGATING"
                        }
                      />
                    </div>
                    <span
                      className="shrink-0 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    >
                      {arrowIcon}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      {page < totalPages && filtered.length > 0 && (
        <div className="flex justify-center pt-2 pb-4">
          <Button
            variant="outline"
            size="md"
            onClick={loadMore}
            loading={isLoadingMore}
          >
            {isLoadingMore ? "Loading..." : "Load more incidents"}
          </Button>
        </div>
      )}
    </div>
  );
}
