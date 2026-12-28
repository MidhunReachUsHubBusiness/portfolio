"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Archive, Award, Plus, Trash2 } from "lucide-react";
import type { AchievementData } from "@portfolio/cms";
import { useAdmin } from "@/components/providers";
import { PublishBar } from "@/components/publish-bar";
import { MediaPickerField } from "@/components/media-picker";
import { SortableList } from "@/components/sortable-list";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Field,
  SelectInput,
  SkeletonBlock,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

interface AchRecord {
  id: string;
  status: "draft" | "published" | "archived";
  displayOrder: number;
  draftData: AchievementData;
  hasUnpublishedChanges: boolean;
  version: number;
  lastEditedAt: string | null;
  publishedAt: string | null;
}

const EMPTY_ACH: AchievementData = {
  title: "",
  shortTitle: "",
  description: "",
  category: "Certification",
  achievementDate: "",
  issuingOrganization: "",
  imageUrl: "",
  certificateUrl: "",
  credentialId: "",
  verificationUrl: "",
  numericalValue: "01",
  numericalSuffix: "",
  supportingCaption: "",
  icon: "★",
  isFeatured: true,
  isSample: false,
  displayOrder: 0,
  isVisible: true,
};

export default function AchievementsAdminPage() {
  const { toast, confirm } = useAdmin();
  const [items, setItems] = useState<AchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<AchievementData>(EMPTY_ACH);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/collection/achievements");
      const json = (await res.json()) as { items?: AchRecord[] };
      const list = json.items || [];
      setItems(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setForm(list[0].draftData);
      }
    } catch {
      toast({ kind: "error", title: "Failed to load achievements" });
    } finally {
      setLoading(false);
    }
  }, [selectedId, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeRecord = items.find((i) => i.id === selectedId) || null;

  function startNew() {
    setSelectedId("new");
    setForm({ ...EMPTY_ACH, displayOrder: items.length });
  }

  async function save(mode: "draft" | "publish") {
    setSaving(true);
    try {
      if (selectedId === "new" || !activeRecord) {
        const res = await fetch("/api/collection/achievements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: form,
            publishImmediately: mode === "publish",
          }),
        });
        const json = (await res.json()) as { item?: AchRecord; error?: string };
        if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
        toast({ kind: "success", title: "Achievement saved" });
        setSelectedId(json.item.id);
        setForm(json.item.draftData);
        await load();
        return;
      }

      const res = await fetch(
        `/api/collection/achievements/${activeRecord.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            data: form,
            expectedVersion: activeRecord.version,
          }),
        },
      );
      const json = (await res.json()) as { item?: AchRecord; error?: string };
      if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
      toast({
        kind: "success",
        title:
          mode === "publish"
            ? "Achievement published"
            : "Achievement draft saved",
      });
      setForm(json.item.draftData);
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: AchRecord) {
    const ok = await confirm({
      title: `Delete "${item.draftData.title}"?`,
      description: "This removes the achievement card from MongoDB.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    await fetch(`/api/collection/achievements/${item.id}`, {
      method: "DELETE",
    });
    toast({ kind: "success", title: "Achievement deleted" });
    if (selectedId === item.id) {
      setSelectedId(null);
      setForm(EMPTY_ACH);
    }
    await load();
  }

  async function handleReorder(next: AchRecord[]) {
    setItems(next.map((x, idx) => ({ ...x, displayOrder: idx })));
    await fetch("/api/collection/achievements/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((x) => x.id) }),
    });
    toast({ kind: "success", title: "Achievements reordered" });
    await load();
  }

  if (loading) return <SkeletonBlock className="h-96" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            3D Layered Milestone Cards
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Achievements &amp; Milestones
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Manage verified awards, certifications, statistics, and 3D card
            values.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" /> Add Achievement
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {items.length === 0 ? (
            <EmptyState
              icon={<Award className="h-5 w-5" />}
              title="No achievements yet"
              description="Add verified milestones, awards, or project metrics."
              action={
                <Button variant="primary" size="sm" onClick={startNew}>
                  Add Achievement
                </Button>
              }
            />
          ) : (
            <SortableList
              items={[...items].sort(
                (a, b) => a.displayOrder - b.displayOrder,
              )}
              getId={(x) => x.id}
              onReorder={(next) => void handleReorder(next)}
              renderItem={(item) => (
                <div
                  onClick={() => {
                    setSelectedId(item.id);
                    setForm(item.draftData);
                  }}
                  className={`cursor-pointer rounded-lg p-1 ${
                    selectedId === item.id ? "ring-1 ring-[var(--accent)]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--surface-subtle)] text-sm">
                        {item.draftData.icon || "★"}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">
                          {item.draftData.title}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {item.draftData.numericalValue}
                          {item.draftData.numericalSuffix} ·{" "}
                          {item.draftData.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <StatusBadge tone={item.status}>{item.status}</StatusBadge>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDelete(item);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            />
          )}
        </div>

        <div className="lg:col-span-7">
          {(selectedId === "new" || activeRecord) && (
            <div>
              <PublishBar
                title={
                  selectedId === "new"
                    ? "New Achievement"
                    : form.title || "Edit Achievement"
                }
                status={activeRecord?.status || "draft"}
                hasUnpublishedChanges={
                  activeRecord?.hasUnpublishedChanges ?? false
                }
                isDirty={
                  activeRecord
                    ? JSON.stringify(form) !==
                      JSON.stringify(activeRecord.draftData)
                    : true
                }
                version={activeRecord?.version ?? 1}
                lastEditedAt={activeRecord?.lastEditedAt ?? null}
                publishedAt={activeRecord?.publishedAt ?? null}
                saving={saving}
                entityType="achievements"
                entityId={activeRecord?.id || "new"}
                previewSection="achievements"
                onSaveDraft={() => save("draft")}
                onPublish={() => save("publish")}
                onRestored={load}
              />

              <Card>
                <CardHeader
                  title="Milestone / Credential Details"
                  action={
                    activeRecord && activeRecord.status !== "archived" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await fetch(
                            `/api/collection/achievements/${activeRecord.id}`,
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "archive" }),
                            },
                          );
                          toast({ kind: "info", title: "Archived achievement" });
                          await load();
                        }}
                      >
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </Button>
                    ) : null
                  }
                />
                <CardBody className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Achievement Title" required>
                      <TextInput
                        value={form.title}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, title: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Short Title / Card Category Label">
                      <TextInput
                        value={form.shortTitle}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, shortTitle: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Category">
                      <SelectInput
                        value={form.category}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            category: e.target
                              .value as AchievementData["category"],
                          }))
                        }
                      >
                        <option value="Certification">Certification</option>
                        <option value="Award">Award</option>
                        <option value="Hackathon">Hackathon</option>
                        <option value="Competition">Competition</option>
                        <option value="Professional milestone">
                          Professional milestone
                        </option>
                        <option value="Personal milestone">
                          Personal milestone
                        </option>
                        <option value="Project statistic">
                          Project statistic
                        </option>
                      </SelectInput>
                    </Field>
                    <Field label="Icon / Glyph">
                      <TextInput
                        value={form.icon}
                        placeholder="⌘, ✳, ≋, ↔, ◐, ↵"
                        onChange={(e) =>
                          setForm((p) => ({ ...p, icon: e.target.value }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Numerical Value (Large Card Stat)">
                      <TextInput
                        value={form.numericalValue}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            numericalValue: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Numerical Suffix">
                      <TextInput
                        value={form.numericalSuffix}
                        placeholder="+, %, k"
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            numericalSuffix: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Supporting Caption">
                      <TextInput
                        value={form.supportingCaption}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            supportingCaption: e.target.value,
                          }))
                        }
                      />
                    </Field>
                  </div>

                  <Field label="Description" required>
                    <TextArea
                      rows={2}
                      value={form.description}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Issuing Organization">
                      <TextInput
                        value={form.issuingOrganization}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            issuingOrganization: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Achievement Date">
                      <TextInput
                        value={form.achievementDate}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            achievementDate: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Credential ID">
                      <TextInput
                        value={form.credentialId}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            credentialId: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Verification URL">
                      <TextInput
                        value={form.verificationUrl}
                        placeholder="https://..."
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            verificationUrl: e.target.value,
                          }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <MediaPickerField
                      label="Achievement Image"
                      value={form.imageUrl}
                      category="achievements"
                      onChange={(url) =>
                        setForm((p) => ({ ...p, imageUrl: url }))
                      }
                    />
                    <MediaPickerField
                      label="Certificate File / Image"
                      value={form.certificateUrl}
                      accept="image/*,application/pdf"
                      category="certificates"
                      onChange={(url) =>
                        setForm((p) => ({ ...p, certificateUrl: url }))
                      }
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <ToggleSwitch
                      label="Visible"
                      checked={form.isVisible}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, isVisible: v }))
                      }
                    />
                    <ToggleSwitch
                      label="Featured"
                      checked={form.isFeatured}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, isFeatured: v }))
                      }
                    />
                    <ToggleSwitch
                      label="Sample Label"
                      checked={form.isSample}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, isSample: v }))
                      }
                    />
                  </div>
                </CardBody>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
