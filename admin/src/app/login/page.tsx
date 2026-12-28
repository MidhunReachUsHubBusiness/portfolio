"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Moon, ShieldCheck, Sun } from "lucide-react";
import { Button, Card, CardBody, Field, TextInput } from "@/components/ui";
import { useAdmin } from "@/components/providers";

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });
      if (!res || res.error) {
        if (res?.code === "TOO_MANY_ATTEMPTS") {
          setError(
            "Too many failed login attempts. Please wait 15 minutes and try again.",
          );
        } else {
          setError("Invalid email or password. Please check your credentials.");
        }
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Sign in failed. Verify database connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-12">
      <button
        type="button"
        aria-label="Toggle theme"
        onClick={toggleTheme}
        className="absolute right-6 top-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </button>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--text)] text-[var(--bg)] shadow-[var(--shadow-md)]">
            <svg viewBox="0 0 64 64" className="h-7 w-7" aria-hidden="true">
              <path
                d="M10 45V20h7l8 12 8-12h7v25h-7V31l-8 11-8-11v14Z"
                fill="currentColor"
              />
              <circle cx="50" cy="41" r="5" fill="#ff243e" />
            </svg>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-bright)]">
            Private Studio Control
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Portfolio <span className="font-editorial text-[var(--accent-bright)]">Admin</span>
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Single-owner CMS connected to MongoDB
          </p>
        </div>

        <Card className="shadow-[var(--shadow-lg)]">
          <CardBody className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Administrator Email" required>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-quiet)]" />
                  <TextInput
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@yourdomain.com"
                    className="pl-9"
                  />
                </div>
              </Field>

              <Field label="Password" required>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-quiet)]" />
                  <TextInput
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your admin password"
                    className="pl-9"
                  />
                </div>
              </Field>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="w-full"
              >
                <ShieldCheck className="h-4 w-4" />
                {loading ? "Authenticating..." : "Sign in to Admin"}
              </Button>
            </form>
          </CardBody>
        </Card>

        <p className="text-center text-[11px] text-[var(--text-quiet)]">
          Protected administration workspace. Public registration is disabled.
        </p>
      </div>
    </div>
  );
}
