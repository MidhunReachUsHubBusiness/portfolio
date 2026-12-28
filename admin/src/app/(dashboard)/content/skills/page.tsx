"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Plus, Send, Trash2 } from "lucide-react";
import {
  slugify,
  type SkillCategoryData,
  type SkillData,
} from "@portfolio/cms";
import { useAdmin } from "@/components/providers";
import { SortableList } from "@/components/sortable-list";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  SelectInput,
  SkeletonBlock,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

interface SkillRecord {
  id: string;
  slug: string;
  status: "draft" | "published" | "archived";
  gridRow: number;
  gridColumn: number;
  draftData: SkillData;
  hasUnpublishedChanges: boolean;
  version: number;
}

interface CategoryRecord {
  id: string;
  slug: string;
  status: "draft" | "published" | "archived";
  displayOrder: number;
  draftData: SkillCategoryData;
  version: number;
}

const APPROVED_PALETTE = [
  { label: "Obsidian (#241e22)", bg: "#241e22", fg: "#ffffff" },
  { label: "Burgundy (#701c2c)", bg: "#701c2c", fg: "#ffffff" },
  { label: "Crimson (#ad233b)", bg: "#ad233b", fg: "#ffffff" },
  { label: "Rose (#efa5ac)", bg: "#efa5ac", fg: "#261c20" },
  { label: "Blush (#fad4d4)", bg: "#fad4d4", fg: "#261c20" },
  { label: "Stone (#e7deda)", bg: "#e7deda", fg: "#261c20" },
];

