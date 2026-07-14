"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { fetchAPI } from "@/lib/api";
import { Button } from "@/components/ui/Button";

const editIcon = (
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
      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
    />
  </svg>
);

const trashIcon = (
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
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M9 7V4a2 2 0 012-2h2a2 2 0 012 2v3"
    />
  </svg>
);

export default function ArticleActions({ articleId }: { articleId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Delete this article? This cannot be undone.",
      )
    ) {
      return;
    }
    setIsDeleting(true);
    try {
      await fetchAPI(`/articles/${articleId}`, { method: "DELETE" });
      router.refresh();
      router.push("/articles");
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Failed to delete article. You might not have permission.",
      );
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Link href={`/articles/${articleId}/edit`}>
        <Button variant="outline" size="sm" leftIcon={editIcon}>
          Edit
        </Button>
      </Link>
      <Button
        type="button"
        variant="danger"
        size="sm"
        leftIcon={trashIcon}
        loading={isDeleting}
        onClick={handleDelete}
      >
        Delete
      </Button>
    </div>
  );
}
