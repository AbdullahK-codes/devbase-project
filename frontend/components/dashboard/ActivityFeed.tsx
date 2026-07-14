"use client";

import { useEffect, useState } from "react";
import { fetchAPI } from "@/lib/api";

// Tiny helper to format "Just now", "2 hours ago", etc.
const timeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days !== 1 ? "s" : ""} ago`;
};

// Helper to determine dot colors and text based on the action
const getActionStyling = (action: string) => {
  switch (action) {
    case "CREATE":
      return {
        dot: "bg-blue-500",
        glow: "shadow-blue-500/50",
        text: "created",
      };
    case "UPDATE":
      return {
        dot: "bg-amber-500",
        glow: "shadow-amber-500/50",
        text: "updated",
      };
    case "DELETE":
      return { dot: "bg-red-500", glow: "shadow-red-500/50", text: "deleted" };
    default:
      return {
        dot: "bg-zinc-500",
        glow: "shadow-zinc-500/50",
        text: action.toLowerCase(),
      };
  }
};

export default function ActivityFeed() {
  const [activities, setActivities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadActivities = async () => {
      try {
        const data = await fetchAPI("/activities");
        setActivities(data.activities);
      } catch (error) {
        console.error("Failed to load activities", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadActivities();
  }, []);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="w-px bg-zinc-800 ml-2" />
            <div className="h-24 w-full bg-zinc-900/50 rounded-2xl border border-white/5" />
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="p-8 text-center border border-white/5 bg-zinc-900/20 rounded-2xl">
        <p className="text-zinc-500 font-medium">No recent activity found.</p>
      </div>
    );
  }

  return (
    <div className="relative pl-3 space-y-8">
      {/* The continuous vertical line */}
      <div className="absolute top-4 bottom-0 left-[15px] w-[2px] bg-zinc-800/80 -z-10" />

      {activities.map((activity) => {
        const style = getActionStyling(activity.action);
        const userInitial = activity.userId?.name
          ? activity.userId.name[0]
          : "?";
        const userName = activity.userId?.name || "Unknown user";

        return (
          <div
            key={activity._id}
            className="relative flex items-start gap-5 group"
          >
            {/* Colored Status Dot */}
            <div className="mt-6 relative flex items-center justify-center">
              <div className="absolute w-8 h-8 rounded-full bg-zinc-950 border border-zinc-800/80" />
              <div
                className={`relative z-10 w-2.5 h-2.5 rounded-full ${style.dot} shadow-[0_0_8px_rgba(0,0,0,0)] group-hover:${style.glow} transition-shadow duration-300`}
              />
            </div>

            {/* The Main Card */}
            <div className="flex-1 bg-[#121214] border border-white/5 rounded-2xl p-4 sm:p-5 hover:bg-[#151518] transition-colors shadow-lg">
              {/* Header: User & Action */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono border border-white/10 ${
                      activity.action === "CREATE"
                        ? "bg-indigo-500/10 text-indigo-400"
                        : activity.action === "UPDATE"
                          ? "bg-amber-500/10 text-amber-400"
                          : activity.action === "DELETE"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {userInitial}
                  </div>
                  <p className="text-sm font-medium text-zinc-300">
                    <span className="font-bold text-white">{userName}</span>{" "}
                    {style.text} a {activity.resourceType.toLowerCase()}
                  </p>
                </div>
                <span className="text-xs font-medium text-zinc-500 shrink-0">
                  {timeAgo(activity.createdAt)}
                </span>
              </div>

              {/* Detail Box (The nested dark container) */}
              {activity.details && (
                <div className="mt-3 ml-11 bg-[#09090b] border border-white/5 rounded-xl p-4 shadow-inner">
                  {activity.details.title && (
                    <p className="text-sm font-mono text-zinc-300">
                      "{activity.details.title}"
                    </p>
                  )}
                  {activity.details.status && (
                    <div className="mt-2 inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20">
                      <span className="text-xs font-bold text-emerald-400">
                        Status changed to {activity.details.status}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
