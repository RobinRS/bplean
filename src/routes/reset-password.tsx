import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "#/lib/auth-client";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: 'Reset Password | bplean' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password/confirm",
    });
    setLoading(false);
    if (error) {
      setError(error.message ?? "Request failed.");
    } else {
      setSent(true);
    }
  }

  if (sent) {
    return (
      <main className="page-wrap flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
        <div className="island-shell w-full max-w-sm rounded-2xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(79,184,178,0.14)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-6 w-6 text-[var(--lagoon-deep)]"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-[var(--sea-ink)]">
            Check your email
          </h1>
          <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">
            If an account exists for <strong>{email}</strong>, we sent a
            password reset link.
          </p>
          <Link
            to="/signin"
            className="mt-6 block text-sm font-semibold text-[var(--lagoon-deep)] hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-wrap flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
      <div className="island-shell w-full max-w-sm rounded-2xl p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-[var(--sea-ink)]">
            Reset password
          </h1>
          <p className="mt-1 text-sm text-[var(--sea-ink-soft)]">
            Enter your email and we'll send a reset link
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending…" : "Send reset link"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--sea-ink-soft)]">
          <Link
            to="/signin"
            className="font-semibold text-[var(--lagoon-deep)] hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
