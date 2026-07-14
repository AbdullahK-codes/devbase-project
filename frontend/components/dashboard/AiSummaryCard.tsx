"use client";

import { useState, useCallback, useRef } from "react";
import { fetchAPI } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

interface AiSummaryData {
  available: boolean;
  message?: string;
  summary?: string;
  incidentAnalysis?: string;
  activityHighlights?: string;
  recommendations?: string[];
  generatedAt?: string;
  meta?: {
    incidentCount: number;
    activityCount: number;
    model: string;
  };
}

const sparkleIcon = (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

const refreshIcon = (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
  </svg>
);

function SummarySkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton width="12rem" height="1rem" />
      <Skeleton width="100%" height="0.65rem" />
      <Skeleton width="90%" height="0.65rem" />
      <Skeleton width="75%" height="0.65rem" />
      <div className="pt-2">
        <Skeleton width="8rem" height="1rem" className="mb-3" />
        <Skeleton width="100%" height="0.65rem" />
        <Skeleton width="60%" height="0.65rem" />
      </div>
    </div>
  );
}

function SectionBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-zinc-900 mb-1.5 flex items-center gap-2">
        {label}
      </h4>
      <div className="text-sm text-zinc-600 leading-relaxed whitespace-pre-wrap">
        {children}
      </div>
    </div>
  );
}

export function AiSummaryCard() {
  const [data, setData] = useState<AiSummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const cancelledRef = useRef(false);

  const loadSummary = useCallback(async (refresh = false) => {
    cancelledRef.current = false;
    try {
      setIsLoading(true);
      setError(null);
      const qs = refresh ? "?refresh=true" : "";
      const result = await fetchAPI(`/ai/daily-summary${qs}`);
      if (!cancelledRef.current) setData(result as AiSummaryData);
    } catch (err) {
      if (!cancelledRef.current) {
        setError(err instanceof Error ? err.message : "Failed to load summary");
      }
    } finally {
      if (!cancelledRef.current) setIsLoading(false);
    }
  }, []);

  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const hasContent = data?.available;
  const idle = !isLoading && !error && !hasContent;

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            {sparkleIcon}
          </span>
          <div>
            <h3 className="text-base font-bold text-zinc-900">
              Daily Summary
            </h3>
            <p className="text-xs text-zinc-500">
              {formattedDate}
            </p>
          </div>
        </div>

        {data?.generatedAt && (
          <span className="text-[11px] text-zinc-400 hidden sm:inline self-center">
            {new Date(data.generatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
          </span>
        )}
      </div>

      <div className="mt-5 pt-5 border-t border-zinc-100">
        {idle ? (
          <div className="text-center py-2">
            <p className="text-sm text-zinc-500 mb-4">
              Get an AI-generated summary of today&apos;s incidents and activity.
            </p>
            <button
              onClick={() => loadSummary()}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors"
            >
              {sparkleIcon}
              Generate summary
            </button>
          </div>
        ) : isLoading ? (
          <SummarySkeleton />
        ) : error ? (
          <div className="text-sm text-zinc-500">
            <p>AI summary is temporarily unavailable.</p>
            <button
              onClick={() => loadSummary(true)}
              className="mt-2 text-sm font-semibold text-zinc-900 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : data && !data.available ? (
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">{data.message || "No activity to summarize today."}</p>
            <button
              onClick={() => loadSummary(true)}
              disabled={isLoading}
              className="h-7 w-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors disabled:opacity-40"
              title="Refresh"
            >
              {refreshIcon}
            </button>
          </div>
        ) : data ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-zinc-400">
                {data.meta?.incidentCount} incidents · {data.meta?.activityCount} activities
              </p>
              <button
                onClick={() => loadSummary(true)}
                disabled={isLoading}
                className="h-7 w-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors disabled:opacity-40"
                title="Regenerate"
              >
                {refreshIcon}
              </button>
            </div>
            <div className="space-y-4">
              <SectionBlock label="Executive Summary">
                {data.summary}
              </SectionBlock>
              <SectionBlock label="Incident Analysis">
                {data.incidentAnalysis}
              </SectionBlock>
              <SectionBlock label="Activity Highlights">
                {data.activityHighlights}
              </SectionBlock>
              {data.recommendations && data.recommendations.length > 0 && (
                <SectionBlock label="Recommendations">
                  <ul className="list-disc list-inside space-y-1">
                    {data.recommendations.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </SectionBlock>
              )}
            </div>
          </>
        ) : null}
      </div>
    </Card>
  );
}
