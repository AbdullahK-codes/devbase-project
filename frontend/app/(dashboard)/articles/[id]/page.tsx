import Link from "next/link";
import { cookies } from "next/headers";
import { fetchAPI } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import ArticleActions from "@/components/articles/ArticleActions";

interface ArticleAuthor {
  name?: string;
  email?: string;
}

interface Article {
  id?: string;
  _id?: string;
  title: string;
  content: string;
  tags: string[];
  categories: string[];
  createdAt: string;
  createdBy?: ArticleAuthor;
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

const tagIcon = (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
    />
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

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("better-auth.session_token")?.value;

  let article: Article | null = null;
  try {
    const response = await fetchAPI(`/articles/${id}`, {
      headers: token ? { Cookie: `better-auth.session_token=${token}` } : undefined,
    });
    article = response.article ?? null;
  } catch {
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
              <p className="text-sm text-zinc-500 mt-1">
                The link might be invalid, or you might not have access to this
                organization&apos;s data.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-8 text-center">
          <h3 className="text-base font-bold text-zinc-900">Article not found</h3>
          <p className="text-sm text-zinc-500 mt-1">
            This article may have been deleted.
          </p>
        </div>
      </div>
    );
  }

  const articleId = article.id || article._id || id;
  const authorName = article.createdBy?.name || "Unknown author";
  const createdAtLabel = new Date(article.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <Link
        href="/articles"
        className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 transition-colors"
      >
        {backIcon} Knowledge base
      </Link>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          {article.categories?.length ? (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {article.categories.map((c) => (
                <Badge key={c} variant="neutral">
                  {c}
                </Badge>
              ))}
            </div>
          ) : null}
          <h1
            className="text-display text-zinc-900"
            style={{ fontSize: "clamp(2rem, 3.5vw, 2.75rem)" }}
          >
            {article.title}
          </h1>
        </div>
        <div className="shrink-0">
          <ArticleActions articleId={articleId} />
        </div>
      </div>

      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center gap-3 bg-zinc-50/30">
          <Avatar name={authorName} size="sm" seed={articleId} />
          <div className="min-w-0">
            <p className="text-sm text-zinc-700">
              Written by{" "}
              <span className="font-semibold text-zinc-900">{authorName}</span>
            </p>
            <time
              dateTime={article.createdAt}
              className="text-xs text-zinc-500 tabular-nums"
            >
              {createdAtLabel}
            </time>
          </div>
        </div>

        <div className="px-6 sm:px-8 py-8 sm:py-10">
          <div className="prose prose-zinc max-w-none text-zinc-800 whitespace-pre-wrap leading-relaxed text-base">
            {article.content}
          </div>
        </div>

        {article.tags && article.tags.length > 0 ? (
          <div className="px-6 sm:px-8 py-5 border-t border-zinc-100 bg-zinc-50/30 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500">
              {tagIcon} Tags
            </span>
            <div className="flex flex-wrap gap-1.5">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-medium text-zinc-700 bg-white ring-1 ring-inset ring-zinc-200 px-2 py-0.5 rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
