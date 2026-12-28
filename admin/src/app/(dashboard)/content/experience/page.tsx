"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Archive,
  Briefcase,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import type { ExperienceData } from "@portfolio/cms";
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

interface ExpRecord {
  id: string;
  status: "draft" | "published" | "archived";
  displayOrder: number;
  draftData: ExperienceData;
  hasUnpublishedChanges: boolean;
  version: number;
  lastEditedAt: string | null;
  publishedAt: string | null;
}

const EMPTY_EXP: ExperienceData = {
  companyName: "",
  companyLogoUrl: "",
  position: "",
  employmentType: "Full-time",
  location: "",
  workMode: "onsite",
  startDate: "",
  endDate: "",
  yearLabel: "2025",
  isCurrent: false,
  shortDescription: "",
  detailedDescription: "",
  responsibilities: [],
  contributions: [],
  technologies: [],
  companyWebsite: "",
  displayOrder: 0,
  isVisible: true,
};

export default function ExperienceAdminPage() {
  const { toast, confirm } = useAdmin();
  const [items, setItems] = useState<ExpRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<ExperienceData>(EMPTY_EXP);
  const [saving, setSaving] = useState(false);
  const [newResp, setNewResp] = useState("");
  const [newContrib, setNewContrib] = useState("");
  const [newTech, setNewTech] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/collection/experiences");
      const json = (await res.json()) as { items?: ExpRecord[] };
      const list = json.items || [];
      setItems(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setForm(list[0].draftData);
      }
    } catch {
      toast({ kind: "error", title: "Failed to load experiences" });
    } finally {
      setLoading(false);
    }
  }, [selectedId, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeRecord = items.find((i) => i.id === selectedId) || null;

  function selectItem(item: ExpRecord) {
    setSelectedId(item.id);
    setForm(item.draftData);
  }

  function startNew() {
    setSelectedId("new");
    setForm({ ...EMPTY_EXP, displayOrder: items.length });
  }

  async function save(mode: "draft" | "publish") {
    setSaving(true);
    try {
      if (selectedId === "new" || !activeRecord) {
        const res = await fetch("/api/collection/experiences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: form,
            publishImmediately: mode === "publish",
          }),
        });
        const json = (await res.json()) as {
          item?: ExpRecord;
          error?: string;
        };
        if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
        toast({
          kind: "success",
          title:
            mode === "publish"
              ? "Experience created and published"
              : "Experience draft created",
        });
        setSelectedId(json.item.id);
        setForm(json.item.draftData);
        await load();
        return;
      }

      const res = await fetch(`/api/collection/experiences/${activeRecord.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          data: form,
          expectedVersion: activeRecord.version,
        }),
      });
      const json = (await res.json()) as { item?: ExpRecord; error?: string };
      if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
      toast({
        kind: "success",
        title:
          mode === "publish" ? "Experience published" : "Experience draft saved",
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

  async function handleDelete(item: ExpRecord) {
    const ok = await confirm({
      title: `Delete "${item.draftData.position || item.draftData.companyName}"?`,
      description: "This removes the experience entry from MongoDB.",
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    await fetch(`/api/collection/experiences/${item.id}`, { method: "DELETE" });
    toast({ kind: "success", title: "Experience deleted" });
    if (selectedId === item.id) {
      setSelectedId(null);
      setForm(EMPTY_EXP);
    }
    await load();
  }

  async function handleReorder(next: ExpRecord[]) {
    setItems(next.map((x, idx) => ({ ...x, displayOrder: idx })));
    await fetch("/api/collection/experiences/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((x) => x.id) }),
    });
    toast({ kind: "success", title: "Experience order updated" });
    await load();
  }

  if (loading) {
    return <SkeletonBlock className="h-96" />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Journey Timeline
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Experience Management
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Manage work roles, responsibilities, contributions, and timeline
            order.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" /> Add Experience
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-3 lg:col-span-5">
          {items.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="h-5 w-5" />}
              title="No experience entries"
              description="Add a professional role or internship."
              action={
                <Button variant="primary" size="sm" onClick={startNew}>
                  Add Experience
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
                        {item.draftData.position}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {item.draftData.companyName} · {item.draftData.yearLabel}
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

        {/* Right Editor */}
        <div className="lg:col-span-7">
          {(selectedId === "new" || activeRecord) && (
            <div>
              <PublishBar
                title={
                  selectedId === "new"
                    ? "New Experience"
                    : form.position || "Edit Experience"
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
                entityType="experiences"
                entityId={activeRecord?.id || "new"}
                previewSection="journey"
                onSaveDraft={() => save("draft")}
                onPublish={() => save("publish")}
                onRestored={load}
              />

              <Card>
                <CardHeader
                  title="Role Details"
                  action={
                    activeRecord && activeRecord.status !== "archived" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await fetch(
                            `/api/collection/experiences/${activeRecord.id}`,
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "archive" }),
                            },
                          );
                          toast({ kind: "info", title: "Archived experience" });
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
                    <Field label="Position / Role" required>
                      <TextInput
                        value={form.position}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, position: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Company Name" required>
                      <TextInput
                        value={form.companyName}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            companyName: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Employment Type">
                      <TextInput
                        value={form.employmentType}
                        placeholder="Full-time, Contract, Internship..."
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            employmentType: e.target.value,
                          }))
                        }
                      />
                    </Field>
                    <Field label="Work Mode">
                      <SelectInput
                        value={form.workMode}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            workMode: e.target
                              .value as ExperienceData["workMode"],
                          }))
                        }
                      >
                        <option value="onsite">Onsite</option>
                        <option value="hybrid">Hybrid</option>
                        <option value="remote">Remote</option>
                      </SelectInput>
                    </Field>
                    <Field label="Location">
                      <TextInput
                        value={form.location}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, location: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Company Website">
                      <TextInput
                        value={form.companyWebsite}
                        placeholder="https://..."
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            companyWebsite: e.target.value,
                          }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Start Date">
                      <TextInput
                        value={form.startDate}
                        placeholder="2024-01"
                        onChange={(e) =>
                          setForm((p) => ({ ...p, startDate: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="End Date">
                      <TextInput
                        value={form.endDate}
                        disabled={form.isCurrent}
                        placeholder={form.isCurrent ? "Present" : "2025-06"}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, endDate: e.target.value }))
                        }
                      />
                    </Field>
                    <Field label="Timeline Year Label">
                      <TextInput
                        value={form.yearLabel}
                        placeholder="2024 or YYYY"
                        onChange={(e) =>
                          setForm((p) => ({ ...p, yearLabel: e.target.value }))
                        }
                      />
                    </Field>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <ToggleSwitch
                      label="Currently Working Here"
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
                    label="Company Logo"
                    value={form.companyLogoUrl}
                    category="logos"
                    onChange={(url) =>
                      setForm((p) => ({ ...p, companyLogoUrl: url }))
                    }
                  />

                  <Field label="Short Description">
                    <TextArea
                      rows={2}
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          shortDescription: e.target.value,
                        }))
                      }
                    />
                  </Field>
                  <Field label="Detailed Description">
                    <TextArea
                      rows={3}
                      value={form.detailedDescription}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          detailedDescription: e.target.value,
                        }))
                      }
                    />
                  </Field>

                  {/* Responsibilities */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium">
                      Responsibilities
                    </label>
                    {form.responsibilities.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <span className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5">
                          {r}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              responsibilities: p.responsibilities.filter(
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
                        value={newResp}
                        placeholder="Add responsibility"
                        onChange={(e) => setNewResp(e.target.value)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (!newResp.trim()) return;
                          setForm((p) => ({
                            ...p,
                            responsibilities: [
                              ...p.responsibilities,
                              newResp.trim(),
                            ],
                          }));
                          setNewResp("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>

                  {/* Contributions */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium">Contributions</label>
                    {form.contributions.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <span className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5">
                          {c}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              contributions: p.contributions.filter(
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
                        value={newContrib}
                        placeholder="Add key contribution"
                        onChange={(e) => setNewContrib(e.target.value)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (!newContrib.trim()) return;
                          setForm((p) => ({
                            ...p,
                            contributions: [
                              ...p.contributions,
                              newContrib.trim(),
                            ],
                          }));
                          setNewContrib("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>

                  {/* Technologies */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium">
                      Technologies Used (badges shown on timeline card)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {form.technologies.map((t, i) => (
                        <span
                          key={t + i}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs"
                        >
                          {t}
                          <button
                            type="button"
                            onClick={() =>
                              setForm((p) => ({
                                ...p,
                                technologies: p.technologies.filter(
                                  (_, idx) => idx !== i,
                                ),
                              }))
                            }
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <TextInput
                        value={newTech}
                        placeholder="Add technology"
                        onChange={(e) => setNewTech(e.target.value)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (!newTech.trim()) return;
                          setForm((p) => ({
                            ...p,
                            technologies: [
                              ...p.technologies,
                              newTech.trim(),
                            ],
                          }));
                          setNewTech("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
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
