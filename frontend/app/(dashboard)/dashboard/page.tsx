"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { fetchAPI } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { Greeting } from "@/components/dashboard/Greeting";
import { PulseTiles } from "@/components/dashboard/PulseTiles";
import { RecentIncidents, type RecentIncident } from "@/components/dashboard/RecentIncidents";
import { AiSummaryCard } from "@/components/dashboard/AiSummaryCard";

interface DashboardStats {
  openIncidents: number;
  activeUsers: number;
  recentArticlesCount: number;
  criticalIncidents: number;
}

interface DashboardData {
  stats: DashboardStats;
  recentIncidents: RecentIncident[];
}

const reportIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M5 19h14a2 2 0 001.84-2.75L13.74 4a2 2 0 00-3.48 0L3.16 16.25A2 2 0 005 19z" />
  </svg>
);

const articleIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);

function DashboardSkeleton() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <Skeleton width="8rem" height="0.75rem" className="mb-3" />
        <Skeleton width="60%" height="2.5rem" />
        <div className="mt-4 max-w-xl">
          <SkeletonText lines={1} />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6"
          >
            <Skeleton width="6rem" height="0.65rem" className="mb-4" />
            <Skeleton width="3rem" height="2rem" />
            <Skeleton width="100%" height="0.4rem" className="mt-6" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6">
        <Skeleton width="10rem" height="1.25rem" className="mb-6" />
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton width="2.5rem" height="2.5rem" circle />
              <div className="flex-1">
                <Skeleton width="60%" height="0.9rem" />
                <Skeleton width="30%" height="0.7rem" className="mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6">
        <Skeleton width="8rem" height="1rem" className="mb-4" />
        <div className="space-y-3">
          <Skeleton width="100%" height="0.65rem" />
          <Skeleton width="90%" height="0.65rem" />
          <Skeleton width="75%" height="0.65rem" />
        </div>
      </div>
    </div>
  );
}

function DashboardError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card p-8">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            {reportIcon}
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900">
              Could not load the dashboard
            </h3>
            <p className="text-sm text-zinc-500 mt-1">{message}</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="mt-4 inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl text-white bg-zinc-900 hover:bg-zinc-800 transition-colors"
              >
                Retry
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cancelledRef = useRef(false);

  const loadDashboard = useCallback(async () => {
    cancelledRef.current = false;
    try {
      setIsLoading(true);
      setError(null);
      const result = await fetchAPI("/dashboard-stats");
      if (!cancelledRef.current) setData(result as DashboardData);
    } catch (err) {
      if (!cancelledRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard data",
        );
      }
    } finally {
      if (!cancelledRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    return () => {
      cancelledRef.current = true;
    };
  }, [loadDashboard]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <DashboardError
        message={error ?? "No data returned"}
        onRetry={loadDashboard}
      />
    );
  }

  const { stats, recentIncidents } = data;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <Greeting />
        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:shrink-0">
          <Link href="/incidents">
            <Button variant="outline" size="md" leftIcon={reportIcon}>
              Report incident
            </Button>
          </Link>
          <Link href="/articles">
            <Button variant="primary" size="md" leftIcon={articleIcon}>
              New article
            </Button>
          </Link>
        </div>
      </div>

      <PulseTiles
        openIncidents={stats.openIncidents}
        activeUsers={stats.activeUsers}
        recentArticlesCount={stats.recentArticlesCount}
        criticalIncidents={stats.criticalIncidents}
      />

      <AiSummaryCard />

      <RecentIncidents incidents={recentIncidents.slice(0, 5)} />
    </div>
  );
}
