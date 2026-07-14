"use client";

import { use, useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchAPI } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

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

const checkIcon = (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const alertIcon = (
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
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  </svg>
);

function EditArticleSkeleton() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Skeleton width="6rem" height="0.75rem" className="mb-3" />
        <Skeleton width="50%" height="2.5rem" />
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6">
        <Skeleton width="12rem" height="1.25rem" className="mb-5" />
        <div className="space-y-4">
          <Skeleton width="100%" height="2.5rem" />
          <Skeleton width="100%" height="2.5rem" />
          <Skeleton width="100%" height="14rem" />
        </div>
      </div>
    </div>
  );
}

export default function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    categoryString: "",
    tagString: "",
  });

  useEffect(() => {
    let cancelled = false;
    const loadArticle = async () => {
      try {
        const response = await fetchAPI(`/articles/${id}`);
        const article = response.article;
        if (cancelled || !article) return;
        setFormData({
          title: article.title ?? "",
          content: article.content ?? "",
          categoryString: Array.isArray(article.categories)
            ? article.categories.join(", ")
            : "",
          tagString: Array.isArray(article.tags)
            ? article.tags.join(", ")
            : "",
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load article. It may have been deleted.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    loadArticle();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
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
      await fetchAPI(`/articles/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      router.refresh();
      router.push(`/articles/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update article.");
      setIsSaving(false);
    }
  };

  if (isLoading) return <EditArticleSkeleton />;

  if (error && !formData.title) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card p-8">
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              {alertIcon}
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900">
                Could not load this article
              </h3>
              <p className="text-sm text-zinc-500 mt-1">{error}</p>
              <Link
                href="/articles"
                className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mt-3"
              >
                {backIcon} Back to articles
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Link
        href={`/articles/${id}`}
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
      >
        {backIcon} Back to article
      </Link>

      <PageHeader
        eyebrow="Workspace"
        title="Edit article"
        description="Update the content, categories, or tags. Changes save immediately."
      />

      <Card padded={false}>
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
          <CardHeader
            eyebrow="Editing"
            title="Article details"
            description="The original is preserved until you save."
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
                className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
              />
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
                className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
              />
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
              className="block w-full px-4 py-3 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow font-mono resize-y"
            />
          </div>

          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-zinc-100">
            <Link
              href={`/articles/${id}`}
              className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold text-zinc-700 hover:text-zinc-900 transition-colors"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isSaving}
              disabled={!formData.title || !formData.content}
              leftIcon={!isSaving ? checkIcon : undefined}
            >
              {isSaving ? "Saving" : "Save changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
