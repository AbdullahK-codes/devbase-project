"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchAPI } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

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

const SEVERITY_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "OPEN", label: "Open" },
  { value: "INVESTIGATING", label: "Investigating" },
  { value: "FIXED", label: "Fixed" },
  { value: "CLOSED", label: "Closed" },
];

export default function CreateIncidentPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    severity: "MEDIUM",
    status: "OPEN",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      await fetchAPI("/incidents", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      router.refresh();
      router.push("/incidents");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create incident. Please try again.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <Link
        href="/incidents"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
      >
        {backIcon} Incidents
      </Link>

      <PageHeader
        eyebrow="Workspace"
        title="Report an incident"
        description="Document what happened, how to reproduce it, and how severe it is. Your team will be notified."
      />

      <Card padded={false}>
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
          <CardHeader
            eyebrow="New entry"
            title="Incident details"
            description="All fields are required unless marked otherwise."
            className="border-b-0 pb-0 mb-0"
          />
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {error ? (
            <div className="px-4 py-3 rounded-xl text-sm font-medium border bg-red-50 text-red-700 border-red-200">
              {error}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-zinc-700 mb-1.5"
            >
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Database timeout on production"
              className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="severity"
                className="block text-sm font-semibold text-zinc-700 mb-1.5"
              >
                Severity
              </label>
              <div className="relative">
                <select
                  id="severity"
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  className="block w-full h-10 pl-4 pr-10 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 appearance-none cursor-pointer focus:ring-zinc-400 outline-none transition-shadow"
                >
                  {SEVERITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                  {chevronIcon}
                </span>
              </div>
            </div>
            <div>
              <label
                htmlFor="status"
                className="block text-sm font-semibold text-zinc-700 mb-1.5"
              >
                Initial status
              </label>
              <div className="relative">
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="block w-full h-10 pl-4 pr-10 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 appearance-none cursor-pointer focus:ring-zinc-400 outline-none transition-shadow"
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                  {chevronIcon}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-zinc-700 mb-1.5"
            >
              Description & steps to reproduce
            </label>
            <textarea
              id="description"
              name="description"
              rows={6}
              required
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what happened, error codes, and how to reproduce…"
              className="block w-full px-4 py-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow resize-y"
            />
          </div>

          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-zinc-100">
            <Link
              href="/incidents"
              className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold text-zinc-700 hover:text-zinc-900 transition-colors"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isSubmitting}
              disabled={!formData.title || !formData.description}
              leftIcon={!isSubmitting ? alertIcon : undefined}
            >
              {isSubmitting ? "Reporting" : "Report incident"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
