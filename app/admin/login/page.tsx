"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
        cache: "no-store",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.success) {
        throw new Error("Unable to sign in. Please try again.");
      }

      const redirectTo =
        data.user?.role === "STAFF" ? "/admin/orders" : "/admin/overview";

      window.location.replace(redirectTo);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );

      setLoading(false);
    }
  }

  return (
    <main
      lang="km"
      className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-6 font-[var(--font-kantumruy)] sm:px-6"
    >
      <div className="w-full max-w-4xl space-y-4">
        {/* BRAND */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
            <ShieldCheck className="size-6" />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              HENG22 <span className="text-primary">MART</span>
            </h1>

            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              ផ្ទាំងគ្រប់គ្រង
            </p>
          </div>
        </div>

        {/* LOGIN CARD */}
        <Card className="overflow-hidden p-0 shadow-lg">
          <CardContent className="grid p-0 md:grid-cols-2">
            {/* LOGIN FORM */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center p-5 sm:p-7 lg:p-8"
            >
              <FieldGroup>
                {/* HEADER */}
                <div className="mb-2 flex flex-col items-center gap-1.5 text-center">
                  <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                    សូមស្វាគមន៍មកកាន់ Heng22 Mart
                  </h2>

                  <p className="text-xs text-muted-foreground sm:text-sm">
                    សូមចុះឈ្មោះដើម្បីចូលប្រើប្រាស់ផ្ទាំងគ្រប់គ្រងរបស់អ្នក។
                  </p>
                </div>

                {/* ERROR MESSAGE */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                {/* EMAIL */}
                <Field>
                  <FieldLabel htmlFor="email">អាសយដ្ឋានអ៊ីមែល</FieldLabel>

                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                      id="email"
                      type="email"
                      placeholder="បញ្ចូលអាសយដ្ឋានអ៊ីមែលរបស់អ្នក"
                      autoComplete="username"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      disabled={loading}
                      required
                      className="h-10 pl-10"
                    />
                  </div>
                </Field>

                {/* PASSWORD */}
                <Field>
                  <FieldLabel htmlFor="password">ពាក្យសម្ងាត់</FieldLabel>

                  <div className="relative">
                    <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="បញ្ចូលពាក្យសម្ងាត់របស់អ្នក"
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      disabled={loading}
                      required
                      className="h-10 pl-10 pr-11"
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={loading}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword((previous) => !previous)}
                      className="absolute right-1 top-1/2 size-8 -translate-y-1/2 text-muted-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </Button>
                  </div>
                </Field>

                {/* SUBMIT */}
                <Field>
                  <Button
                    type="submit"
                    disabled={loading || !email.trim() || !password}
                    className="h-10 w-full"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "ចូល"
                    )}
                  </Button>
                </Field>

                {/* SECURITY INFO */}
                <FieldDescription className="pt-1 text-center text-xs">
                  <span className="inline-flex items-center justify-center gap-2">
                    <ShieldCheck className="size-3.5" />
                    ចូលប្រើប្រាស់តែអ្នកដែលបានអនុញ្ញាត
                  </span>
                </FieldDescription>
              </FieldGroup>
            </form>

            {/* RIGHT IMAGE PANEL */}
            <div className="relative hidden min-h-[420px] overflow-hidden bg-neutral-950 md:block lg:min-h-[440px]">
              <Image
                src="/image/jieydaen.webp"
                alt="HENG22 Mart"
                fill
                priority
                sizes="(max-width: 768px) 0px, 50vw"
                className="object-cover opacity-75"
              />
            </div>
          </CardContent>
        </Card>

        {/* FOOTER */}
        <div className="space-y-1 text-center">
          <p className="text-xs text-muted-foreground">
            ផ្ទាំងគ្រប់គ្រង់ទិន្ន័យរបស់ HENG22 MART
          </p>

          <p className="text-[11px] text-muted-foreground">
            © {new Date().getFullYear()} HENG22 Mart. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  );
}
