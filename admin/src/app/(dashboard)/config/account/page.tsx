"use client";

import React, { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { KeyRound, ShieldCheck, UserCheck } from "lucide-react";
import { useAdmin } from "@/components/providers";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  SkeletonBlock,
  TextInput,
} from "@/components/ui";

interface AccountPayload {
  admin: {
    id: string;
    email: string;
    name: string;
    role: string;
    lastLoginAt: string | null;
    passwordChangedAt: string | null;
    createdAt: string;
  };
  activityLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    summary: string;
    actorEmail: string;
    ip: string;
    createdAt: string;
  }>;
}

export default function AccountSettingsPage() {
  const { toast } = useAdmin();
  const [data, setData] = useState<AccountPayload | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  async function load() {
    const res = await fetch("/api/account");
    const json = (await res.json()) as AccountPayload;
    setData(json);
    setName(json.admin.name);
    setEmail(json.admin.email);
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Update failed");
      toast({ kind: "success", title: "Admin profile updated" });
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Update failed",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPass(true);
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = (await res.json()) as {
        requireRelogin?: boolean;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Password change failed");
      toast({
        kind: "success",
        title: "Password updated",
        description: "Signing out so you can authenticate with the new password.",
      });
      setTimeout(() => {
        void signOut({ callbackUrl: "/login" });
      }, 900);
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Password change failed",
      });
    } finally {
      setSavingPass(false);
    }
  }

  if (!data) return <SkeletonBlock className="h-96" />;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
          Security &amp; Audit
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
          Account Settings
        </h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Single-owner credentials, session rotation, and recent security log.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Administrator Profile"
            description={`Last sign in: ${data.admin.lastLoginAt ? new Date(data.admin.lastLoginAt).toLocaleString() : "Current session"}`}
          />
          <CardBody>
            <form onSubmit={saveProfile} className="space-y-4">
              <Field label="Display Name" required>
                <TextInput
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>
              <Field label="Login Email" required>
                <TextInput
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Field>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingProfile}
              >
                <UserCheck className="h-3.5 w-3.5" />
                {savingProfile ? "Saving..." : "Save Profile"}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Change Password"
            description="Changing your password invalidates all prior active sessions"
          />
          <CardBody>
            <form onSubmit={changePassword} className="space-y-4">
              <Field label="Current Password" required>
                <TextInput
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </Field>
              <Field
                label="New Password"
                hint="Minimum 10 characters"
                required
              >
                <TextInput
                  type="password"
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </Field>
              <Field label="Confirm New Password" required>
                <TextInput
                  type="password"
                  minLength={10}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </Field>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingPass}
              >
                <KeyRound className="h-3.5 w-3.5" />
                {savingPass ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Security & Activity Audit Log"
          description="Recent authentication and CMS write actions stored in MongoDB"
        />
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] font-mono text-[11px] uppercase text-[var(--text-muted)]">
                <tr>
                  <th className="py-2 pr-4">Timestamp</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Summary</th>
                  <th className="py-2">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {data.activityLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-[var(--text-quiet)]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[var(--accent-bright)]">
                      {log.action}
                    </td>
                    <td className="py-2.5 pr-4 text-[var(--text)]">
                      {log.summary}
                    </td>
                    <td className="py-2.5 text-[var(--text-muted)]">
                      {log.actorEmail || "system"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-[var(--text-quiet)]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> All CMS
            mutations enforce authenticated session verification and Zod schema
            validation.
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
