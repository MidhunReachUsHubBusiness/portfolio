"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Archive, GraduationCap, Plus, Trash2 } from "lucide-react";
import type { EducationData } from "@portfolio/cms";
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
  SkeletonBlock,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

interface EduRecord {
  id: string;
  status: "draft" | "published" | "archived";
  displayOrder: number;
  draftData: EducationData;
  hasUnpublishedChanges: boolean;
  version: number;
  lastEditedAt: string | null;
  publishedAt: string | null;
}

const EMPTY_EDU: EducationData = {
  institutionName: "",
  institutionLogoUrl: "",
  degree: "",
  qualification: "",
  fieldOfStudy: "",
  location: "",
  startDate: "",
  endDate: "",
  yearLabel: "2024",
  isCurrent: false,
  grade: "",
  description: "",
  activities: [],
  certificates: [],
  displayOrder: 0,
  isVisible: true,
};

export default function EducationAdminPage() {
  const { toast, confirm } = useAdmin();
  const [items, setItems] = useState<EduRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<EducationData>(EMPTY_EDU);
  const [saving, setSaving] = useState(false);
  const [newActivity, setNewActivity] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/collection/education");
      const json = (await res.json()) as { items?: EduRecord[] };
      const list = json.items || [];
      setItems(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setForm(list[0].draftData);
      }
    } catch {
      toast({ kind: "error", title: "Failed to load education" });
    } finally {
      setLoading(false);
    }
  }, [selectedId, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeRecord = items.find((i) => i.id === selectedId) || null;

  function selectItem(item: EduRecord) {
    setSelectedId(item.id);
    setForm(item.draftData);
  }

  function startNew() {
    setSelectedId("new");
    setForm({ ...EMPTY_EDU, displayOrder: items.length });
  }

  async function save(mode: "draft" | "publish") {
    setSaving(true);
    try {
      if (selectedId === "new" || !activeRecord) {
        const res = await fetch("/api/collection/education", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: form,
            publishImmediately: mode === "publish",
          }),
        });
        const json = (await res.json()) as { item?: EduRecord; error?: string };
        if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
        toast({
          kind: "success",
          title:
            mode === "publish"
              ? "Education created and published"
              : "Education draft saved",
        });
        setSelectedId(json.item.id);
        setForm(json.item.draftData);
        await load();
        return;
      }

      const res = await fetch(`/api/collection/education/${activeRecord.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          data: form,
          expectedVersion: activeRecord.version,
        }),
      });
      const json = (await res.json()) as { item?: EduRecord; error?: string };
      if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
      toast({
        kind: "success",
        title:
          mode === "publish" ? "Education published" : "Education draft saved",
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

  async function handleDelete(item: EduRecord) {
    const ok = await confirm({
      title: `Delete "${item.draftData.degree || item.draftData.institutionName}"?`,
      description: "This removes the education entry from MongoDB.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    await fetch(`/api/collection/education/${item.id}`, { method: "DELETE" });
    toast({ kind: "success", title: "Education deleted" });
    if (selectedId === item.id) {
      setSelectedId(null);
      setForm(EMPTY_EDU);
    }
    await load();
  }

  async function handleReorder(next: EduRecord[]) {
    setItems(next.map((x, idx) => ({ ...x, displayOrder: idx })));
    await fetch("/api/collection/education/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((x) => x.id) }),
    });
    toast({ kind: "success", title: "Education order updated" });
    await load();
  }

  if (loading) return <SkeletonBlock className="h-96" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Journey Timeline
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Education Management
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Manage degrees, institutions, grades, activities, and certificates.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" /> Add Education
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {items.length === 0 ? (
            <EmptyState
              icon={<GraduationCap className="h-5 w-5" />}
              title="No education entries"
              description="Add academic qualifications and programmes."
              action={
                <Button variant="primary" size="sm" onClick={startNew}>
                  Add Education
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
                  onClick={() => selectItem(item)}
                  className={`cursor-pointer rounded-lg p-1 ${
                    selectedId === item.id ? "ring-1 ring-[var(--accent)]" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text)]">
                        {item.draftData.degree}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {item.draftData.institutionName} ·{" "}
                        {item.draftData.yearLabel}
                      </p>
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
                    ? "New Education"
                    : form.degree || "Edit Education"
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
                entityType="education"
                entityId={activeRecord?.id || "new"}
                previewSection="journey"
                onSaveDraft={() => save("draft")}
                onPublish={() => save("publish")}
                onRestored={load}
              />

              <Card>
                <CardHeader
                  title="Education Details"
                  action={
                    activeRecord && activeRecord.status !== "archived" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await fetch(
                            `/api/collection/education/${activeRecord.id}`,
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "archive" }),
                            },
                          );
                          toast({ kind: "info", title: "Archived education" });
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
                    <Field label="Degree / Title" required>
                      <TextInput
                        value={form.degree}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, degree: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Institution Name" required>
                      <TextInput
                        value={form.institutionName}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            institutionName: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Qualification">
                      <TextInput
                        value={form.qualification}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            qualification: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Field of Study">
                      <TextInput
                        value={form.fieldOfStudy}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            fieldOfStudy: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Location">
                      <TextInput
                        value={form.location}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, location: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Grade / CGPA (Optional)">
                      <TextInput
                        value={form.grade}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, grade: e.target.value }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Start Date">
                      <TextInput
                        value={form.startDate}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, startDate: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="End Date">
                      <TextInput
                        value={form.endDate}
                        disabled={form.isCurrent}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, endDate: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Timeline Year Label">
                      <TextInput
                        value={form.yearLabel}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, yearLabel: e.target.value }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <ToggleSwitch
                      label="Currently Studying"
                      checked={form.isCurrent}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, isCurrent: v }))
                      }
                    />
                    <ToggleSwitch
                      label="Visible on Portfolio"
                      checked={form.isVisible}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, isVisible: v }))
                      }
                    />
                  </div>

                  <MediaPickerField
                    label="Institution Logo"
                    value={form.institutionLogoUrl}
                    category="logos"
                    onChange={(url) =>
                      setForm((p) => ({ ...p, institutionLogoUrl: url }))
                    }
                  />

                  <Field label="Description">
                    <TextArea
                      rows={3}
                      value={form.description}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </Field>

                  <div className="space-y-2">
                    <label className="text-xs font-medium">Activities</label>
                    {form.activities.map((act, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <span className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5">
                          {act}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              activities: p.activities.filter(
                                (_, idx) => idx !== i,
                              ),
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <TextInput
                        value={newActivity}
                        placeholder="Add activity or club"
                        onChange={(e) => setNewActivity(e.target.value)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (!newActivity.trim()) return;
                          setForm((p) => ({
                            ...p,
                            activities: [...p.activities, newActivity.trim()],
                          }));
                          setNewActivity("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-[var(--border)] pt-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium">
                        Certificates
                      </label>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            certificates: [
                              ...p.certificates,
                              {
                                id: `cert-${Date.now()}`,
                                title: "Certificate",
                                url: "",
                              },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Certificate
                      </Button>
                    </div>
                    {form.certificates.map((cert, i) => (
                      <div key={cert.id} className="flex gap-2">
                        <TextInput
                          value={cert.title}
                          placeholder="Title"
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              certificates: p.certificates.map((c, idx) =>
                                idx === i ? { ...c, title: e.target.value } : c,
                              ),
                            }))
                          }
                        />
                        <TextInput
                          value={cert.url}
                          placeholder="URL"
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              certificates: p.certificates.map((c, idx) =>
                                idx === i ? { ...c, url: e.target.value } : c,
                              ),
                            }))
                          }
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              certificates: p.certificates.filter(
                                (_, idx) => idx !== i,
                              ),
                            }))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    ))}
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
