"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { fetchAPI } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";
import { useUser } from "@/components/dashboard/UserContext";
import { TwoFactorSetupModal } from "@/components/dashboard/TwoFactorSetupModal";

type TabId = "profile" | "password" | "security" | "workspace" | "danger";

type Notice = { type: "success" | "error"; text: string } | null;

const userIcon = (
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
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

const lockIcon = (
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
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    />
  </svg>
);

const workspaceIcon = (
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
      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
    />
  </svg>
);

const shieldIcon = (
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
      d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
    />
  </svg>
);

const dangerIcon = (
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
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  </svg>
);

const checkIcon = (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.5}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const xIcon = (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2.5}
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const TABS: { id: TabId; label: string; danger?: boolean }[] = [
  { id: "profile", label: "Profile" },
  { id: "password", label: "Password" },
  { id: "security", label: "Security" },
  { id: "workspace", label: "Workspace" },
  { id: "danger", label: "Danger Zone", danger: true },
];

function SettingsSkeleton() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <Skeleton width="6rem" height="0.75rem" className="mb-3" />
        <Skeleton width="50%" height="2.5rem" />
        <div className="mt-3 max-w-xl">
          <SkeletonText lines={1} />
        </div>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} width="6rem" height="2rem" />
        ))}
      </div>
      <div className="rounded-2xl bg-white ring-1 ring-inset ring-zinc-200/80 shadow-card p-6">
        <Skeleton width="12rem" height="1.25rem" className="mb-6" />
        <div className="space-y-4">
          <Skeleton width="100%" height="2.5rem" />
          <Skeleton width="100%" height="2.5rem" />
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user: currentUser, refresh } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>("profile");

  const [profile, setProfile] = useState({ name: "", email: "" });
  const [originalProfile, setOriginalProfile] = useState({
    name: "",
    email: "",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<Notice>(null);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);

  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [isDeletingOrg, setIsDeletingOrg] = useState(false);
  const [deleteOrgConfirm, setDeleteOrgConfirm] = useState("");
  const [deleteOrgError, setDeleteOrgError] = useState("");

  const [orgName, setOrgName] = useState("");
  const [originalOrgName, setOriginalOrgName] = useState("");
  const [isSavingOrgName, setIsSavingOrgName] = useState(false);
  const [orgNotice, setOrgNotice] = useState<Notice>(null);
  const [isLeavingOrg, setIsLeavingOrg] = useState(false);
  const [twoFactorModal, setTwoFactorModal] = useState<
    "enable" | "disable" | null
  >(null);

  useEffect(() => {
    if (!currentUser) return;
    const { name, email, organizationName } = currentUser;
    setProfile({ name, email });
    setOriginalProfile({ name, email });
    if (organizationName) {
      setOrgName(organizationName);
      setOriginalOrgName(organizationName);
    }
    setIsLoading(false);
  }, [currentUser]);

  const scrollTo = (id: TabId) => {
    setActiveTab(id);
    document
      .getElementById(`section-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleProfileSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileNotice(null);
    try {
      const nameChanged = profile.name !== originalProfile.name;
      const emailChanged = profile.email !== originalProfile.email;
      if (nameChanged) {
        await fetchAPI("/auth/update-user", {
          method: "POST",
          body: JSON.stringify({ name: profile.name }),
        });
      }
      if (emailChanged) {
        await fetchAPI("/auth/change-email", {
          method: "POST",
          body: JSON.stringify({ newEmail: profile.email }),
        });
      }
      if (nameChanged || emailChanged) {
        setOriginalProfile({ name: profile.name, email: profile.email });
        await refresh();
      }
      setProfileNotice({ type: "success", text: "Profile updated." });
      window.setTimeout(() => setProfileNotice(null), 3000);
    } catch (err) {
      setProfileNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update profile.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordNotice({ type: "error", text: "New passwords do not match." });
      return;
    }
    setIsSavingPassword(true);
    setPasswordNotice(null);
    try {
      await fetchAPI("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });
      setPasswordNotice({ type: "success", text: "Password updated." });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      window.setTimeout(() => setPasswordNotice(null), 3000);
    } catch (err) {
      setPasswordNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update password.",
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== "DELETE") return;
    setIsDeletingAccount(true);
    setDeleteError("");
    try {
      await fetchAPI("/auth/delete-user", { method: "POST" });
      router.push("/register");
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Failed to delete account. Please try again.",
      );
      setIsDeletingAccount(false);
    }
  };

  const handleDeleteOrg = async () => {
    if (deleteOrgConfirm !== "DELETE") return;
    setIsDeletingOrg(true);
    setDeleteOrgError("");
    try {
      await fetchAPI("/organization", { method: "DELETE" });
      router.push("/reclaim?action=create");
    } catch (err) {
      setDeleteOrgError(
        err instanceof Error ? err.message : "Failed to delete organization.",
      );
      setIsDeletingOrg(false);
    }
  };

  const handleRenameOrg = async () => {
    if (!orgName.trim() || orgName === originalOrgName) return;
    setIsSavingOrgName(true);
    setOrgNotice(null);
    try {
      await fetchAPI("/organization/rename", {
        method: "PATCH",
        body: JSON.stringify({ name: orgName.trim() }),
      });
      setOriginalOrgName(orgName.trim());
      await refresh();
      setOrgNotice({ type: "success", text: "Organization renamed." });
      window.setTimeout(() => setOrgNotice(null), 3000);
    } catch (err) {
      setOrgNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to rename.",
      });
    } finally {
      setIsSavingOrgName(false);
    }
  };

  const handleLeaveOrg = async () => {
    setIsLeavingOrg(true);
    try {
      await fetchAPI("/organization/leave", { method: "POST" });
      router.push("/reclaim?action=create");
    } catch (err) {
      setIsLeavingOrg(false);
    }
  };

  if (isLoading) return <SettingsSkeleton />;

  const profileDirty =
    profile.name !== originalProfile.name ||
    profile.email !== originalProfile.email;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Manage your identity, security, and data preferences."
      />

      <div
        className="sticky top-0 z-10 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 bg-zinc-50/80 backdrop-blur supports-[backdrop-filter]:bg-zinc-50/60 border-b border-zinc-100"
        role="tablist"
        aria-label="Settings sections"
      >
        <div className="flex flex-wrap gap-2 max-w-4xl mx-auto">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => scrollTo(tab.id)}
                className={[
                  "inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-sm font-semibold transition-colors",
                  isActive
                    ? tab.danger
                      ? "bg-red-600 text-white"
                      : "bg-zinc-900 text-white"
                    : "bg-white text-zinc-700 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50 hover:ring-zinc-300",
                ].join(" ")}
              >
                {tab.danger ? dangerIcon : null}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <section
        id="section-profile"
        aria-labelledby="heading-profile"
        className="scroll-mt-32"
      >
        <Card padded={false}>
          <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
            <CardHeader
              eyebrow="Personal information"
              title="Profile"
              description="Update your display name and contact email."
              actions={userIcon}
              className="border-b-0 pb-0 mb-0"
            />
          </div>
          <form onSubmit={handleProfileSave} className="px-6 py-5 space-y-5">
            {profileNotice ? (
              <NoticeBanner notice={profileNotice} />
            ) : null}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                id="settings-name"
                label="Full name"
                type="text"
                value={profile.name}
                onChange={(v) => setProfile({ ...profile, name: v })}
                required
              />
              <Field
                id="settings-email"
                label="Email address"
                type="email"
                value={profile.email}
                onChange={(v) => setProfile({ ...profile, email: v })}
                required
              />
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={isSavingProfile}
                disabled={!profileDirty || !profile.name || !profile.email}
              >
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      </section>

      <section
        id="section-password"
        aria-labelledby="heading-password"
        className="scroll-mt-32"
      >
        <Card padded={false}>
          <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
            <CardHeader
              eyebrow="Security"
              title="Password"
              description="Ensure your account is using a long, random password."
              actions={lockIcon}
              className="border-b-0 pb-0 mb-0"
            />
          </div>
          <form onSubmit={handlePasswordSave} className="px-6 py-5 space-y-5">
            {passwordNotice ? <NoticeBanner notice={passwordNotice} /> : null}
            <Field
              id="settings-current-password"
              label="Current password"
              type="password"
              value={passwords.currentPassword}
              onChange={(v) =>
                setPasswords({ ...passwords, currentPassword: v })
              }
              required
              autoComplete="current-password"
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 max-w-2xl">
              <Field
                id="settings-new-password"
                label="New password"
                type="password"
                value={passwords.newPassword}
                onChange={(v) =>
                  setPasswords({ ...passwords, newPassword: v })
                }
                required
                autoComplete="new-password"
              />
              <Field
                id="settings-confirm-password"
                label="Confirm new password"
                type="password"
                value={passwords.confirmPassword}
                onChange={(v) =>
                  setPasswords({ ...passwords, confirmPassword: v })
                }
                required
                autoComplete="new-password"
              />
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="outline"
                size="md"
                loading={isSavingPassword}
                disabled={
                  !passwords.currentPassword ||
                  !passwords.newPassword ||
                  !passwords.confirmPassword
                }
              >
                Update password
              </Button>
            </div>
          </form>
        </Card>
      </section>

      <section
        id="section-security"
        aria-labelledby="heading-security"
        className="scroll-mt-32"
      >
        <Card padded={false}>
          <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
            <CardHeader
              eyebrow="Security"
              title="Two-Factor Authentication"
              description="Require a code from an authenticator app when signing in."
              actions={shieldIcon}
              className="border-b-0 pb-0 mb-0"
            />
          </div>
          <div className="px-6 py-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold text-zinc-900">
                  Authenticator app (TOTP)
                </p>
                <p className="text-sm text-zinc-500 mt-0.5 leading-relaxed">
                  {currentUser?.twoFactorEnabled
                    ? "Enabled. Sign-in will require a six-digit code from your authenticator app in addition to your password."
                    : "Off. Sign-in currently only requires your password."}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StatusBadge
                  on={Boolean(currentUser?.twoFactorEnabled)}
                  onLabel="Enabled"
                  offLabel="Off"
                />
                {currentUser?.twoFactorEnabled ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => setTwoFactorModal("disable")}
                  >
                    Disable
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => setTwoFactorModal("enable")}
                  >
                    Enable
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section
        id="section-workspace"
        aria-labelledby="heading-workspace"
        className="scroll-mt-32"
      >
        <Card padded={false}>
          <div className="px-6 pt-6 pb-5 border-b border-zinc-100">
            <CardHeader
              eyebrow="Membership"
              title="Workspace"
              description="Manage your organization and role."
              actions={workspaceIcon}
              className="border-b-0 pb-0 mb-0"
            />
          </div>

          {currentUser ? (
            <div className="px-6 py-5 space-y-5">
              <div className="flex items-center gap-4">
                <Avatar
                  name={currentUser.name}
                  size="lg"
                  seed={currentUser.id}
                />
                <div className="min-w-0">
                  <p className="font-semibold text-zinc-900 truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-sm text-zinc-500 truncate">
                    {currentUser.email}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <Row label="Role">
                  <Badge variant="role" value={currentUser.role} />
                </Row>
                <Row label="Email status">
                  <StatusBadge
                    on={Boolean(currentUser.emailVerified)}
                    onLabel="Verified"
                    offLabel="Unverified"
                  />
                </Row>
              </dl>

              {currentUser.role === "ADMIN" ? (
                <form
                  onSubmit={(e) => { e.preventDefault(); handleRenameOrg(); }}
                  className="pt-2 border-t border-zinc-100"
                >
                  <label className="block text-sm font-semibold text-zinc-700 mb-1.5">
                    Organization name
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      className="flex-1 h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 focus:ring-zinc-400 outline-none transition-shadow"
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      loading={isSavingOrgName}
                      disabled={!orgName.trim() || orgName === originalOrgName}
                    >
                      Save
                    </Button>
                  </div>
                  {orgNotice ? <NoticeBanner notice={orgNotice} /> : null}
                </form>
              ) : (
                <div className="pt-4 border-t border-zinc-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    loading={isLeavingOrg}
                    onClick={handleLeaveOrg}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    Leave organization
                  </Button>
                </div>
              )}
            </div>
          ) : null}
        </Card>
      </section>

      <section
        id="section-danger"
        aria-labelledby="heading-danger"
        className="scroll-mt-32"
      >
        <div className="rounded-2xl bg-white ring-1 ring-inset ring-red-200 shadow-card overflow-hidden">
          <div className="px-6 pt-6 pb-5 border-b border-red-100 flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              {dangerIcon}
            </span>
            <div className="min-w-0">
              <p className="text-eyebrow uppercase text-red-600 mb-1">
                Irreversible
              </p>
              <h2
                id="heading-danger"
                className="text-lg font-bold text-red-900 tracking-tight"
              >
                Danger Zone
              </h2>
            </div>
          </div>

          <div className="px-6 py-6 space-y-5">
            {currentUser?.role === "ADMIN" ? (
              <div>
                <h3 className="text-base font-bold text-zinc-900 mb-1">
                  Delete organization
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl mb-4">
                  Permanently delete the entire workspace and remove all members.
                  This action cannot be undone.
                </p>
                {deleteOrgError ? (
                  <div className="mb-4 px-4 py-3 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-200">
                    {deleteOrgError}
                  </div>
                ) : null}
                <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-5 flex flex-col sm:flex-row gap-4 sm:items-end">
                  <div className="flex-1 min-w-0">
                    <label className="block text-sm font-semibold text-zinc-700 mb-2">
                      Type{" "}
                      <span className="font-mono font-bold bg-white border border-zinc-200 px-1.5 py-0.5 rounded text-zinc-900 tracking-widest text-xs">
                        DELETE
                      </span>{" "}
                      to confirm
                    </label>
                    <input
                      type="text"
                      value={deleteOrgConfirm}
                      onChange={(e) => setDeleteOrgConfirm(e.target.value)}
                      placeholder="DELETE"
                      autoComplete="off"
                      className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm font-mono font-bold uppercase text-zinc-900 placeholder:text-zinc-300 focus:ring-zinc-400 outline-none transition-shadow"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="danger"
                    size="md"
                    loading={isDeletingOrg}
                    disabled={deleteOrgConfirm !== "DELETE"}
                    onClick={handleDeleteOrg}
                  >
                    {isDeletingOrg ? "Deleting..." : "Delete organization"}
                  </Button>
                </div>
              </div>
            ) : null}

            <div>
              <h3 className="text-base font-bold text-zinc-900 mb-1">
                Delete account and data
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl">
                Once you delete your account, there is no going back. Your
                authentication credentials and sessions will be permanently
                removed, and you will be logged out across all devices. Your{" "}
                <span className="font-semibold text-zinc-900">
                  workspace data — including articles, incidents, comments, and
                  activity logs — will remain
                </span>{" "}
                in the workspace. Please be certain.
              </p>
            </div>

            {deleteError ? (
              <div className="px-4 py-3 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-200">
                {deleteError}
              </div>
            ) : null}

            <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-5 flex flex-col sm:flex-row gap-4 sm:items-end">
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="delete-confirm"
                  className="block text-sm font-semibold text-zinc-700 mb-2"
                >
                  Type{" "}
                  <span className="font-mono font-bold bg-white border border-zinc-200 px-1.5 py-0.5 rounded text-zinc-900 tracking-widest text-xs">
                    DELETE
                  </span>{" "}
                  to confirm
                </label>
                <input
                  id="delete-confirm"
                  type="text"
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder="DELETE"
                  autoComplete="off"
                  className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm font-mono font-bold uppercase text-zinc-900 placeholder:text-zinc-300 focus:ring-zinc-400 outline-none transition-shadow"
                />
              </div>
              <Button
                type="button"
                variant="danger"
                size="md"
                loading={isDeletingAccount}
                disabled={deleteConfirmation !== "DELETE"}
                onClick={handleDeleteAccount}
              >
                {isDeletingAccount ? "Erasing data" : "Permanently delete"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {twoFactorModal ? (
        <TwoFactorSetupModal
          mode={twoFactorModal}
          onClose={() => setTwoFactorModal(null)}
          onComplete={async () => {
            await refresh();
            setTwoFactorModal(null);
          }}
        />
      ) : null}
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  type: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  autoComplete?: string;
}

function Field({
  id,
  label,
  type,
  value,
  onChange,
  required,
  autoComplete,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-zinc-700 mb-1.5"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
      />
    </div>
  );
}

function NoticeBanner({ notice }: { notice: NonNullable<Notice> }) {
  return (
    <div
      className={[
        "px-4 py-3 rounded-xl text-sm font-medium border",
        notice.type === "success"
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-red-50 text-red-700 border-red-200",
      ].join(" ")}
      role="status"
    >
      {notice.text}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 py-1">
      <dt className="text-sm font-medium text-zinc-500">{label}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  );
}

function StatusBadge({
  on,
  onLabel,
  offLabel,
}: {
  on: boolean;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ring-1 ring-inset",
        on
          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
          : "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
      ].join(" ")}
    >
      <span aria-hidden="true" className="flex items-center">
        {on ? checkIcon : xIcon}
      </span>
      {on ? onLabel : offLabel}
    </span>
  );
}
