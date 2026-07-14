"use client";

import { useEffect, useState, type FormEvent } from "react";
import { User } from "@/types";
import { fetchAPI } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { useUser } from "@/components/dashboard/UserContext";

type InviteStatus = { type: "success" | "error"; text: string } | null;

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
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

const trashIcon = (
  <svg
    className="w-[18px] h-[18px]"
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

const userPlusIcon = (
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
      d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
    />
  </svg>
);

const teamIcon = (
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
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
    />
  </svg>
);

function OrganizationSkeleton() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <Skeleton width="6rem" height="0.75rem" className="mb-3" />
        <Skeleton width="50%" height="2.5rem" />
        <div className="mt-3 max-w-xl">
          <SkeletonText lines={1} />
        </div>
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6">
        <Skeleton width="40%" height="1.25rem" className="mb-6" />
        <div className="flex flex-col sm:flex-row gap-3">
          <Skeleton width="100%" height="2.5rem" />
          <Skeleton width="14rem" height="2.5rem" />
          <Skeleton width="8rem" height="2.5rem" />
        </div>
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card">
        <div className="px-6 py-5 border-b border-zinc-100">
          <Skeleton width="12rem" height="1.25rem" />
        </div>
        <div className="divide-y divide-zinc-100">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-6 py-4">
              <Skeleton width="2.5rem" height="2.5rem" circle />
              <div className="flex-1">
                <Skeleton width="40%" height="0.9rem" />
                <Skeleton width="30%" height="0.7rem" className="mt-2" />
              </div>
              <Skeleton width="6rem" height="1.5rem" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function OrganizationPage() {
  const { user: currentUser } = useUser();
  const [team, setTeam] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("DEVELOPER");
  const [isInviting, setIsInviting] = useState(false);
  const [inviteStatus, setInviteStatus] = useState<InviteStatus>(null);

  useEffect(() => {
    let cancelled = false;
    const loadData = async () => {
      try {
        setIsLoading(true);
        const teamResponse = await fetchAPI("/organization/team");
        const teamList: User[] = Array.isArray(teamResponse)
          ? (teamResponse as User[])
          : (teamResponse.team ?? []);
        if (!cancelled) setTeam(teamList);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load organization team.",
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
  }, []);

  const handleInvite = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inviteEmail) return;
    setIsInviting(true);
    setInviteStatus(null);
    try {
      await fetchAPI("/organization/invite", {
        method: "POST",
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      setInviteStatus({
        type: "success",
        text: `Invitation sent to ${inviteEmail}.`,
      });
      setInviteEmail("");
      setInviteRole("DEVELOPER");
    } catch (err) {
      setInviteStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to send invitation.",
      });
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemove = async (userId: string, userName: string) => {
    if (
      !window.confirm(
        `Remove ${userName} from this workspace? They will lose access immediately.`,
      )
    ) {
      return;
    }
    try {
      await fetchAPI(`/organization/team/${userId}`, { method: "DELETE" });
      setTeam(team.filter((m) => (m.id || m._id) !== userId));
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Failed to remove user.",
      );
    }
  };

  if (isLoading) return <OrganizationSkeleton />;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Workspace"
        title="Organization"
        description="Manage your team members, roles, and access permissions."
        actions={
          <span className="inline-flex items-center gap-2 h-10 px-3 rounded-xl bg-zinc-100 text-zinc-700 text-sm font-semibold">
            {teamIcon}
            {team.length} {team.length === 1 ? "member" : "members"}
          </span>
        }
      />

      {error ? (
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card p-8">
          <h3 className="text-base font-bold text-zinc-900">
            Could not load the team
          </h3>
          <p className="text-sm text-zinc-500 mt-1">{error}</p>
        </div>
      ) : null}

      <Card padded={false}>
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
          <CardHeader
            eyebrow="Invitations"
            title="Invite a new member"
            description="Send an email invitation to add someone to your workspace."
            actions={userPlusIcon}
            className="border-b-0 pb-0 mb-0"
          />
        </div>

        <form
          onSubmit={handleInvite}
          className="px-6 py-5 flex flex-col sm:flex-row gap-3"
        >
          <div className="flex-1 min-w-0">
            <label htmlFor="invite-email" className="sr-only">
              Email address
            </label>
            <input
              id="invite-email"
              type="email"
              placeholder="colleague@company.com"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
            />
          </div>
          <div className="relative w-full sm:w-48">
            <label htmlFor="invite-role" className="sr-only">
              Role
            </label>
            <select
              id="invite-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="block w-full h-10 pl-4 pr-10 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 appearance-none cursor-pointer focus:ring-zinc-400 outline-none transition-shadow"
            >
              <option value="DEVELOPER">Developer</option>
              <option value="TEAM_LEAD">Team Lead</option>
              <option value="ADMIN">Admin</option>
            </select>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
              {chevronIcon}
            </span>
          </div>
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isInviting}
            disabled={!inviteEmail}
            leftIcon={!isInviting ? sendIcon : undefined}
            className="sm:w-auto"
          >
            {isInviting ? "Sending" : "Send invite"}
          </Button>
        </form>

        {inviteStatus ? (
          <div
            className={[
              "mx-6 mb-6 px-4 py-3 rounded-xl text-sm font-medium border",
              inviteStatus.type === "success"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200",
            ].join(" ")}
            role="status"
          >
            {inviteStatus.text}
          </div>
        ) : null}
      </Card>

      <Card padded={false}>
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
          <CardHeader
            eyebrow="Roster"
            title="Active members"
            description="Everyone with access to this workspace right now."
            className="border-b-0 pb-0 mb-0"
          />
        </div>

        {team.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-zinc-500">
            No team members yet. Send the first invitation above.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {team.map((member) => {
              const memberId = member.id || member._id || "";
              const isYou = memberId === (currentUser?.id || currentUser?._id);
              const isAdmin = member.role === "ADMIN";
              const canRemove = !isAdmin && !isYou;
              return (
                <li
                  key={memberId}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-zinc-50 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <Avatar name={member.name} size="md" seed={memberId} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="font-semibold text-zinc-900 truncate">
                          {member.name}
                        </p>
                        {isYou ? (
                          <Badge variant="neutral">You</Badge>
                        ) : null}
                      </div>
                      <p className="text-sm text-zinc-500 truncate">
                        {member.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                    <Badge variant="role" value={member.role} />
                    {canRemove ? (
                      <button
                        type="button"
                        onClick={() => handleRemove(memberId, member.name)}
                        title={`Remove ${member.name}`}
                        aria-label={`Remove ${member.name}`}
                        className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-zinc-400 bg-zinc-50 hover:bg-red-50 hover:text-red-600 ring-1 ring-inset ring-zinc-200 hover:ring-red-200 transition-colors"
                      >
                        {trashIcon}
                      </button>
                    ) : (
                      <span className="inline-block h-9 w-9" aria-hidden="true" />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
