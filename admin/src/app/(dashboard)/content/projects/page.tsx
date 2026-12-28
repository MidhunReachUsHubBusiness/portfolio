"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  Copy,
  Edit3,
  ExternalLink,
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Send,
  Star,
  Trash2,
} from "lucide-react";
import type { ProjectData } from "@portfolio/cms";
import { useAdmin } from "@/components/providers";
import { SortableList } from "@/components/sortable-list";
import {
  Button,
  Card,
  CardBody,
  EmptyState,
  SelectInput,
  SkeletonBlock,
  StatusBadge,
  TextInput,
} from "@/components/ui";

interface ProjectRecord {
  id: string;
  slug: string;
  status: "draft" | "published" | "archived";
  isVisible: boolean;
  isFeatured: boolean;
  isSample: boolean;
  displayOrder: number;
  data: ProjectData | null;
  draftData: ProjectData;
  hasUnpublishedChanges: boolean;
  version: number;
  updatedAt: string | null;
  publishedAt: string | null;
}

export default function ProjectsListPage() {
  const router = useRouter();
  const { toast, confirm } = useAdmin();
  const [items, setItems] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "table" | "reorder">("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"order" | "title" | "updated">("order");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/collection/projects");
      const json = (await res.json()) as { items?: ProjectRecord[] };
      setItems(json.items || []);
    } catch {
      toast({ kind: "error", title: "Failed to load projects" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(items.map((i) => i.draftData.category).filter(Boolean)),
      ),
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const arr = items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (
        categoryFilter !== "all" &&
        item.draftData.category !== categoryFilter
      )
        return false;
      if (!q) return true;
      return (
        item.draftData.title.toLowerCase().includes(q) ||
        item.draftData.category.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.draftData.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (sortBy === "title") {
      return [...arr].sort((a, b) =>
        a.draftData.title.localeCompare(b.draftData.title),
      );
    }
    if (sortBy === "updated") {
      return [...arr].sort(
        (a, b) =>
          new Date(b.updatedAt || 0).getTime() -
          new Date(a.updatedAt || 0).getTime(),
      );
    }
    return [...arr].sort((a, b) => a.displayOrder - b.displayOrder);
  }, [items, search, statusFilter, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function handleQuickPublish(item: ProjectRecord) {
    try {
      const res = await fetch(`/api/collection/projects/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "publish",
          data: item.draftData,
          expectedVersion: item.version,
        }),
      });
      if (!res.ok) throw new Error("Publish failed");
      toast({ kind: "success", title: `Published "${item.draftData.title}"` });
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Publish failed",
      });
    }
  }

  async function handleAction(
    id: string,
    action: "archive" | "restore_draft" | "duplicate",
    label: string,
  ) {
    try {
      const res = await fetch(`/api/collection/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as { item?: ProjectRecord; error?: string };
      if (!res.ok) throw new Error(json.error || "Action failed");
      toast({
        kind: "success",
        title:
          action === "duplicate"
            ? `Duplicated "${label}"`
            : action === "archive"
              ? `Archived "${label}"`
              : `Moved "${label}" to Draft`,
      });
      if (action === "duplicate" && json.item) {
        router.push(`/content/projects/${json.item.id}`);
        return;
      }
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Action failed",
      });
    }
  }

  async function handleDelete(item: ProjectRecord) {
    const ok = await confirm({
      title: `Delete "${item.draftData.title}"?`,
      description:
        "This permanently deletes the project from MongoDB (a snapshot is still kept in Revision History). You can also archive it instead.",
      confirmLabel: "Delete Project",
      destructive: true,
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/collection/projects/${item.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      toast({ kind: "success", title: "Project deleted" });
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Delete failed",
      });
    }
  }

  async function handleReorder(nextItems: ProjectRecord[]) {
    setItems(
      nextItems.map((item, idx) => ({
        ...item,
        displayOrder: idx,
      })),
    );
    try {
      const res = await fetch("/api/collection/projects/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: nextItems.map((i) => i.id) }),
      });
      if (!res.ok) throw new Error("Reorder failed");
      toast({ kind: "success", title: "Project display order saved" });
      await load();
    } catch {
      toast({ kind: "error", title: "Failed to save project order" });
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-16" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Portfolio Gallery
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Projects
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Manage case studies, live preview iframes, and panoramic ribbon
            order ({items.filter((i) => i.status === "published").length}{" "}
            published).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={view === "grid" ? "primary" : "outline"}
            onClick={() => setView("grid")}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Grid
          </Button>
          <Button
            type="button"
            size="sm"
            variant={view === "table" ? "primary" : "outline"}
            onClick={() => setView("table")}
          >
            <List className="h-3.5 w-3.5" /> Table
          </Button>
          <Button
            type="button"
            size="sm"
            variant={view === "reorder" ? "primary" : "outline"}
            onClick={() => setView("reorder")}
          >
            Reorder
          </Button>
          <Link href="/content/projects/new">
            <Button variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" /> Add Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      {view !== "reorder" && (
        <Card>
          <CardBody className="flex flex-wrap items-center gap-3 p-3.5">
            <TextInput
              type="search"
              placeholder="Search projects by title, slug, stack..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="flex-1 min-w-[200px]"
            />
            <SelectInput
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="!w-auto"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </SelectInput>
            <SelectInput
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="!w-auto"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "order" | "title" | "updated")
              }
              className="!w-auto"
            >
              <option value="order">Sort: Display Order</option>
              <option value="title">Sort: Title (A–Z)</option>
              <option value="updated">Sort: Recently Updated</option>
            </SelectInput>
          </CardBody>
        </Card>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No projects yet"
          description="Create your first project to populate the panoramic project gallery."
          action={
            <Link href="/content/projects/new">
              <Button variant="primary" size="sm">
                <Plus className="h-3.5 w-3.5" /> Create Project
              </Button>
            </Link>
          }
        />
      ) : view === "reorder" ? (
        <Card>
          <CardBody className="space-y-3">
            <p className="text-xs text-[var(--text-muted)]">
              Drag projects or use the arrows to set the order in the panoramic
              portfolio ribbon. Order updates immediately in MongoDB.
            </p>
            <SortableList
              items={[...items].sort(
                (a, b) => a.displayOrder - b.displayOrder,
              )}
              getId={(p) => p.id}
              onReorder={(next) => void handleReorder(next)}
              renderItem={(proj, idx) => (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[var(--text-quiet)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--text)]">
                        {proj.draftData.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {proj.draftData.category} · /projects/{proj.slug}
                      </p>
                    </div>
                  </div>
                  <StatusBadge tone={proj.status}>{proj.status}</StatusBadge>
                </div>
              )}
            />
          </CardBody>
        </Card>
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paged.map((item) => {
            const img =
              item.draftData.thumbnailImageUrl ||
              item.draftData.coverImageUrl ||
              (item.draftData.artKey
                ? `/demos/${item.draftData.artKey}.jpg`
                : "");
            return (
              <Card key={item.id} className="flex flex-col overflow-hidden">
                <div className="relative h-40 bg-[var(--surface-elevated)]">
                  {img ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={img}
                      alt={item.draftData.coverAlt || item.draftData.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[var(--text-quiet)]">
                      No cover image
                    </div>
                  )}
                  <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                    <StatusBadge tone={item.status}>{item.status}</StatusBadge>
                    {item.hasUnpublishedChanges && (
                      <StatusBadge tone="dirty">Edited</StatusBadge>
                    )}
                    {item.draftData.isFeatured && (
                      <StatusBadge tone="neutral">
                        <Star className="h-3 w-3 text-amber-400" /> Featured
                      </StatusBadge>
                    )}
                  </div>
                </div>
                <CardBody className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text)]">
                        {item.draftData.title}
                      </h3>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {item.draftData.category} · /{item.slug}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-quiet)]">
                      #{item.displayOrder + 1}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs text-[var(--text-muted)]">
                    {item.draftData.shortDescription}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-3">
                    <Link
                      href={`/content/projects/${item.id}`}
                      className="flex-1"
                    >
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </Button>
                    </Link>
                    {(item.status === "draft" || item.hasUnpublishedChanges) && (
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        title="Publish"
                        onClick={() => void handleQuickPublish(item)}
                      >
                        <Send className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      title="Duplicate project"
                      onClick={() =>
                        void handleAction(
                          item.id,
                          "duplicate",
                          item.draftData.title,
                        )
                      }
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    {item.status !== "archived" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        title="Archive project"
                        onClick={() =>
                          void handleAction(
                            item.id,
                            "archive",
                            item.draftData.title,
                          )
                        }
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        title="Restore to draft"
                        onClick={() =>
                          void handleAction(
                            item.id,
                            "restore_draft",
                            item.draftData.title,
                          )
                        }
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      title="Delete project"
                      onClick={() => void handleDelete(item)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </Button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] bg-[var(--surface-elevated)] font-mono text-[11px] uppercase text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Stack</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {paged.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[var(--surface-elevated)]/50"
                  >
                    <td className="px-4 py-3 font-mono text-[var(--text-quiet)]">
                      {item.displayOrder + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--text)]">
                        {item.draftData.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-quiet)]">
                        /projects/{item.slug}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {item.draftData.category}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <StatusBadge tone={item.status}>
                          {item.status}
                        </StatusBadge>
                        {item.hasUnpublishedChanges && (
                          <StatusBadge tone="dirty">Edited</StatusBadge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {item.draftData.techStack.slice(0, 3).join(" · ")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link href={`/content/projects/${item.id}`}>
                          <Button variant="secondary" size="sm">
                            Edit
                          </Button>
                        </Link>
                        {item.status === "published" && (
                          <a
                            href={`${(process.env.NEXT_PUBLIC_PORTFOLIO_URL || "http://localhost:3000").replace(/\/$/, "")}/projects/${item.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="ghost" size="sm">
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          </a>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => void handleDelete(item)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {view !== "reorder" && totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
