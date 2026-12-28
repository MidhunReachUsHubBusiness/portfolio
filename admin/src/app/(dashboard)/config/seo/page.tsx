"use client";

import React from "react";
import Link from "next/link";
import type { RouteKey, SeoSettingsData } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { PublishBar } from "@/components/publish-bar";
import { MediaPickerField } from "@/components/media-picker";
import {
  Card,
  CardBody,
  CardHeader,
  Field,
  SkeletonBlock,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

const ROUTE_ORDER: Array<{ key: RouteKey; label: string; path: string }> = [
  { key: "", label: "Homepage", path: "/" },
  { key: "about", label: "About", path: "/about" },
  { key: "skills", label: "Skills", path: "/skills" },
  { key: "projects", label: "Projects", path: "/projects" },
  { key: "learning", label: "Learning", path: "/learning" },
  { key: "journey", label: "Journey", path: "/journey" },
  { key: "achievements", label: "Achievements", path: "/achievements" },
  { key: "contact", label: "Contact", path: "/contact" },
];

export default function SeoAdminPage() {
  const editor = useSingletonEditor<SeoSettingsData>("seoSettings");

  if (editor.loading || !editor.form || !editor.record) {
    return <SkeletonBlock className="h-96" />;
  }

  const form = editor.form;

  return (
    <div className="space-y-5">
      <PublishBar
        title="SEO Management"
        subtitle="Configure server-rendered metadata, Open Graph tags, canonical URLs, sitemap.xml, and robots.txt."
        status={editor.record.status}
        hasUnpublishedChanges={editor.record.hasUnpublishedChanges}
        isDirty={editor.isDirty}
        version={editor.record.version}
        lastEditedAt={editor.record.lastEditedAt}
        publishedAt={editor.record.publishedAt}
        saving={editor.saving}
        entityType="seoSettings"
        onSaveDraft={editor.saveDraft}
        onPublish={editor.publish}
        onDiscard={editor.discard}
        onRestored={editor.reload}
      />

      <Card>
        <CardHeader
          title="Global SEO & Search Indexing"
          description="Project-specific metadata can also be edited per project in the Projects editor"
          action={
            <Link
              href="/content/projects"
              className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
            >
              Manage Project SEO →
            </Link>
          }
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Website Title" required>
              <TextInput
                value={form.websiteTitle}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    websiteTitle: e.target.value,
                  }))
                }
              />
            </Field>
            <Field
              label="Title Template"
              hint="Use {page} and {site} placeholders"
            >
              <TextInput
                value={form.titleTemplate}
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    titleTemplate: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Canonical Base URL">
              <TextInput
                value={form.canonicalBaseUrl}
                placeholder="https://yourdomain.com"
                onChange={(e) =>
                  editor.setForm((p) => ({
                    ...p,
                    canonicalBaseUrl: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <Field
            label="Default Meta Description"
            valueLength={form.defaultDescription.length}
            recommendedMax={160}
          >
            <TextArea
              rows={2}
              value={form.defaultDescription}
              onChange={(e) =>
                editor.setForm((p) => ({
                  ...p,
                  defaultDescription: e.target.value,
                }))
              }
            />
          </Field>

          <MediaPickerField
            label="Default Open Graph Social Sharing Image"
            value={form.defaultOgImageUrl}
            category="seo"
            onChange={(url) =>
              editor.setForm((p) => ({ ...p, defaultOgImageUrl: url }))
            }
          />

          <ToggleSwitch
            label="Allow Search Engine Indexing (robots.txt & sitemap.xml)"
            description="Keep disabled during review/staging; enable when ready for public search engines. Admin routes and drafts are always excluded."
            checked={form.allowIndexing}
            onChange={(v) =>
              editor.setForm((p) => ({ ...p, allowIndexing: v }))
            }
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Route-Specific Metadata"
          description="Metadata rendered dynamically for each public portfolio route"
        />
        <CardBody className="space-y-4">
          {ROUTE_ORDER.map(({ key, label, path }) => {
            const entry = form.routes[key];
            if (!entry) return null;
            return (
              <div
                key={path}
                className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold">{label}</span>
                    <span className="ml-2 font-mono text-xs text-[var(--accent-bright)]">
                      {path}
                    </span>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <input
                      type="checkbox"
                      checked={entry.noIndex}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          routes: {
                            ...p.routes,
                            [key]: { ...entry, noIndex: e.target.checked },
                          },
                        }))
                      }
                    />
                    noindex this route
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Page Title">
                    <TextInput
                      value={entry.title}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          routes: {
                            ...p.routes,
                            [key]: { ...entry, title: e.target.value },
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Open Graph Title (Optional)">
                    <TextInput
                      value={entry.ogTitle}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          routes: {
                            ...p.routes,
                            [key]: { ...entry, ogTitle: e.target.value },
                          },
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field
                    label="Meta Description"
                    valueLength={entry.description.length}
                    recommendedMax={160}
                  >
                    <TextArea
                      rows={2}
                      value={entry.description}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          routes: {
                            ...p.routes,
                            [key]: { ...entry, description: e.target.value },
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Open Graph Description (Optional)">
                    <TextArea
                      rows={2}
                      value={entry.ogDescription}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          routes: {
                            ...p.routes,
                            [key]: { ...entry, ogDescription: e.target.value },
                          },
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Canonical URL Override">
                    <TextInput
                      value={entry.canonicalUrl}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          routes: {
                            ...p.routes,
                            [key]: { ...entry, canonicalUrl: e.target.value },
                          },
                        }))
                      }
                    />
                  </Field>
                  <Field label="OG Image URL Override">
                    <TextInput
                      value={entry.ogImageUrl}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          routes: {
                            ...p.routes,
                            [key]: { ...entry, ogImageUrl: e.target.value },
                          },
                        }))
                      }
                    />
                  </Field>
                </div>
              </div>
            );
          })}
        </CardBody>
      </Card>
    </div>
  );
}
