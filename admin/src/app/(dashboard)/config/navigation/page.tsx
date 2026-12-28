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

export default function NavigationConfigPage() {
  const editor = useSingletonEditor<SiteSettingsData>("siteSettings");

  if (editor.loading || !editor.form || !editor.record) {
    return <SkeletonBlock className="h-96" />;
  }

  const form = editor.form;
  const orderedSections = [...form.sections].sort((a, b) => a.order - b.order);
  const orderedCustom = [...form.customNavLinks].sort(
    (a, b) => a.order - b.order,
  );

  return (
    <div className="space-y-5">
      <PublishBar
        title="Navigation Configuration"
        subtitle="Control top navigation bar labels, floating dock labels, section visibility, and custom links."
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
          title="Portfolio Section Navigation & Visibility"
          description="Drag to reorder; hidden sections are automatically omitted from navigation and scroll routing without deleting data"
        />
        <CardBody>
          <SortableList
            items={orderedSections}
            getId={(s) => s.key}
            onReorder={(next) =>
              editor.setForm((p) => ({
                ...p,
                sections: next.map((s, idx) => ({ ...s, order: idx })),
              }))
            }
            renderItem={(sec) => (
              <div className="space-y-2.5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Section Key">
                    <TextInput value={sec.key} readOnly className="opacity-70" />
                  </Field>
                  <Field label="Top Nav Label">
                    <TextInput
                      value={sec.topNavLabel}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          sections: p.sections.map((s) =>
                            s.key === sec.key
                              ? { ...s, topNavLabel: e.target.value }
                              : s,
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Floating Dock Label">
                    <TextInput
                      value={sec.dockLabel}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          sections: p.sections.map((s) =>
                            s.key === sec.key
                              ? { ...s, dockLabel: e.target.value }
                              : s,
                          ),
                        }))
                      }
                    />
                  </Field>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-[var(--text-muted)]">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={sec.isVisible}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          sections: p.sections.map((s) =>
                            s.key === sec.key
                              ? { ...s, isVisible: e.target.checked }
                              : s,
                          ),
                        }))
                      }
                    />
                    Section Visible
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={sec.showInTopNav}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          sections: p.sections.map((s) =>
                            s.key === sec.key
                              ? { ...s, showInTopNav: e.target.checked }
                              : s,
                          ),
                        }))
                      }
                    />
                    Show in Top Nav
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={sec.showInDock}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          sections: p.sections.map((s) =>
                            s.key === sec.key
                              ? { ...s, showInDock: e.target.checked }
                              : s,
                          ),
                        }))
                      }
                    />
                    Show in Floating Dock
                  </label>
                </div>
              </div>
            )}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Custom Navigation Links"
          description="Optional external or custom links placed in the top nav or dock"
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                editor.setForm((p) => ({
                  ...p,
                  customNavLinks: [
                    ...p.customNavLinks,
                    {
                      id: `cnav-${Date.now()}`,
                      label: "Blog",
                      url: "https://",
                      openInNewTab: true,
                      placement: "top",
                      isVisible: true,
                      order: p.customNavLinks.length,
                    },
                  ],
                }))
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Custom Link
            </Button>
          }
        />
        <CardBody>
          {orderedCustom.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--text-muted)]">
              No custom navigation links added.
            </p>
          ) : (
            <SortableList
              items={orderedCustom}
              getId={(l) => l.id}
              onReorder={(next) =>
                editor.setForm((p) => ({
                  ...p,
                  customNavLinks: next.map((l, idx) => ({ ...l, order: idx })),
                }))
              }
              renderItem={(link) => (
                <div className="space-y-2.5">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <TextInput
                      value={link.label}
                      placeholder="Label"
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          customNavLinks: p.customNavLinks.map((x) =>
                            x.id === link.id
                              ? { ...x, label: e.target.value }
                              : x,
                          ),
                        }))
                      }
                    />
                    <TextInput
                      value={link.url}
                      placeholder="https://..."
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          customNavLinks: p.customNavLinks.map((x) =>
                            x.id === link.id
                              ? { ...x, url: e.target.value }
                              : x,
                          ),
                        }))
                      }
                    />
                    <SelectInput
                      value={link.placement}
                      onChange={(e) =>
                        editor.setForm((p) => ({
                          ...p,
                          customNavLinks: p.customNavLinks.map((x) =>
                            x.id === link.id
                              ? {
                                  ...x,
                                  placement: e.target.value as
                                    | "top"
                                    | "dock"
                                    | "both",
                                }
                              : x,
                          ),
                        }))
                      }
                    >
                      <option value="top">Top Nav Only</option>
                      <option value="dock">Dock Only</option>
                      <option value="both">Both</option>
                    </SelectInput>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <div className="flex gap-3">
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={link.isVisible}
                          onChange={(e) =>
                            editor.setForm((p) => ({
                              ...p,
                              customNavLinks: p.customNavLinks.map((x) =>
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
                          checked={link.openInNewTab}
                          onChange={(e) =>
                            editor.setForm((p) => ({
                              ...p,
                              customNavLinks: p.customNavLinks.map((x) =>
                                x.id === link.id
                                  ? { ...x, openInNewTab: e.target.checked }
                                  : x,
                              ),
                            }))
                          }
                        />
                        New Tab
                      </label>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        editor.setForm((p) => ({
                          ...p,
                          customNavLinks: p.customNavLinks.filter(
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
          )}
        </CardBody>
      </Card>
    </div>
  );
}
