"use client";

import { use, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { fetchAPI } from "@/lib/api";
import { connectSocket } from "@/lib/socket";
import { Incident } from "@/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { timeAgo } from "@/lib/utils";

interface Comment {
  _id: string;
  content: string;
  createdBy: { name: string; email: string };
  createdAt: string;
}

const backIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const sendIcon = (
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
      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
    />
  </svg>
);

const messageIcon = (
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
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
    />
  </svg>
);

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

const chevronIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);

function IncidentDetailSkeleton() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Skeleton width="6rem" height="0.75rem" className="mb-3" />
        <Skeleton width="60%" height="2.5rem" />
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card">
        <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between gap-3">
          <Skeleton width="10rem" height="1.25rem" />
          <Skeleton width="8rem" height="2rem" />
        </div>
        <div className="px-6 py-5">
          <SkeletonText lines={4} />
        </div>
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6">
        <Skeleton width="8rem" height="1.25rem" className="mb-5" />
        <div className="space-y-5">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton width="2rem" height="2rem" circle />
              <div className="flex-1">
                <Skeleton width="30%" height="0.8rem" />
                <Skeleton width="100%" height="0.7rem" className="mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function IncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: incidentId } = use(params);

  const [incident, setIncident] = useState<Incident | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await fetchAPI(`/incidents/${incidentId}`);
        if (cancelled) return;
        setIncident((data.incident ?? data) as Incident);
        setComments((data.comments ?? []) as Comment[]);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load incident details.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadData();
    return () => {
      cancelled = true;
    };
  }, [incidentId]);

  useEffect(() => {
    const socket = connectSocket();
    const handler = (data: { incidentId: string; comment: Comment }) => {
      if (data.incidentId === incidentId) {
        setComments((prev) =>
          prev.some((c) => c._id === data.comment._id)
            ? prev
            : [...prev, data.comment],
        );
      }
    };
    socket.on("comment:new", handler);
    return () => {
      socket.off("comment:new", handler);
    };
  }, [incidentId]);

  const handleStatusChange = async (newStatus: string) => {
    if (!incident) return;
    const targetId = incident.id || incident._id || incidentId;
    setIncident({ ...incident, status: newStatus as Incident["status"] });
    try {
      await fetchAPI(`/incidents/${targetId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleAddComment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newComment.trim() || !incident) return;
    const targetId = incident.id || incident._id || incidentId;
    setIsPosting(true);
    try {
      const response = await fetchAPI(`/incidents/${targetId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: newComment }),
      });
      const saved = (response.comment ?? response) as Comment;
      setComments((prev) =>
        prev.some((c) => c._id === saved._id) ? prev : [...prev, saved],
      );
      setNewComment("");
    } catch (err) {
      console.error("Failed to add comment:", err);
    } finally {
      setIsPosting(false);
    }
  };

  if (isLoading) return <IncidentDetailSkeleton />;

  if (error || !incident) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card p-8">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              {alertIcon}
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900">
                {error ? "Could not load incident" : "Incident not found"}
              </h3>
              {error ? (
                <p className="text-sm text-zinc-500 mt-1">{error}</p>
              ) : (
                <Link
                  href="/incidents"
                  className="text-sm text-zinc-500 hover:text-zinc-900 mt-1 inline-flex items-center gap-1"
                >
                  {backIcon} Back to incidents
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const reporterDisplay = (incident as Incident & { createdBy?: { name?: string } })
    .createdBy?.name;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link
          href="/incidents"
          className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900 transition-colors"
        >
          {backIcon} Incidents
        </Link>
        <span className="text-zinc-300">/</span>
        <span className="font-mono text-xs text-zinc-400">
          #{(incident.id || incident._id || "").slice(-6)}
        </span>
      </div>

      <PageHeader
        eyebrow={
          incident.createdAt
            ? `Reported ${new Date(incident.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}`
            : "Incident"
        }
        title={incident.title}
        description={incident.description ? undefined : undefined}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="severity" value={incident.severity} />
            <div className="relative">
              <select
                value={incident.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                aria-label="Change status"
                className="h-9 pl-3 pr-9 bg-white ring-1 ring-inset ring-zinc-200 rounded-lg text-xs font-bold uppercase tracking-wider text-zinc-700 appearance-none cursor-pointer hover:ring-zinc-300 focus:ring-zinc-400 outline-none transition-shadow"
              >
                <option value="OPEN">Open</option>
                <option value="INVESTIGATING">Investigating</option>
                <option value="FIXED">Fixed</option>
                <option value="CLOSED">Closed</option>
              </select>
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                {chevronIcon}
              </span>
            </div>
          </div>
        }
      />

      <Card padded={false}>
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
          <CardHeader
            eyebrow="Details"
            title="Description"
            description={
              reporterDisplay ? `Reported by ${reporterDisplay}` : undefined
            }
            className="border-b-0 pb-0 mb-0"
          />
        </div>
        <div className="px-6 py-5">
          {incident.description ? (
            <p className="text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed">
              {incident.description}
            </p>
          ) : (
            <p className="text-sm text-zinc-500 italic">No description provided.</p>
          )}
        </div>
      </Card>

      <Card padded={false}>
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
          <CardHeader
            eyebrow={`${comments.length} ${comments.length === 1 ? "entry" : "entries"}`}
            title="Activity & Comments"
            description="Updates from your team, newest at the bottom."
            className="border-b-0 pb-0 mb-0"
          />
        </div>

        {comments.length === 0 ? (
          <EmptyState
            tone="neutral"
            icon={messageIcon}
            title="No comments yet"
            description="Be the first to add context, a workaround, or a fix."
          />
        ) : (
          <ul className="divide-y divide-zinc-100">
            {comments.map((comment) => {
              const author = comment.createdBy?.name || "Unknown user";
              return (
                <li key={comment._id} className="px-6 py-4 flex items-start gap-3">
                  <Avatar name={author} size="sm" seed={comment._id} />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="font-semibold text-zinc-900">{author}</p>
                      <time
                        dateTime={comment.createdAt}
                        className="text-xs text-zinc-500 tabular-nums"
                      >
                        {timeAgo(comment.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1.5 text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <form
          onSubmit={handleAddComment}
          className="px-6 py-4 border-t border-zinc-100 flex items-start gap-3"
        >
          <div className="flex-1 min-w-0">
            <label htmlFor="new-comment" className="sr-only">
              Add a comment
            </label>
            <textarea
              id="new-comment"
              rows={2}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add an update, workaround, or next step…"
              className="block w-full px-4 py-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow resize-y"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isPosting}
            disabled={!newComment.trim()}
            leftIcon={!isPosting ? sendIcon : undefined}
            className="shrink-0"
          >
            {isPosting ? "Posting" : "Post"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
