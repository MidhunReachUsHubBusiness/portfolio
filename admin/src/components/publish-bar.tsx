"use client";

import React, { useEffect, useState } from "react";
import {
  Clock,
  Eye,
  History,
  RotateCcw,
  Save,
  Send,
  Undo2,
  X,
} from "lucide-react";
import { Button, StatusBadge } from "./ui";
import { useAdmin } from "./providers";

interface RevisionEntry {
  id: string;
  entityType: string;
  entityId: string;
  entityLabel: string;
  action: string;
  version: number;
  createdByEmail: string;
  createdAt: string;
}

export function PublishBar({
  title,
  subtitle,
  status,
  hasUnpublishedChanges,
  isDirty,
  version,
  lastEditedAt,
  publishedAt,
  saving,
  entityType,
  entityId = "main",
  previewSection,
  previewSlug,
  onSaveDraft,
  onPublish,
  onDiscard,
  onRestored,
}: {
  title: string;
  subtitle?: string;
  status: "draft" | "published" | "archived";
  hasUnpublishedChanges: boolean;
  isDirty: boolean;
  version: number;
  lastEditedAt: string | null;
  publishedAt: string | null;
  saving: boolean;
  entityType: string;
  entityId?: string;
  previewSection?: string;
  previewSlug?: string;
  onSaveDraft: () => Promise<void>;
  onPublish: () => Promise<void>;
  onDiscard?: () => Promise<void>;
  onRestored?: () => Promise<void>;
}) {
  const { toast, confirm } = useAdmin();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [revisions, setRevisions] = useState<RevisionEntry[]>([]);
  const [loadingRevs, setLoadingRevs] = useState(false);
  const [previewBusy, setPreviewBusy] = useState(false);

  // Keyboard shortcut Ctrl/Cmd + S to Save Draft
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!saving) void onSaveDraft();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSaveDraft, saving]);

  async function openHistory() {
    setHistoryOpen(true);
    setLoadingRevs(true);
    try {
      const params = new URLSearchParams({
        entityType,
        entityId,
        limit: "25",
      });
      const res = await fetch(`/api/revisions?${params.toString()}`);
      const json = (await res.json()) as { revisions?: RevisionEntry[] };
      setRevisions(json.revisions || []);
    } catch {
      toast({ kind: "error", title: "Could not load revision history" });
    } finally {
      setLoadingRevs(false);
    }
  }

  async function handleRestore(revisionId: string, publishImmediately: boolean) {
    const ok = await confirm({
      title: publishImmediately
        ? "Restore and publish version?"
        : "Restore version to draft?",
      description: publishImmediately
        ? "This replaces both your current draft and the live portfolio content with the selected revision."
        : "This restores the selected revision into your draft so you can inspect it before publishing.",
      confirmLabel: publishImmediately ? "Restore & Publish" : "Restore Draft",
    });
    if (!ok) return;
    try {
      const res = await fetch("/api/revisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revisionId, publishImmediately }),
      });
      if (!res.ok) throw new Error("Restore failed");
      toast({
        kind: "success",
        title: publishImmediately
          ? "Revision restored and published"
          : "Revision restored into draft",
      });
      setHistoryOpen(false);
      await onRestored?.();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Failed to restore revision",
      });
    }
  }

  async function openLivePreview() {
    setPreviewBusy(true);
    try {
      if (isDirty) {
        await onSaveDraft();
      }
      const res = await fetch("/api/preview-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: previewSection,
          slug: previewSlug,
        }),
      });
      const json = (await res.json()) as { previewUrl?: string };
      if (json.previewUrl) {
        window.open(json.previewUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      toast({ kind: "error", title: "Unable to generate preview URL" });
    } finally {
      setPreviewBusy(false);
    }
  }

  const fmt = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString() : "Never";

  return (
    <>
      <div className="sticky top-14 z-20 mb-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-[var(--shadow-md)] backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                {title}
              </h1>
              <StatusBadge
                tone={
                  status === "published"
                    ? "published"
                    : status === "archived"
                      ? "archived"
                      : "draft"
                }
              >
                {status === "published"
                  ? "Published"
                  : status === "archived"
                    ? "Archived"
                    : "Draft"}
              </StatusBadge>
              {(hasUnpublishedChanges || isDirty) && (
                <StatusBadge tone="dirty">
                  {isDirty ? "Unsaved edits" : "Draft differs from live"}
                </StatusBadge>
              )}
              <span className="font-mono text-[11px] text-[var(--text-quiet)]">
                v{version}
              </span>
            </div>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {subtitle}
              </p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-quiet)]">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> Last edited: {fmt(lastEditedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Send className="h-3 w-3" /> Last published: {fmt(publishedAt)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={openHistory}
            >
              <History className="h-3.5 w-3.5" /> History
            </Button>
            {onDiscard && (hasUnpublishedChanges || isDirty) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={async () => {
                  const ok = await confirm({
                    title: "Discard draft changes?",
                    description:
                      "Your unsaved and unpublished draft edits will be reverted to the live published content.",
                    confirmLabel: "Discard Changes",
                    destructive: true,
                  });
                  if (ok) await onDiscard();
                }}
              >
                <Undo2 className="h-3.5 w-3.5" /> Discard
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving || previewBusy}
              onClick={openLivePreview}
            >
              <Eye className="h-3.5 w-3.5" /> Preview Changes
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={() => void onSaveDraft()}
              title="Ctrl/Cmd + S"
            >
              <Save className="h-3.5 w-3.5" />{" "}
              {saving ? "Saving..." : "Save Draft"}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={saving}
              onClick={() => void onPublish()}
            >
              <Send className="h-3.5 w-3.5" />
              {status === "published" ? "Update Published" : "Publish"}
            </Button>
          </div>
        </div>
      </div>

      {historyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Revision history"
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text)]">
                  Revision History
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Restore a prior snapshot to draft or live.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close history"
                onClick={() => setHistoryOpen(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-elevated)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {loadingRevs ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Loading revisions...
                </p>
              ) : revisions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  No revisions recorded yet.
                </p>
              ) : (
                revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--text)]">
                        v{rev.version} · {rev.action}
                      </span>
                      <span className="text-[11px] text-[var(--text-quiet)]">
                        {new Date(rev.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {rev.entityLabel} — by {rev.createdByEmail || "system"}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void handleRestore(rev.id, false)}
                      >
                        <RotateCcw className="h-3 w-3" /> Restore Draft
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => void handleRestore(rev.id, true)}
                      >
                        Restore &amp; Publish
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
