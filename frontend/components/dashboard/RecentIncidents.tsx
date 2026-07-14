"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { timeAgo } from "@/lib/utils";
import { severityTone } from "@/lib/badge-styles";

export interface RecentIncident {
  id?: string;
  _id?: string;
  title: string;
  severity: string;
  status: string;
  createdAt: string;
}

interface RecentIncidentsProps {
  incidents: RecentIncident[];
}

const checkIcon = (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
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

export function RecentIncidents({ incidents }: RecentIncidentsProps) {
  return (
    <Card padded={false}>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4 px-6 pt-6 pb-5 border-b border-zinc-100">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight text-zinc-900">
            Recent Incidents
          </h2>
          <p className="text-sm text-zinc-500 mt-1 leading-relaxed">
            The latest issues reported by your team.
          </p>
        </div>
        <Link
          href="/incidents"
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors shrink-0 self-start sm:self-auto"
        >
          View all
          {arrowIcon}
        </Link>
      </div>

      {incidents.length === 0 ? (
        <EmptyState
          tone="success"
          icon={checkIcon}
          title="No active incidents"
          description="Your systems are running perfectly. Great job!"
        />
      ) : (
        <ul className="divide-y divide-zinc-100">
          {incidents.map((incident) => {
            const id = incident._id || incident.id || "";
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
                      pulse={incident.status === "OPEN"}
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
