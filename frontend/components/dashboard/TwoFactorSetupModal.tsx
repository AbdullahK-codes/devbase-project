"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";

interface TwoFactorSetupModalProps {
  mode: "enable" | "disable";
  onClose: () => void;
  onComplete: () => void;
}

type EnableStep = 1 | 2 | 3;

function errorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "message" in err) {
    const msg = String((err as { message: unknown }).message);
    if (msg) return msg;
  }
  return fallback;
}

const NETWORK_ERROR_TEXT =
  "Could not reach the server. Make sure the backend is running, then try again.";

function isNetworkError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  if (err instanceof Error) {
    return /load failed|network error|failed to fetch|fetch failed/i.test(
      err.message,
    );
  }
  return false;
}

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isNetworkError(err)) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return await fn();
    }
    throw err;
  }
}

export function TwoFactorSetupModal({
  mode,
  onClose,
  onComplete,
}: TwoFactorSetupModalProps) {
  const [step, setStep] = useState<EnableStep>(1);
  const [password, setPassword] = useState("");
  const [totpURI, setTotpURI] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const secret = useMemo(() => {
    if (!totpURI) return "";
    try {
      return new URL(totpURI).searchParams.get("secret") ?? "";
    } catch {
      return "";
    }
  }, [totpURI]);

  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError("");
    try {
      const { data, error: apiError } = await withRetry(() =>
        authClient.twoFactor.enable({ password }),
      );
      if (apiError) {
        throw new Error(
          errorMessage(apiError, "Failed to enable two-factor authentication."),
        );
      }
      if (!data?.totpURI) {
        throw new Error("The server did not return a setup code.");
      }
      setTotpURI(data.totpURI);
      setBackupCodes(data.backupCodes ?? []);
      setPassword("");
      setStep(2);
    } catch (err) {
      setError(
        isNetworkError(err)
          ? NETWORK_ERROR_TEXT
          : err instanceof Error
            ? err.message
            : "Failed to enable two-factor authentication.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 6) return;
    setLoading(true);
    setError("");
    try {
      const { error: apiError } = await withRetry(() =>
        authClient.twoFactor.verifyTotp({ code: code.trim() }),
      );
      if (apiError) {
        throw new Error(errorMessage(apiError, "The code was invalid."));
      }
      onComplete();
    } catch (err) {
      setError(
        isNetworkError(err)
          ? NETWORK_ERROR_TEXT
          : err instanceof Error
            ? err.message
            : "The code was invalid. Check that your device clock is correct and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError("");
    try {
      const { error: apiError } = await withRetry(() =>
        authClient.twoFactor.disable({ password }),
      );
      if (apiError) {
        throw new Error(errorMessage(apiError, "Failed to disable two-factor."));
      }
      onComplete();
    } catch (err) {
      setError(
        isNetworkError(err)
          ? NETWORK_ERROR_TEXT
          : err instanceof Error
            ? err.message
            : "Failed to disable two-factor.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCodes = async () => {
    if (backupCodes.length === 0) return;
    try {
      await navigator.clipboard.writeText(backupCodes.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked; the codes remain visible on screen.
    }
  };

  const handleDownloadCodes = () => {
    if (backupCodes.length === 0) return;
    const blob = new Blob(
      [
        "DevBase two-factor backup codes\n" +
          "Keep these somewhere safe. Each code can only be used once.\n\n" +
          backupCodes.join("\n") +
          "\n",
      ],
      { type: "text/plain" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "devbase-2fa-backup-codes.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const closeable = !loading;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/50"
      role="dialog"
      aria-modal="true"
      aria-label={
        mode === "enable"
          ? "Set up two-factor authentication"
          : "Disable two-factor authentication"
      }
      onMouseDown={(e) => {
        if (closeable && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl ring-1 ring-zinc-900/10 flex flex-col max-h-[90vh] overflow-hidden">
        <div className="px-6 pt-6 pb-4 border-b border-zinc-100 flex items-start justify-between gap-4">
          <div>
            <p className="text-eyebrow uppercase text-zinc-500 mb-1">
              {mode === "enable" ? "Security" : "Security"}
            </p>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900">
              {mode === "enable"
                ? step === 3
                  ? "Confirm your setup"
                  : "Set up two-factor auth"
                : "Disable two-factor auth"}
            </h2>
            {mode === "enable" && step === 1 ? (
              <p className="text-sm text-zinc-500 mt-1 leading-relaxed">
                Enter your password to generate a secret and backup codes.
              </p>
            ) : null}
          </div>
          {closeable ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="shrink-0 h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          ) : null}
        </div>

        <div className="px-6 py-5 overflow-y-auto flex-1">
          {error ? (
            <div
              className="mb-5 px-4 py-3 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-200"
              role="alert"
            >
              {error}
            </div>
          ) : null}

          {mode === "enable" && step === 1 ? (
            <form className="space-y-5" onSubmit={handleEnable}>
              <div>
                <label
                  htmlFor="tfa-password"
                  className="block text-sm font-semibold text-zinc-700 mb-1.5"
                >
                  Current password
                </label>
                <input
                  id="tfa-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
                  placeholder="••••••••"
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                loading={loading}
                disabled={!password}
              >
                Generate setup code
              </Button>
            </form>
          ) : null}

          {mode === "enable" && step === 2 ? (
            <div className="space-y-5">
              <div className="bg-amber-50 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium border border-amber-200">
                Scan this code with your authenticator app, then save your backup
                codes before continuing. You won&apos;t see them again.
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="bg-white p-3 rounded-xl ring-1 ring-zinc-200">
                  <QRCodeSVG value={totpURI} size={176} marginSize={1} />
                </div>
                <div className="text-center w-full">
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-1">
                    Or enter this key manually
                  </p>
                  <code className="text-sm font-bold text-zinc-800 break-all bg-zinc-100 px-3 py-1.5 rounded-lg">
                    {secret || "—"}
                  </code>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-zinc-700">
                    Backup codes
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCodes}
                      disabled={backupCodes.length === 0}
                      className="text-xs font-bold text-zinc-500 hover:text-zinc-900 disabled:text-zinc-300 transition-colors"
                    >
                      {copied ? "Copied!" : "Copy all"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadCodes}
                      disabled={backupCodes.length === 0}
                      className="text-xs font-bold text-zinc-500 hover:text-zinc-900 disabled:text-zinc-300 transition-colors"
                    >
                      Download
                    </button>
                  </div>
                </div>
                <ul className="grid grid-cols-2 gap-2">
                  {backupCodes.map((bc) => (
                    <li
                      key={bc}
                      className="px-3 py-2 bg-zinc-50 ring-1 ring-inset ring-zinc-200 rounded-lg text-sm font-mono font-bold text-zinc-800 tracking-wide"
                    >
                      {bc}
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                type="button"
                variant="primary"
                size="md"
                fullWidth
                onClick={() => {
                  setError("");
                  setStep(3);
                }}
              >
                Continue
              </Button>
            </div>
          ) : null}

          {mode === "enable" && step === 3 ? (
            <form className="space-y-5" onSubmit={handleVerify}>
              <div>
                <label
                  htmlFor="tfa-code"
                  className="block text-sm font-semibold text-zinc-700 mb-1.5"
                >
                  Six-digit code
                </label>
                <input
                  id="tfa-code"
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/\D/g, ""));
                    setError("");
                  }}
                  className="block w-full px-4 h-12 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-center text-2xl font-extrabold tracking-[0.4em] text-zinc-900 placeholder:text-zinc-300 focus:ring-zinc-400 outline-none transition-shadow"
                  placeholder="000000"
                />
                <p className="text-xs text-zinc-500 mt-2">
                  Enter the code currently shown in your authenticator app to
                  confirm everything works.
                </p>
              </div>
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                loading={loading}
                disabled={code.length !== 6}
              >
                Verify and enable
              </Button>
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={loading}
                className="w-full text-sm font-bold text-zinc-500 hover:text-zinc-900 disabled:opacity-50 transition-colors"
              >
                Back
              </button>
            </form>
          ) : null}

          {mode === "disable" ? (
            <form className="space-y-5" onSubmit={handleDisable}>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Disabling two-factor authentication will remove your
                authenticator app and invalidate all backup codes. You&apos;ll
                only need your password to sign in again.
              </p>
              <div>
                <label
                  htmlFor="tfa-disable-password"
                  className="block text-sm font-semibold text-zinc-700 mb-1.5"
                >
                  Current password
                </label>
                <input
                  id="tfa-disable-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className="block w-full h-10 px-4 bg-white ring-1 ring-inset ring-zinc-200 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-zinc-400 outline-none transition-shadow"
                  placeholder="••••••••"
                />
              </div>
              <Button
                type="submit"
                variant="danger"
                size="md"
                fullWidth
                loading={loading}
                disabled={!password}
              >
                Disable two-factor auth
              </Button>
            </form>
          ) : null}
        </div>
      </div>
    </div>
  );
}
