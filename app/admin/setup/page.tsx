"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type SetupStatus = "checking" | "available" | "completed" | "error";

interface ApiResponse {
  success?: boolean;
  setupRequired?: boolean;
  message?: string;
}

export default function OwnerSetupPage() {
  const [status, setStatus] = useState<SetupStatus>("checking");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function checkSetupStatus() {
    setStatus("checking");
    setError("");

    try {
      const response = await fetch("/api/admin/setup", {
        method: "GET",
        cache: "no-store",
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to check setup status.");
      }

      setStatus(data.setupRequired ? "available" : "completed");
    } catch {
      setStatus("error");
      setError("Unable to connect to the server. Please try again.");
    }
  }

  useEffect(() => {
    void checkSetupStatus();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password || !setupKey.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-owner-setup-key": setupKey.trim(),
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 409) {
          await checkSetupStatus();
        }

        throw new Error(data.message || "Unable to create OWNER account.");
      }

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
      setSetupKey("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/10 text-2xl font-bold text-blue-400">
            H
          </div>

          <h1 className="text-2xl font-bold tracking-tight">Heng22 Mart</h1>

          <p className="mt-2 text-sm text-slate-400">
            Initial Owner Account Setup
          </p>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
          {status === "checking" && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />
              <p className="text-sm text-slate-400">
                Checking initial setup...
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="py-6 text-center">
              <div className="mb-3 text-3xl text-red-400">!</div>
              <h2 className="text-lg font-semibold">Connection problem</h2>
              <p className="mt-2 text-sm text-slate-400">{error}</p>

              <button
                type="button"
                onClick={() => void checkSetupStatus()}
                className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold hover:bg-blue-500"
              >
                Try Again
              </button>
            </div>
          )}

          {status === "completed" && (
            <div className="py-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-2xl text-emerald-400">
                ✓
              </div>

              <h2 className="text-xl font-bold">Setup Already Completed</h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                An OWNER account already exists. Initial registration is
                disabled.
              </p>

              <Link
                href="/admin/login"
                className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                Go to Admin Login
              </Link>
            </div>
          )}

          {status === "available" && !success && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold">Create Owner Account</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Create the first OWNER account for your store. This
                  registration is available only once.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@example.com"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 pr-20 text-sm outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter your password again"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setupKey"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Setup Authorization Key
                  </label>
                  <input
                    id="setupKey"
                    type="password"
                    autoComplete="off"
                    required
                    value={setupKey}
                    onChange={(e) => setSetupKey(e.target.value)}
                    placeholder="Enter your OWNER_SETUP_KEY"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-blue-500"
                  />
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    This key is stored in your local environment configuration.
                    Never share it with anyone.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3.5 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Creating Owner Account..."
                    : "Create OWNER Account"}
                </button>
              </form>
            </>
          )}

          {success && (
            <div className="py-6 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-2xl text-emerald-400">
                ✓
              </div>

              <h2 className="text-xl font-bold text-emerald-400">
                OWNER Account Created!
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Your initial OWNER account was created successfully. You can now
                sign in to the admin dashboard.
              </p>

              <Link
                href="/admin/login"
                className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                Go to Admin Login
              </Link>
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Secure initial registration · Heng22 Mart
        </p>
      </div>
    </main>
  );
}
