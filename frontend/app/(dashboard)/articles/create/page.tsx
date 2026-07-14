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

export default function CreateArticlePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    categoryString: "",
    tagString: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const payload = {
        title: formData.title,
        content: formData.content,
        categories: formData.categoryString
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        tags: formData.tagString
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      await fetchAPI("/articles", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      router.refresh();
      router.push("/articles");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish article.");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Link
        href="/articles"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
      >
        {backIcon} Knowledge base
      </Link>

      <PageHeader
        eyebrow="Workspace"
        title="New article"
        description="Draft a new guide or playbook for your team. Markdown is supported in the content."
      />

      <Card padded={false}>
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
          <CardHeader
            eyebrow="Draft"
            title="Article details"
            description="Fill in the basics, then write the body. You can edit any of it later."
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
              placeholder="e.g., How to deploy to production"
              className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="categoryString"
                className="block text-sm font-semibold text-zinc-700 mb-1.5"
              >
                Categories
              </label>
              <input
                id="categoryString"
                name="categoryString"
                type="text"
                value={formData.categoryString}
                onChange={handleChange}
                placeholder="Backend, DevOps"
                className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
              />
              <p className="mt-1.5 text-xs text-zinc-500">
                Comma-separated. Used for filtering in the library.
              </p>
            </div>
            <div>
              <label
                htmlFor="tagString"
                className="block text-sm font-semibold text-zinc-700 mb-1.5"
              >
                Tags
              </label>
              <input
                id="tagString"
                name="tagString"
                type="text"
                value={formData.tagString}
                onChange={handleChange}
                placeholder="redis, caching, speed"
                className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
              />
              <p className="mt-1.5 text-xs text-zinc-500">
                Comma-separated. Shown below the article for quick reference.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="content"
              className="block text-sm font-semibold text-zinc-700 mb-1.5"
            >
              Content
            </label>
            <textarea
              id="content"
              name="content"
              required
              rows={14}
              value={formData.content}
              onChange={handleChange}
              placeholder="Write your documentation here…"
              className="block w-full px-4 py-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow font-mono resize-y"
            />
          </div>

          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-zinc-100">
            <Link
              href="/articles"
              className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold text-zinc-700 hover:text-zinc-900 transition-colors"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isLoading}
              disabled={!formData.title || !formData.content}
              leftIcon={!isLoading ? plusIcon : undefined}
            >
              {isLoading ? "Publishing" : "Publish article"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
