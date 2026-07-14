"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { fetchAPI } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { actionTone, formatResourceType } from "@/lib/badge-styles";

interface ActivityDetails {
  title?: string;
  status?: string;
  severity?: string;
  email?: string;
  message?: string;
}

interface Activity {
  _id: string;
  userId?: { name?: string } | null;
  action: string;
  resourceType: string;
  details?: ActivityDetails | null;
  createdAt: string;
}

const historyIcon = (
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
      d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const calendarIcon = (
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
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);

const xIcon = (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.5}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

function getActionVerb(action: string): string {
  switch (action?.toUpperCase()) {
    case "CREATE":
      return "created";
    case "UPDATE":
      return "updated";
    case "DELETE":
      return "deleted";
    case "LOGIN":
      return "logged in";
    case "LOGOUT":
      return "logged out";
    case "INVITE":
      return "invited";
    case "ACCEPT_INVITE":
      return "joined";
    case "DELETE_ACCOUNT":
      return "deleted an account";
    default:
      return action?.toLowerCase() || "modified";
  }
}

function formatActivityTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function SkeletonItem() {
  return (
    <div className="relative flex items-start gap-4">
      <div className="mt-3 h-3 w-3 rounded-full bg-zinc-200" />
      <div className="flex-1 rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-5">
        <div className="flex items-center gap-3 mb-4">
          <Skeleton width="2rem" height="2rem" circle />
          <Skeleton width="14rem" height="0.9rem" />
          <Skeleton width="6rem" height="0.75rem" className="ml-auto" />
        </div>
        <Skeleton width="100%" height="0.75rem" />
        <Skeleton width="60%" height="0.75rem" className="mt-2" />
      </div>
    </div>
  );
}

function ActivitySkeleton() {
  const items = Array.from({ length: 4 }, (_, i) => <SkeletonItem key={i} />);
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <Skeleton width="6rem" height="0.75rem" className="mb-3" />
        <Skeleton width="45%" height="2.5rem" />
        <div className="mt-3 max-w-xl">
          <SkeletonText lines={1} />
        </div>
      </div>
      <div className="relative pl-6 space-y-6">
        <div className="absolute top-2 bottom-0 left-[19px] w-px bg-zinc-200 -z-10" />
        {items}
      </div>
    </div>
  );
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const loadActivities = async () => {
      try {
        const data = await fetchAPI("/activities?page=1&limit=20");
        if (!cancelled) {
          setActivities((data.activities ?? []) as Activity[]);
          setPage(1);
          setTotalPages(data.pagination?.totalPages ?? 1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load activity log",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadActivities();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadMore = async () => {
    const nextPage = page + 1;
    if (nextPage > totalPages) return;
    setIsLoadingMore(true);
    try {
      const data = await fetchAPI(`/activities?page=${nextPage}&limit=20`);
      setActivities((prev) => [...prev, ...(data.activities ?? [])]);
      setPage(nextPage);
    } catch {
      // silently fail; user can retry
    } finally {
      setIsLoadingMore(false);
    }
  };

  const todayKey = toDateKey(new Date());
  const maxDate = todayKey;

  const sorted = useMemo(
    () =>
      [...activities].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [activities],
  );

  const filtered = useMemo(() => {
    if (!dateFilter) return sorted;
    return sorted.filter((a) => toDateKey(new Date(a.createdAt)) === dateFilter);
  }, [sorted, dateFilter]);

  if (isLoading) return <ActivitySkeleton />;

  if (error) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card p-8">
          <h3 className="text-base font-bold text-zinc-900">
            Could not load the activity log
          </h3>
          <p className="text-sm text-zinc-500 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        <PageHeader
          eyebrow="Workspace"
          title="Activity Log"
          description="A complete history of actions taken within your workspace."
        />
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card">
          <EmptyState
            tone="neutral"
            icon={historyIcon}
            title="No activity yet"
            description="Workspace events will appear here as your team gets to work."
          />
        </div>
      </div>
    );
  }

  const eyebrow = dateFilter ? formatDateKey(dateFilter) : "Workspace";
  const listEmpty = filtered.length === 0;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <PageHeader
        eyebrow={eyebrow}
        title="Activity Log"
        description="A complete history of actions taken within your workspace."
      >
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="activity-date"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500"
          >
            {calendarIcon}
            <span>Filter by date</span>
          </label>
          <div className="relative">
            <input
              id="activity-date"
              type="date"
              value={dateFilter}
              max={maxDate}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setDateFilter(e.target.value)
              }
              className="h-9 pl-3 pr-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-lg text-sm text-zinc-900 focus:ring-zinc-400 outline-none transition-shadow tabular-nums"
            />
          </div>
          {dateFilter ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDateFilter("")}
              leftIcon={xIcon}
            >
              Clear
            </Button>
          ) : null}
          <span className="ml-1 text-xs text-zinc-500 tabular-nums">
            {filtered.length}{" "}
            {filtered.length === 1 ? "event" : "events"}
            {dateFilter ? " on this day" : " total"}
          </span>
        </div>
      </PageHeader>

      {listEmpty ? (
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card">
          <EmptyState
            tone="neutral"
            icon={historyIcon}
            title="No activity on this day"
            description={
              dateFilter
                ? `Nothing was logged on ${formatDateKey(dateFilter)}. Try a different date or clear the filter.`
                : "Workspace events will appear here as your team gets to work."
            }
            action={
              dateFilter ? (
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setDateFilter("")}
                >
                  Clear filter
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          <div className="relative pl-6 space-y-6">
            <div
              className="absolute top-4 bottom-0 left-[19px] w-px bg-zinc-200 -z-10"
              aria-hidden="true"
            />

            {filtered.map((activity) => {
              const tone = actionTone(activity.action);
              const verb = getActionVerb(activity.action);
              const userName = activity.userId?.name || "Unknown user";
              const resourceText = formatResourceType(activity.resourceType);
              const d = activity.details ?? {};
              const hasDetails = !!(
                d.title || d.status || d.severity || d.email || d.message
              );

              return (
                <div
                  key={activity._id}
                  className="relative flex items-start gap-4 group"
                >
                  <div className="relative flex items-center justify-center mt-2 shrink-0">
                    <span
                      aria-hidden="true"
                      className="absolute h-6 w-6 rounded-full bg-white ring-1 ring-zinc-200"
                    />
                    <span
                      aria-hidden="true"
                      className={[
                        "relative h-2.5 w-2.5 rounded-full",
                        tone.dot,
                        "ring-4 ring-white",
                      ].join(" ")}
                    />
                  </div>

                  <div className="flex-1 min-w-0 rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card hover:ring-zinc-300 transition-colors">
                    <div className="px-5 pt-4 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-zinc-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={userName} size="sm" seed={activity._id} />
                        <p className="text-sm text-zinc-700 truncate">
                          <span className="font-bold text-zinc-900">{userName}</span>{" "}
                          {verb} {resourceText}
                        </p>
                      </div>
                      <time
                        dateTime={activity.createdAt}
                        className="text-xs font-medium text-zinc-500 shrink-0 tabular-nums"
                      >
                        {formatActivityTime(activity.createdAt)}
                      </time>
                    </div>

                    {hasDetails ? (
                      <div className="px-5 py-4 space-y-3">
                        {d.title ? (
                          <p className="text-sm font-semibold text-zinc-700">
                            &ldquo;{d.title}&rdquo;
                          </p>
                        ) : null}

                        {d.message ? (
                          <p className="text-sm text-zinc-600 italic border-l-2 border-zinc-200 pl-3">
                            {d.message}
                          </p>
                        ) : null}

                        {d.email ? (
                          <p className="text-sm text-zinc-600">{d.email}</p>
                        ) : null}

                        {(d.status || d.severity) ? (
                          <div className="flex flex-wrap gap-2">
                            {d.status ? (
                              <Badge variant="status" value={d.status} />
                            ) : null}
                            {d.severity ? (
                              <Badge variant="severity" value={d.severity} />
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {page < totalPages && filtered.length > 0 && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                size="md"
                onClick={loadMore}
                loading={isLoadingMore}
              >
                {isLoadingMore ? "Loading..." : "Load more activity"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
