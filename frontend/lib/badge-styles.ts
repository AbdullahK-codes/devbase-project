/**
 * Central registry of color/style mappings for the dashboard.
 *
 * One source of truth for the "temperature" system used across the UI:
 * the only chromatic signal in the dashboard is severity, so every
 * severity-colored element pulls from this file.
 */

export type SeverityTone = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type StatusTone = "OPEN" | "INVESTIGATING" | "FIXED" | "CLOSED";
export type RoleTone = "ADMIN" | "TEAM_LEAD" | "DEVELOPER";
export type ActionTone = "CREATE" | "UPDATE" | "DELETE" | "LOGIN" | "LOGOUT" | "INVITE" | "ACCEPT_INVITE" | "DELETE_ACCOUNT";

export type ToneName = "neutral" | "info" | "success" | "warning" | "danger" | "accent" | "muted";

export interface ToneClasses {
  /** Background class for the surface (soft fill). */
  surface: string;
  /** Text class for the label inside. */
  text: string;
  /** Border/ring class (a single 1px ring on soft surfaces). */
  ring: string;
  /** Solid class for strong backgrounds (e.g. badges on dark cards). */
  solid: string;
}

/**
 * Returns the temperature palette tokens for a given severity.
 * Order: COOL → HOT.
 */
export function severityTone(severity: string | undefined | null): ToneClasses {
  switch (severity?.toUpperCase()) {
    case "CRITICAL":
      return {
        surface: "bg-red-50",
        text: "text-red-700",
        ring: "ring-red-600/20",
        solid: "bg-red-600 text-white",
      };
    case "HIGH":
      return {
        surface: "bg-orange-50",
        text: "text-orange-700",
        ring: "ring-orange-600/20",
        solid: "bg-orange-600 text-white",
      };
    case "MEDIUM":
      return {
        surface: "bg-amber-50",
        text: "text-amber-700",
        ring: "ring-amber-600/20",
        solid: "bg-amber-500 text-white",
      };
    case "LOW":
      return {
        surface: "bg-emerald-50",
        text: "text-emerald-700",
        ring: "ring-emerald-600/20",
        solid: "bg-emerald-600 text-white",
      };
    default:
      return {
        surface: "bg-zinc-50",
        text: "text-zinc-700",
        ring: "ring-zinc-600/20",
        solid: "bg-zinc-600 text-white",
      };
  }
}

/**
 * Status chips: keep chromatic weight low; only the "live" states
 * (OPEN / INVESTIGATING) carry any color, the rest stay neutral.
 */
export function statusTone(status: string | undefined | null): ToneClasses {
  switch (status?.toUpperCase()) {
    case "OPEN":
      return {
        surface: "bg-blue-50",
        text: "text-blue-700",
        ring: "ring-blue-600/20",
        solid: "bg-blue-600 text-white",
      };
    case "INVESTIGATING":
      return {
        surface: "bg-violet-50",
        text: "text-violet-700",
        ring: "ring-violet-600/20",
        solid: "bg-violet-600 text-white",
      };
    case "FIXED":
      return {
        surface: "bg-emerald-50",
        text: "text-emerald-700",
        ring: "ring-emerald-600/20",
        solid: "bg-emerald-600 text-white",
      };
    case "CLOSED":
      return {
        surface: "bg-zinc-100",
        text: "text-zinc-600",
        ring: "ring-zinc-500/20",
        solid: "bg-zinc-700 text-white",
      };
    default:
      return {
        surface: "bg-zinc-50",
        text: "text-zinc-700",
        ring: "ring-zinc-600/20",
        solid: "bg-zinc-600 text-white",
      };
  }
}

/**
 * Roles get a single muted chip treatment. ADMIN is the only one with
 * a touch of color so the workspace owner is visually identifiable.
 */