export default function SkillsAdminPage() {
  const { toast, confirm } = useAdmin();
  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"matrix" | "categories">("matrix");
  const [filterCat, setFilterCat] = useState<string>("all");
  const [moveSourceId, setMoveSourceId] = useState<string | null>(null);

  const [selectedSkillId, setSelectedSkillId] = useState<string | "new" | null>(
    null,
  );
  const [skillForm, setSkillForm] = useState<SkillData>({
    name: "",
    symbol: "",
    skillNumber: 1,
    icon: "",
    categorySlug: "core",
    description: "",
    technologyDetails: "",
    experienceLevel: "",
    yearsOfExperience: "",
    docsUrl: "",
    gridRow: 1,
    gridColumn: 1,
    displayOrder: 0,
    isVisible: true,
  });

  const [selectedCatId, setSelectedCatId] = useState<string | "new" | null>(
    null,
  );
  const [catForm, setCatForm] = useState<SkillCategoryData>({
    name: "",
    slug: "",
    colorHex: "#241e22",
    textColorHex: "#ffffff",
    badgeShapeIndex: 0,
    description: "",
    displayOrder: 0,
    isVisible: true,
  });

  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([
        fetch("/api/collection/skills"),
        fetch("/api/collection/skillCategories"),
      ]);
      const sJson = (await sRes.json()) as { items?: SkillRecord[] };
      const cJson = (await cRes.json()) as { items?: CategoryRecord[] };
      const loadedSkills = (sJson.items || []).filter(
        (s) => s.status !== "archived",
      );
      const loadedCats = (cJson.items || []).filter(
        (c) => c.status !== "archived",
      );
      setSkills(loadedSkills);
      setCategories(loadedCats);
      if (loadedSkills.length > 0 && !selectedSkillId) {
        setSelectedSkillId(loadedSkills[0].id);
        setSkillForm(loadedSkills[0].draftData);
      }
      if (loadedCats.length > 0 && !selectedCatId) {
        setSelectedCatId(loadedCats[0].id);
        setCatForm(loadedCats[0].draftData);
      }
    } catch {
      toast({ kind: "error", title: "Failed to load skills" });
    } finally {
      setLoading(false);
    }
  }, [selectedCatId, selectedSkillId, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const maxRow = useMemo(() => {
    const highest = skills.reduce(
      (acc, s) => Math.max(acc, s.draftData.gridRow),
      4,
    );
    return Math.min(8, Math.max(4, highest + 1));
  }, [skills]);

  const catMap = useMemo(() => {
    const m = new Map<string, SkillCategoryData>();
    for (const c of categories) {
      m.set(c.slug, c.draftData);
    }
    return m;
  }, [categories]);

  const activeSkillRecord =
    skills.find((s) => s.id === selectedSkillId) || null;
  const activeCatRecord =
    categories.find((c) => c.id === selectedCatId) || null;

  async function handleCellClick(row: number, col: number, occupant?: SkillRecord) {
    if (moveSourceId) {
      setSaving(true);
      try {
        const res = await fetch("/api/skills/move", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skillId: moveSourceId,
            targetRow: row,
            targetColumn: col,
            publishImmediately: true,
          }),
        });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) throw new Error(json.error || "Move failed");
        toast({
          kind: "success",
          title: occupant
            ? `Swapped skill into Row ${row}, Col ${col}`
            : `Moved skill to Row ${row}, Col ${col}`,
        });
        setMoveSourceId(null);
        await load();
      } catch (err) {
        toast({
          kind: "error",
          title: err instanceof Error ? err.message : "Move failed",
        });
      } finally {
        setSaving(false);
      }
      return;
    }

    if (occupant) {
      setSelectedSkillId(occupant.id);
      setSkillForm(occupant.draftData);
    } else {
      setSelectedSkillId("new");
      setSkillForm({
        name: "",
        symbol: "",
        skillNumber: skills.length + 1,
        icon: "",
        categorySlug: categories[0]?.slug || "core",
        description: "",
        technologyDetails: "",
        experienceLevel: "",
        yearsOfExperience: "",
        docsUrl: "",
        gridRow: row,
        gridColumn: col,
        displayOrder: skills.length,
        isVisible: true,
      });
    }
  }

  async function saveSkill(mode: "draft" | "publish") {
    setSaving(true);
    try {
      if (selectedSkillId === "new" || !activeSkillRecord) {
        const res = await fetch("/api/collection/skills", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: skillForm,
            publishImmediately: mode === "publish",
          }),
        });
        const json = (await res.json()) as {
          item?: SkillRecord;
          error?: string;
        };
        if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
        toast({
          kind: "success",
          title:
            mode === "publish" ? "Skill created & published" : "Skill drafted",
        });
        setSelectedSkillId(json.item.id);
        setSkillForm(json.item.draftData);
        await load();
        return;
      }

      const res = await fetch(`/api/collection/skills/${activeSkillRecord.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          data: skillForm,
          expectedVersion: activeSkillRecord.version,
        }),
      });
      const json = (await res.json()) as { item?: SkillRecord; error?: string };
      if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
      toast({
        kind: "success",
        title: mode === "publish" ? "Skill published" : "Skill draft saved",
      });
      setSkillForm(json.item.draftData);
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

  async function deleteSkill(item: SkillRecord) {
    const ok = await confirm({
      title: `Delete "${item.draftData.name}"?`,
      description:
        "This removes the skill from the periodic table (it becomes an empty slot).",
      confirmLabel: "Delete Skill",
      destructive: true,
    });
    if (!ok) return;
    await fetch(`/api/collection/skills/${item.id}`, { method: "DELETE" });
    toast({ kind: "success", title: "Skill deleted" });
    setSelectedSkillId(null);
    await load();
  }

  async function saveCategory(mode: "draft" | "publish") {
    setSaving(true);
    try {
      const payload = {
        ...catForm,
        slug: catForm.slug || slugify(catForm.name),
      };
      if (selectedCatId === "new" || !activeCatRecord) {
        const res = await fetch("/api/collection/skillCategories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: payload,
            publishImmediately: mode === "publish",
          }),
        });
        const json = (await res.json()) as {
          item?: CategoryRecord;
          error?: string;
        };
        if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
        toast({ kind: "success", title: "Category created" });
        setSelectedCatId(json.item.id);
        setCatForm(json.item.draftData);
        await load();
        return;
      }

      const res = await fetch(
        `/api/collection/skillCategories/${activeCatRecord.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            data: payload,
            expectedVersion: activeCatRecord.version,
          }),
        },
      );
      const json = (await res.json()) as {
        item?: CategoryRecord;
        error?: string;
      };
      if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
      toast({ kind: "success", title: "Category updated" });
      setCatForm(json.item.draftData);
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

  async function deleteCategory(cat: CategoryRecord) {
    const ok = await confirm({
      title: `Delete category "${cat.draftData.name}"?`,
      description:
        "Deletion is blocked automatically if any active skill belongs to this category.",
      confirmLabel: "Delete Category",
      destructive: true,
    });
    if (!ok) return;
    const res = await fetch(`/api/collection/skillCategories/${cat.id}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast({
        kind: "error",
        title: json.error || "Cannot delete category",
      });
      return;
    }
    toast({ kind: "success", title: "Category deleted" });
    setSelectedCatId(null);
    await load();
  }

  if (loading) return <SkeletonBlock className="h-[520px]" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            8-Column Periodic Matrix
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Skills &amp; Categories
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Select any cell to edit, add into an empty cell, or swap positions
            without overlaps.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={tab === "matrix" ? "primary" : "outline"}
            onClick={() => setTab("matrix")}
          >
            Periodic Table Editor
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tab === "categories" ? "primary" : "outline"}
            onClick={() => setTab("categories")}
          >
            Categories ({categories.length})
          </Button>
        </div>
      </div>

      {tab === "matrix" ? (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* 8-Column Periodic Grid */}
          <div className="space-y-4 xl:col-span-8">
            <Card>
              <CardHeader
                title="Periodic Table Layout (8 Columns)"
                description={
                  moveSourceId
                    ? "Click any target cell to move or swap positions (Esc/Cancel to abort)"
                    : "Click an element to edit or an empty cell (+) to place a new skill"
                }
                action={
                  moveSourceId ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => setMoveSourceId(null)}
                    >
                      Cancel Move
                    </Button>
                  ) : null
                }
              />
              <CardBody className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterCat("all")}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      filterCat === "all"
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--surface-elevated)] text-[var(--text-muted)]"
                    }`}
                  >
                    All ({skills.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() =>
                        setFilterCat(
                          filterCat === cat.slug ? "all" : cat.slug,
                        )
                      }
                      className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 text-xs font-medium"
                      style={
                        filterCat === cat.slug
                          ? {
                              backgroundColor: cat.draftData.colorHex,
                              color: cat.draftData.textColorHex,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-xs"
                        style={{ backgroundColor: cat.draftData.colorHex }}
                      />
                      {cat.draftData.name}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto pb-2">
                  <div className="grid min-w-[640px] grid-cols-8 gap-2">
                    {Array.from({ length: maxRow }, (_, rIdx) =>
                      Array.from({ length: 8 }, (_, cIdx) => {
                        const row = rIdx + 1;
                        const col = cIdx + 1;
                        const cellSkill = skills.find(
                          (s) =>
                            s.draftData.gridRow === row &&
                            s.draftData.gridColumn === col,
                        );
                        const cat = cellSkill
                          ? catMap.get(cellSkill.draftData.categorySlug)
                          : undefined;
                        const dimmed =
                          cellSkill &&
                          filterCat !== "all" &&
                          cellSkill.draftData.categorySlug !== filterCat;
                        const isSelected = cellSkill?.id === selectedSkillId;
                        const isMoving = cellSkill?.id === moveSourceId;

                        return (
                          <button
                            key={`${row}-${col}`}
                            type="button"
                            onClick={() =>
                              void handleCellClick(row, col, cellSkill)
                            }
                            style={
                              cellSkill && cat
                                ? {
                                    backgroundColor: cat.colorHex,
                                    color: cat.textColorHex,
                                  }
                                : undefined
                            }
                            className={`flex aspect-[0.94] cursor-pointer flex-col items-start justify-between rounded-xl border p-2 text-left transition-all ${
                              cellSkill
                                ? "border-transparent shadow-xs hover:scale-[1.03]"
                                : "border-dashed border-[var(--border)] bg-[var(--surface-elevated)]/40 text-[var(--text-quiet)] hover:border-[var(--accent)] hover:text-[var(--accent-bright)]"
                            } ${dimmed ? "opacity-20" : ""} ${
                              isSelected
                                ? "ring-2 ring-[var(--accent-bright)] ring-offset-2 ring-offset-[var(--surface)]"
                                : ""
                            } ${isMoving ? "animate-pulse ring-2 ring-amber-400" : ""}`}
                          >
                            {cellSkill ? (
                              <>
                                <span className="font-mono text-[10px] opacity-80">
                                  {String(
                                    cellSkill.draftData.skillNumber,
                                  ).padStart(2, "0")}
                                </span>
                                <b className="text-lg font-bold tracking-tight leading-none">
                                  {cellSkill.draftData.symbol}
                                </b>
                                <span className="w-full truncate text-[10px] font-medium opacity-90">
                                  {cellSkill.draftData.name}
                                </span>
                              </>
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-[10px]">
                                <Plus className="h-3.5 w-3.5" />
                                <span className="font-mono">
                                  {row},{col}
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      }),
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Right Skill Inspector / Editor */}
          <div className="xl:col-span-4">
            <Card>
              <CardHeader
                title={
                  selectedSkillId === "new"
                    ? `New Skill (R${skillForm.gridRow}, C${skillForm.gridColumn})`
                    : skillForm.name || "Select a Cell"
                }
                action={
                  activeSkillRecord ? (
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        title="Move or swap grid cell"
                        onClick={() => setMoveSourceId(activeSkillRecord.id)}
                      >
                        <ArrowRightLeft className="h-3.5 w-3.5" /> Move
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => void deleteSkill(activeSkillRecord)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </Button>
                    </div>
                  ) : null
                }
              />
              <CardBody className="space-y-3.5">
                {!selectedSkillId ? (
                  <p className="py-10 text-center text-xs text-[var(--text-muted)]">
                    Select any cell on the periodic grid to edit or add a
                    skill.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Skill Name" required>
                        <TextInput
                          value={skillForm.name}
                          onChange={(e) =>
                            setSkillForm((p) => ({
                              ...p,
                              name: e.target.value,
                            }))
                          }
                        />
                      </Field>
                      <Field label="Symbol (2–4 chars)" required>
                        <TextInput
                          value={skillForm.symbol}
                          maxLength={6}
                          onChange={(e) =>
                            setSkillForm((p) => ({
                              ...p,
                              symbol: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <Field label="Number">
                        <TextInput
                          type="number"
                          min={1}
                          value={skillForm.skillNumber}
                          onChange={(e) =>
                            setSkillForm((p) => ({
                              ...p,
                              skillNumber: Number(e.target.value) || 1,
                            }))
                          }
                        />
                      </Field>
                      <Field label="Grid Row">
                        <TextInput
                          type="number"
                          min={1}
                          max={12}
                          value={skillForm.gridRow}
                          onChange={(e) =>
                            setSkillForm((p) => ({
                              ...p,
                              gridRow: Math.max(
                                1,
                                Math.min(12, Number(e.target.value) || 1),
                              ),
                            }))
                          }
                        />
                      </Field>
                      <Field label="Grid Col (1–8)">
                        <TextInput
                          type="number"
                          min={1}
                          max={8}
                          value={skillForm.gridColumn}
                          onChange={(e) =>
                            setSkillForm((p) => ({
                              ...p,
                              gridColumn: Math.max(
                                1,
                                Math.min(8, Number(e.target.value) || 1),
                              ),
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <Field label="Category">
                      <SelectInput
                        value={skillForm.categorySlug}
                        onChange={(e) =>
                          setSkillForm((p) => ({
                            ...p,
                            categorySlug: e.target.value,
                          }))
                        }
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.draftData.name}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>

                    <Field label="Description" required>
                      <TextArea
                        rows={2}
                        value={skillForm.description}
                        onChange={(e) =>
                          setSkillForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <Field label="Technology Details (Optional)">
                      <TextArea
                        rows={2}
                        value={skillForm.technologyDetails}
                        onChange={(e) =>
                          setSkillForm((p) => ({
                            ...p,
                            technologyDetails: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Experience Level">
                        <TextInput
                          value={skillForm.experienceLevel}
                          placeholder="Advanced"
                          onChange={(e) =>
                            setSkillForm((p) => ({
                              ...p,
                              experienceLevel: e.target.value,
                            }))
                          }
                        />
                      </Field>
                      <Field label="Years">
                        <TextInput
                          value={skillForm.yearsOfExperience}
                          placeholder="3+ yrs"
                          onChange={(e) =>
                            setSkillForm((p) => ({
                              ...p,
                              yearsOfExperience: e.target.value,
                            }))
                          }
                        />
                      </Field>
                    </div>

                    <Field label="Official Docs URL">
                      <TextInput
                        value={skillForm.docsUrl}
                        placeholder="https://..."
                        onChange={(e) =>
                          setSkillForm((p) => ({
                            ...p,
                            docsUrl: e.target.value,
                          }))
                        }
                      />
                    </Field>

                    <ToggleSwitch
                      label="Visible on Periodic Table"
                      checked={skillForm.isVisible}
                      onChange={(v) =>
                        setSkillForm((p) => ({ ...p, isVisible: v }))
                      }
                    />

                    <div className="flex gap-2 pt-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        disabled={saving}
                        onClick={() => void saveSkill("draft")}
                      >
                        Save Draft
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        disabled={saving}
                        onClick={() => void saveSkill("publish")}
                      >
                        <Send className="h-3.5 w-3.5" /> Publish
                      </Button>
                    </div>
                  </>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <Card>
              <CardHeader
                title="Skill Categories"
                description="Drag to reorder family filter pills"
                action={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedCatId("new");
                      setCatForm({
                        name: "",
                        slug: "",
                        colorHex: "#701c2c",
                        textColorHex: "#ffffff",
                        badgeShapeIndex: categories.length % 6,
                        description: "",
                        displayOrder: categories.length,
                        isVisible: true,
                      });
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Category
                  </Button>
                }
              />
              <CardBody>
                <SortableList
                  items={[...categories].sort(
                    (a, b) => a.displayOrder - b.displayOrder,
                  )}
                  getId={(c) => c.id}
                  onReorder={async (next) => {
                    setCategories(
                      next.map((c, idx) => ({ ...c, displayOrder: idx })),
                    );
                    await fetch("/api/collection/skillCategories/reorder", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        orderedIds: next.map((c) => c.id),
                      }),
                    });
                    toast({ kind: "success", title: "Categories reordered" });
                    await load();
                  }}
                  renderItem={(cat) => (
                    <div
                      onClick={() => {
                        setSelectedCatId(cat.id);
                        setCatForm(cat.draftData);
                      }}
                      className="flex cursor-pointer items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-6 w-6 rounded-md border border-white/20"
                          style={{ backgroundColor: cat.draftData.colorHex }}
                        />
                        <div>
                          <p className="text-sm font-semibold">
                            {cat.draftData.name}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {
                              skills.filter(
                                (s) => s.draftData.categorySlug === cat.slug,
                              ).length
                            }{" "}
                            skills
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge tone={cat.status}>
                          {cat.status}
                        </StatusBadge>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            void deleteCategory(cat);
                          }}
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

          <div className="lg:col-span-6">
            <Card>
              <CardHeader
                title={
                  selectedCatId === "new"
                    ? "New Category"
                    : catForm.name || "Edit Category"
                }
              />
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Category Name" required>
                    <TextInput
                      value={catForm.name}
                      onChange={(e) =>
                        setCatForm((p) => ({
                          ...p,
                          name: e.target.value,
                          slug:
                            selectedCatId === "new"
                              ? slugify(e.target.value)
                              : p.slug,
                        }))
                      }
                    />
                  </Field>
                  <Field label="Slug">
                    <TextInput
                      value={catForm.slug}
                      onChange={(e) =>
                        setCatForm((p) => ({
                          ...p,
                          slug: slugify(e.target.value),
                        }))
                      }
                    />
                  </Field>
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--text)]">
                    Approved Theme Palette
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {APPROVED_PALETTE.map((swatch) => (
                      <button
                        key={swatch.bg}
                        type="button"
                        onClick={() =>
                          setCatForm((p) => ({
                            ...p,
                            colorHex: swatch.bg,
                            textColorHex: swatch.fg,
                          }))
                        }
                        className={`flex items-center gap-2 rounded-xl border p-2 text-xs ${
                          catForm.colorHex === swatch.bg
                            ? "border-[var(--accent-bright)]"
                            : "border-[var(--border)]"
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-sm"
                          style={{ backgroundColor: swatch.bg }}
                        />
                        <span className="truncate">{swatch.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Tile Color Hex">
                    <TextInput
                      value={catForm.colorHex}
                      onChange={(e) =>
                        setCatForm((p) => ({ ...p, colorHex: e.target.value }))
                      }
                    />
                  </Field>
                  <Field label="Text Color Hex">
                    <TextInput
                      value={catForm.textColorHex}
                      onChange={(e) =>
                        setCatForm((p) => ({
                          ...p,
                          textColorHex: e.target.value,
                        }))
                      }
                    />
                  </Field>
                  <Field label="Inspector Mark Shape">
                    <SelectInput
                      value={catForm.badgeShapeIndex}
                      onChange={(e) =>
                        setCatForm((p) => ({
                          ...p,
                          badgeShapeIndex: Number(e.target.value),
                        }))
                      }
                    >
                      <option value={0}>0 · Square</option>
                      <option value={1}>1 · Atom Rings</option>
                      <option value={2}>2 · Stacked Layers</option>
                      <option value={3}>3 · Motion Gear</option>
                      <option value={4}>4 · Isometric Cube</option>
                      <option value={5}>5 · Launch Triangle</option>
                    </SelectInput>
                  </Field>
                </div>

                <Field label="Description">
                  <TextArea
                    rows={2}
                    value={catForm.description}
                    onChange={(e) =>
                      setCatForm((p) => ({ ...p, description: e.target.value }))
                    }
                  />
                </Field>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={saving}
                    onClick={() => void saveCategory("draft")}
                  >
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={saving}
                    onClick={() => void saveCategory("publish")}
                  >
                    Publish Category
                  </Button>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
