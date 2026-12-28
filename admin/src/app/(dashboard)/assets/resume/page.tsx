"use client";

import React, { useRef, useState } from "react";
import { ExternalLink, FileText, Send, Upload } from "lucide-react";
import type { SiteSettingsData } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { useAdmin } from "@/components/providers";
import { PublishBar } from "@/components/publish-bar";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  SkeletonBlock,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

export default function ResumeManagementPage() {
  const editor = useSingletonEditor<SiteSettingsData>("siteSettings");
  const { toast } = useAdmin();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  if (editor.loading || !editor.form || !editor.record) {
    return <SkeletonBlock className="h-96" />;
  }

  const form = editor.form;

  async function handlePdfUpload(file: File, publishNow: boolean) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "resume");
      const upRes = await fetch("/api/media", { method: "POST", body: fd });
      const upJson = (await upRes.json()) as {
        items?: Array<{ id: string; url: string; originalName: string }>;
        error?: string;
      };
      if (!upRes.ok || !upJson.items?.[0]) {
        throw new Error(upJson.error || "PDF upload failed");
      }
      const uploaded = upJson.items[0];
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeUrl: uploaded.url,
          resumeFileName: uploaded.originalName,
          resumeMediaId: uploaded.id,
          comingSoon: false,
          publishImmediately: publishNow,
        }),
      });
      if (!res.ok) throw new Error("Failed to link resume");
      toast({
        kind: "success",
        title: publishNow
          ? "Resume uploaded & published live"
          : "Resume uploaded to draft",
      });
      await editor.reload();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-5">
      <PublishBar
        title="Resume Management"
        subtitle="Upload, preview, and publish your downloadable PDF résumé across About & Contact."
        status={editor.record.status}
        hasUnpublishedChanges={editor.record.hasUnpublishedChanges}
        isDirty={editor.isDirty}
        version={editor.record.version}
        lastEditedAt={editor.record.lastEditedAt}
        publishedAt={editor.record.publishedAt}
        saving={editor.saving}
        entityType="siteSettings"
        previewSection="about"
        onSaveDraft={editor.saveDraft}
        onPublish={editor.publish}
        onDiscard={editor.discard}
        onRestored={editor.reload}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader title="Upload or Replace Resume PDF" />
          <CardBody className="space-y-4">
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void handlePdfUpload(f, false);
              }}
            />
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-elevated)] p-6 text-center">
              <FileText className="mx-auto h-8 w-8 text-[var(--accent-bright)]" />
              <p className="mt-2 text-sm font-medium text-[var(--text)]">
                {form.resumeFileName || "No resume PDF uploaded yet"}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                PDF only, up to 15 MB
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload / Replace PDF"}
                </Button>
                {form.resumeUrl && (
                  <a
                    href={form.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button type="button" variant="outline" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" /> Open PDF
                    </Button>
                  </a>
                )}
              </div>
            </div>

            <Field label="Resume URL">
              <TextInput
                value={form.resumeUrl}
                onChange={(e) => {
                  const url = e.target.value;
                  editor.setForm((p) => ({
                    ...p,
                    resumeUrl: url,
                    resumeComingSoon: !url,
                    socialLinks: p.socialLinks.map((l) =>
                      l.kind === "resume"
                        ? { ...l, url, comingSoon: !url }
                        : l,
                    ),
                  }));
                }}
              />
            </Field>

            <ToggleSwitch
              label="Show as Coming Soon"
              description="When enabled, the portfolio displays 'Résumé soon' without a download link"
              checked={form.resumeComingSoon}
              onChange={(v) =>
                editor.setForm((p) => ({
                  ...p,
                  resumeComingSoon: v,
                  socialLinks: p.socialLinks.map((l) =>
                    l.kind === "resume" ? { ...l, comingSoon: v } : l,
                  ),
                }))
              }
            />

            <Button
              type="button"
              variant="primary"
              size="sm"
              className="w-full"
              disabled={editor.saving}
              onClick={() => void editor.publish()}
            >
              <Send className="h-3.5 w-3.5" /> Publish Resume Changes
            </Button>
          </CardBody>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title="PDF Preview" />
          <CardBody>
            {form.resumeUrl ? (
              <iframe
                src={form.resumeUrl}
                title="Resume PDF preview"
                className="h-[540px] w-full rounded-xl border border-[var(--border)] bg-white"
              />
            ) : (
              <div className="flex h-[320px] items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-xs text-[var(--text-muted)]">
                Upload a resume PDF on the left to preview it here.
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
