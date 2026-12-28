"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useAdmin } from "@/components/providers";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  SelectInput,
  SkeletonBlock,
  StatusBadge,
} from "@/components/ui";

interface RevisionRecord {
  id: string;
  entityType: string;
  entityId: string;
  entityLabel: string;
  action: string;
  version: number;
  snapshot: unknown;
  createdByEmail: string;
  createdAt: string;
}

export default function RevisionHistoryPage() {
  const { toast, confirm } = useAdmin();
  const [revisions, setRevisions] = useState<RevisionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [inspected, setInspected] = useState<RevisionRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs =
        filter !== "all"
          ? `?entityType=${encodeURIComponent(filter)}&limit=80`
          : "?limit=80";
      const res = await fetch(`/api/revisions${qs}`);
      const json = (await res.json()) as { revisions?: RevisionRecord[] };
      setRevisions(json.revisions || []);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleRestore(rev: RevisionRecord, publishImmediately: boolean) {
    const ok = await confirm({
      title: publishImmediately
        ? `Restore & publish "${rev.entityLabel}" (v${rev.version})?`
        : `Restore "${rev.entityLabel}" (v${rev.version}) to draft?`,
      description: publishImmediately
        ? "This immediately updates both draft and live MongoDB content."
        : "This restores the snapshot into draft without changing live content yet.",
      confirmLabel: publishImmediately ? "Restore & Publish" : "Restore Draft",
    });
    if (!ok) return;

    const res = await fetch("/api/revisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revisionId: rev.id, publishImmediately }),
    });
    if (!res.ok) {
      toast({ kind: "error", title: "Restore failed" });
      return;
    }
    toast({
      kind: "success",
      title: publishImmediately
        ? "Revision restored and published"
        : "Revision restored to draft",
    });
    await load();
  }

  if (loading) return <SkeletonBlock className="h-96" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Snapshots &amp; Rollback
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Revision History
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Browse historical snapshots across every section and restore prior
            versions cleanly.
          </p>
        </div>
        <SelectInput
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="!w-auto"
        >
          <option value="all">All Entities</option>
          <option value="hero">Home / Hero</option>
          <option value="developerWorkspace">Developer Workspace</option>
          <option value="about">About Me &amp; ID Card</option>
          <option value="projects">Projects</option>
          <option value="experiences">Experience</option>
          <option value="education">Education</option>
          <option value="skills">Skills</option>
          <option value="learning">Learning</option>
          <option value="achievements">Achievements</option>
          <option value="contactSettings">Contact</option>
          <option value="siteSettings">Website Settings</option>
          <option value="seoSettings">SEO Settings</option>
        </SelectInput>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader title={`Revisions (${revisions.length})`} />
          <CardBody className="space-y-2.5">
            {revisions.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-3"
              >
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => setInspected(rev)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--text)]">
                      {rev.entityLabel}
                    </span>
                    <StatusBadge
                      tone={
                        rev.action === "publish"
                          ? "published"
                          : rev.action === "draft"
                            ? "draft"
                            : "neutral"
                      }
                    >
                      v{rev.version} · {rev.action}
                    </StatusBadge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[var(--text-quiet)]">
                    {rev.entityType} · {rev.createdByEmail || "system"} ·{" "}
                    {new Date(rev.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setInspected(rev)}
                  >
                    Snapshot
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleRestore(rev, false)}
                  >
                    <RotateCcw className="h-3 w-3" /> Draft
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => void handleRestore(rev, true)}
                  >
                    Publish
                  </Button>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader title="Snapshot Inspector" />
          <CardBody>
            {inspected ? (
              <pre className="max-h-[560px] overflow-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-[11px] leading-relaxed text-[var(--text)]">
                {JSON.stringify(inspected.snapshot, null, 2)}
              </pre>
            ) : (
              <p className="py-12 text-center text-xs text-[var(--text-muted)]">
                Click any revision on the left to inspect its saved JSON
                snapshot.
              </p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
