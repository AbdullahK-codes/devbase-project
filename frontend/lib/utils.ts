// Utility functions for common tasks

/**
 * Combines classNames using clsx-like functionality
 */
export function classNames(
  ...classes: (string | undefined | null | false)[]
): string {
  return classes
    .filter((c) => typeof c === "string")
    .join(" ")
    .trim();
}

/**
 * Merges Tailwind CSS classes
 */
export function mergeClasses(
  ...classes: (string | undefined | null | false)[]
): string {
  return classNames(...classes);
}

/**
 * Formats a date to a readable string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Truncates text to a specific length
 */
export function truncate(text: string, length: number): string {
  return text.length > length ? text.slice(0, length) + "..." : text;
}

export function formatTime(dateString: string | undefined): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function timeAgo(dateString: string | undefined): string {
  if (!dateString) return "Unknown time";

  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.round((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "min" : "mins"} ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;

  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;

  const months = Math.round(days / 30);
  if (months < 12) return `${months} ${months === 1 ? "month" : "months"} ago`;

  const years = Math.round(days / 365);
  return `${years} ${years === 1 ? "year" : "years"} ago`;
}