export function roleTone(role: string | undefined | null): ToneClasses {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return {
        surface: "bg-violet-50",
        text: "text-violet-700",
        ring: "ring-violet-600/20",
        solid: "bg-violet-600 text-white",
      };
    case "TEAM_LEAD":
      return {
        surface: "bg-zinc-900/[0.04]",
        text: "text-zinc-900",
        ring: "ring-zinc-900/10",
        solid: "bg-zinc-900 text-white",
      };
    case "DEVELOPER":
      return {
        surface: "bg-zinc-100",
        text: "text-zinc-700",
        ring: "ring-zinc-500/15",
        solid: "bg-zinc-700 text-white",
      };
    default:
      return {
        surface: "bg-zinc-50",
        text: "text-zinc-700",
        ring: "ring-zinc-600/20",
        solid: "bg-zinc-600 text-white",
      };
  }
}

/**
 * Activity log action dots. We use cool-to-warm color progression so the
 * eye reads timeline events at a glance without reading every word.
 */
export function actionTone(action: string | undefined | null): ToneClasses & { dot: string; label: string } {
  switch (action?.toUpperCase()) {
    case "CREATE":
      return {
        dot: "bg-blue-500",
        surface: "bg-blue-50",
        text: "text-blue-700",
        ring: "ring-blue-600/20",
        solid: "bg-blue-600 text-white",
        label: "created",
      };
    case "UPDATE":
      return {
        dot: "bg-amber-500",
        surface: "bg-amber-50",
        text: "text-amber-700",
        ring: "ring-amber-600/20",
        solid: "bg-amber-500 text-white",
        label: "updated",
      };
    case "DELETE":
      return {
        dot: "bg-red-500",
        surface: "bg-red-50",
        text: "text-red-700",
        ring: "ring-red-600/20",
        solid: "bg-red-600 text-white",
        label: "deleted",
      };
    case "LOGIN":
      return {
        dot: "bg-emerald-500",
        surface: "bg-emerald-50",
        text: "text-emerald-700",
        ring: "ring-emerald-600/20",
        solid: "bg-emerald-600 text-white",
        label: "signed in",
      };
    case "LOGOUT":
      return {
        dot: "bg-zinc-400",
        surface: "bg-zinc-50",
        text: "text-zinc-700",
        ring: "ring-zinc-600/20",
        solid: "bg-zinc-600 text-white",
        label: "signed out",
      };
    case "INVITE":
      return {
        dot: "bg-violet-500",
        surface: "bg-violet-50",
        text: "text-violet-700",
        ring: "ring-violet-600/20",
        solid: "bg-violet-600 text-white",
        label: "invited",
      };
    case "ACCEPT_INVITE":
      return {
        dot: "bg-teal-500",
        surface: "bg-teal-50",
        text: "text-teal-700",
        ring: "ring-teal-600/20",
        solid: "bg-teal-600 text-white",
        label: "joined",
      };
    case "DELETE_ACCOUNT":
      return {
        dot: "bg-zinc-700",
        surface: "bg-zinc-100",
        text: "text-zinc-700",
        ring: "ring-zinc-500/20",
        solid: "bg-zinc-800 text-white",
        label: "deleted account",
      };
    default:
      return {
        dot: "bg-zinc-400",
        surface: "bg-zinc-50",
        text: "text-zinc-700",
        ring: "ring-zinc-600/20",
        solid: "bg-zinc-600 text-white",
        label: (action || "modified").toLowerCase(),
      };
  }
}

/**
 * Human-readable label for resource types in activity messages.
 * Mirrors the helper previously inlined in activity/page.tsx.
 */
export function formatResourceType(type: string | undefined | null): string {
  if (!type) return "a resource";
  switch (type.toUpperCase()) {
    case "ARTICLE":
      return "a knowledge base article";
    case "INCIDENT":
      return "an incident";
    case "USER":
      return "a team member profile";
    case "ORGANIZATION":
      return "organization settings";
    case "INVITATION":
      return "an invitation";
    case "COMMENT":
      return "a comment";
    default:
      return `a ${type.toLowerCase()}`;
  }
}
