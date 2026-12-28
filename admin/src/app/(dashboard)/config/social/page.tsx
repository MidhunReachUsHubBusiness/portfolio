"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { SiteSettingsData } from "@portfolio/cms";
import { useSingletonEditor } from "@/lib/use-singleton-editor";
import { PublishBar } from "@/components/publish-bar";
import { SortableList } from "@/components/sortable-list";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  SelectInput,
  SkeletonBlock,
  TextInput,
} from "@/components/ui";

export default function SocialLinksPage() {
  const editor = useSingletonEditor<SiteSettingsData>("siteSettings");

  if (editor.loading || !editor.form || !editor.record) {
    return <SkeletonBlock className="h-96" />;
  }

  const ordered = [...editor.form.socialLinks].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  return (
    <div className="space-y-5">
      <PublishBar
        title="Social Links"
        subtitle="Manage GitHub, LinkedIn, Email, Resume, and custom links displayed in About and Contact."
        status={editor.record.status}
        hasUnpublishedChanges={editor.record.hasUnpublishedChanges}
        isDirty={editor.isDirty}
        version={editor.record.version}
        lastEditedAt={editor.record.lastEditedAt}
        publishedAt={editor.record.publishedAt}
        saving={editor.saving}
        entityType="siteSettings"
        onSaveDraft={editor.saveDraft}
        onPublish={editor.publish}
        onDiscard={editor.discard}
        onRestored={editor.reload}
      />

      <Card>
        <CardHeader
          title="Profiles & Links"
          description="Drag to reorder links; leave URL empty with Coming Soon checked to show 'soon' badge"
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                editor.setForm((p) => ({
                  ...p,
                  socialLinks: [
                    ...p.socialLinks,
                    {
                      id: `soc-${Date.now()}`,
                      label: "Website",
                      url: "",
                      icon: "globe",
                      kind: "website",
                      comingSoon: false,
                      isVisible: true,
                      showInAbout: true,
                      showInContact: true,
                      openInNewTab: true,
                      displayOrder: p.socialLinks.length,
                    },
                  ],
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Social Link
            </Button>
          }
        />
        <CardBody>
          <SortableList
            items={ordered}
            getId={(l) => l.id}
            onReorder={(next) =>
              editor.setForm((p) => ({
                ...p,
                socialLinks: next.map((x, idx) => ({
                  ...x,
                  displayOrder: idx,
                })),
              }))
            }
            renderItem={(link) => (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Label">
                    <TextInput
                      value={link.label}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          socialLinks: p.socialLinks.map((x) =>
                            x.id === link.id
                              ? { ...x, label: e.target.value }
                              : x,
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="URL">
                    <TextInput
                      value={link.url}
                      placeholder="https://... or mailto:..."
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          socialLinks: p.socialLinks.map((x) =>
                            x.id === link.id
                              ? { ...x, url: e.target.value }
                              : x,
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Kind">
                    <SelectInput
                      value={link.kind}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          socialLinks: p.socialLinks.map((x) =>
                            x.id === link.id
                              ? {
                                  ...x,
                                  kind: e.target
                                    .value as SiteSettingsData["socialLinks"][number]["kind"],
                                }
                              : x,
                          ),
                        }))
                      }
                    >
                      <option value="resume">Resume</option>
                      <option value="github">GitHub</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="website">Personal Website</option>
                      <option value="email">Email</option>
                      <option value="custom">Custom</option>
                    </SelectInput>
                  </Field>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <div className="flex flex-wrap gap-3">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={link.isVisible}
                        onChange={(e) =>
                          editor.setForm((p) => ({
                            ...p,
                            socialLinks: p.socialLinks.map((x) =>
                              x.id === link.id
                                ? { ...x, isVisible: e.target.checked }
                                : x,
                            ),
                          }))
                        }
                      />
                      Visible
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={link.comingSoon}
                        onChange={(e) =>
                          editor.setForm((p) => ({
                            ...p,
                            socialLinks: p.socialLinks.map((x) =>
                              x.id === link.id
                                ? { ...x, comingSoon: e.target.checked }
                                : x,
                            ),
                          }))
                        }
                      />
                      Coming Soon
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={link.showInAbout}
                        onChange={(e) =>
                          editor.setForm((p) => ({
                            ...p,
                            socialLinks: p.socialLinks.map((x) =>
                              x.id === link.id
                                ? { ...x, showInAbout: e.target.checked }
                                : x,
                            ),
                          }))
                        }
                      />
                      In About
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={link.showInContact}
                        onChange={(e) =>
                          editor.setForm((p) => ({
                            ...p,
                            socialLinks: p.socialLinks.map((x) =>
                              x.id === link.id
                                ? { ...x, showInContact: e.target.checked }
                                : x,
                            ),
                          }))
                        }
                      />
                      In Contact
                    </label>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      editor.setForm((p) => ({
                        ...p,
                        socialLinks: p.socialLinks.filter(
                          (x) => x.id !== link.id,
                        ),
                      }))
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </div>
            )}
          />
        </CardBody>
      </Card>
    </div>
  );
}
