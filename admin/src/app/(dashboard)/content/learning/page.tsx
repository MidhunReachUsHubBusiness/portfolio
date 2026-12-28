"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Archive, BookOpen, Plus, Trash2 } from "lucide-react";
import type { LearningData } from "@portfolio/cms";
import { useAdmin } from "@/components/providers";
import { PublishBar } from "@/components/publish-bar";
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

interface LearnRecord {
  id: string;
  status: "draft" | "published" | "archived";
  displayOrder: number;
  draftData: LearningData;
  hasUnpublishedChanges: boolean;
  version: number;
  lastEditedAt: string | null;
  publishedAt: string | null;
}

const EMPTY_LEARN: LearningData = {
  title: "",
  description: "",
  technology: "",
  category: "Engineering",
  learningStatus: "Currently learning",
  progressPercentage: 50,
  startDate: "",
  completionDate: "",
  resourceLinks: [],
  courseName: "",
  platform: "",
  instructor: "",
  certificates: [],
  notes: "",
  icon: "",
  displayOrder: 0,
  isVisible: true,
};

export default function LearningAdminPage() {
  const { toast, confirm } = useAdmin();
  const [items, setItems] = useState<LearnRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<LearningData>(EMPTY_LEARN);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/collection/learning");
      const json = (await res.json()) as { items?: LearnRecord[] };
      const list = json.items || [];
      setItems(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setForm(list[0].draftData);
      }
    } catch {
      toast({ kind: "error", title: "Failed to load learning topics" });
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
    setForm({ ...EMPTY_LEARN, displayOrder: items.length });
  }

  async function save(mode: "draft" | "publish") {
    setSaving(true);
    try {
      if (selectedId === "new" || !activeRecord) {
        const res = await fetch("/api/collection/learning", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: form,
            publishImmediately: mode === "publish",
          }),
        });
        const json = (await res.json()) as {
          item?: LearnRecord;
          error?: string;
        };
        if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
        toast({ kind: "success", title: "Learning topic saved" });
        setSelectedId(json.item.id);
        setForm(json.item.draftData);
        await load();
        return;
      }

      const res = await fetch(`/api/collection/learning/${activeRecord.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          data: form,
          expectedVersion: activeRecord.version,
        }),
      });
      const json = (await res.json()) as {
        item?: LearnRecord;
        error?: string;
      };
      if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
      toast({
        kind: "success",
        title:
          mode === "publish"
            ? "Learning topic published"
            : "Learning draft saved",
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

  async function handleDelete(item: LearnRecord) {
    const ok = await confirm({
      title: `Delete "${item.draftData.title}"?`,
      description: "This removes the learning topic from MongoDB.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    await fetch(`/api/collection/learning/${item.id}`, { method: "DELETE" });
    toast({ kind: "success", title: "Learning topic deleted" });
    if (selectedId === item.id) {
      setSelectedId(null);
      setForm(EMPTY_LEARN);
    }
    await load();
  }

  async function handleReorder(next: LearnRecord[]) {
    setItems(next.map((x, idx) => ({ ...x, displayOrder: idx })));
    await fetch("/api/collection/learning/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((x) => x.id) }),
    });
    toast({ kind: "success", title: "Learning order saved" });
    await load();
  }

  if (loading) return <SkeletonBlock className="h-96" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Continuous Growth
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Learning Management
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Manage study topics, courses, progress, resource links, and notes.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" /> Add Topic
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {items.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No learning topics"
              description="Add technologies or concepts you are exploring."
              action={
                <Button variant="primary" size="sm" onClick={startNew}>
                  Add Topic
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
              renderItem={(item, idx) => (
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
                    <div>
                      <p className="text-sm font-semibold">
                        <span className="mr-2 font-mono text-xs text-[var(--text-quiet)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {item.draftData.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {item.draftData.technology} ·{" "}
                        {item.draftData.learningStatus}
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
                    ? "New Learning Topic"
                    : form.title || "Edit Topic"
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
                entityType="learning"
                entityId={activeRecord?.id || "new"}
                previewSection="learning"
                onSaveDraft={() => save("draft")}
                onPublish={() => save("publish")}
                onRestored={load}
              />

              <Card>
                <CardHeader
                  title="Topic Details"
                  action={
                    activeRecord && activeRecord.status !== "archived" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await fetch(
                            `/api/collection/learning/${activeRecord.id}`,
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "archive" }),
                            },
                          );
                          toast({ kind: "info", title: "Archived topic" });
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
                    <Field label="Topic Title" required>
                      <TextInput
                        value={form.title}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, title: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Technology" required>
                      <TextInput
                        value={form.technology}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            technology: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Category">
                      <TextInput
                        value={form.category}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, category: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Learning Status">
                      <SelectInput
                        value={form.learningStatus}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            learningStatus: e.target
                              .value as LearningData["learningStatus"],
                          }))
                        }
                      >
                        <option value="Planning">Planning</option>
                        <option value="Currently learning">
                          Currently learning
                        </option>
                        <option value="In progress">In progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Paused">Paused</option>
                      </SelectInput>
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Progress (%)">
                      <TextInput
                        type="number"
                        min={0}
                        max={100}
                        value={form.progressPercentage}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            progressPercentage: Math.max(
                              0,
                              Math.min(100, Number(e.target.value) || 0),
                            ),
                          }))
                        }
                      />
                    </Field>
                    <Field label="Start Date">
                      <TextInput
                        value={form.startDate}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, startDate: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Completion Date">
                      <TextInput
                        value={form.completionDate}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            completionDate: e.target.value,
                          }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Course Name">
                      <TextInput
                        value={form.courseName}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, courseName: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Learning Platform">
                      <TextInput
                        value={form.platform}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, platform: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Instructor (Optional)">
                      <TextInput
                        value={form.instructor}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, instructor: e.target.value }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Icon / Symbol (Optional)">
                      <TextInput
                        value={form.icon}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, icon: e.target.value }))
                        }
                      />
                    </Field>
                    <div className="flex items-end">
                      <ToggleSwitch
                        label="Visible on Portfolio"
                        checked={form.isVisible}
                        onChange={(v) =>
                          setForm((p) => ({ ...p, isVisible: v }))
                        }
                      />
                    </div>
                  </div>

                  <Field label="Description">
                    <TextArea
                      rows={2}
                      value={form.description}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="Notes">
                    <TextArea
                      rows={2}
                      value={form.notes}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, notes: e.target.value }))
                      }
                    />
                  </Field>

                  {/* Resource Links */}
                  <div className="space-y-2 border-t border-[var(--border)] pt-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium">
                        Resource Links
                      </label>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            resourceLinks: [
                              ...p.resourceLinks,
                              { id: `res-${Date.now()}`, label: "", url: "" },
                            ],
                          }))
                        }
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Resource
                      </Button>
                    </div>
                    {form.resourceLinks.map((rl, i) => (
                      <div key={rl.id} className="flex gap-2">
                        <TextInput
                          value={rl.label}
                          placeholder="Resource title"
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              resourceLinks: p.resourceLinks.map((x, idx) =>
                                idx === i
                                  ? { ...x, label: e.target.value }
                                  : x,
                              ),
                            }))
                          }
                        />
                        <TextInput
                          value={rl.url}
                          placeholder="https://..."
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              resourceLinks: p.resourceLinks.map((x, idx) =>
                                idx === i ? { ...x, url: e.target.value } : x,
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
                              resourceLinks: p.resourceLinks.filter(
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
