"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Crop,
  FileText,
  Film,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useAdmin } from "@/components/providers";
import { ImageCropModal } from "@/components/media-picker";
import {
  Button,
  Card,
  CardBody,
  EmptyState,
  Field,
  SelectInput,
  SkeletonBlock,
  StatusBadge,
  TextInput,
} from "@/components/ui";

interface MediaReference {
  entityType: string;
  entityId: string;
  label: string;
  isPublished: boolean;
}

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  kind: "image" | "pdf" | "video";
  category: string;
  size: number;
  url: string;
  storageProvider: "local" | "cloudinary";
  alt: string;
  caption: string;
  tags: string[];
  references: MediaReference[];
  createdAt: string;
}

export default function MediaLibraryPage() {
  const { toast, confirm } = useAdmin();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [kindFilter, setKindFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [uploadCategory, setUploadCategory] = useState("general");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [cropTarget, setCropTarget] = useState<{
    file: File;
    replaceId?: string;
  } | null>(null);
  const [replaceId, setReplaceId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (kindFilter !== "all") params.set("kind", kindFilter);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/media?${params.toString()}`);
      const json = (await res.json()) as { items?: MediaItem[] };
      setItems(json.items || []);
    } catch {
      toast({ kind: "error", title: "Failed to load media library" });
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, kindFilter, search, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function uploadFiles(fileList: FileList | File[]) {
    const arr = Array.from(fileList);
    if (arr.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("category", uploadCategory);
      for (const f of arr) {
        fd.append("files", f);
      }
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const json = (await res.json()) as {
        items?: MediaItem[];
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Upload failed");
      toast({
        kind: "success",
        title: `Uploaded ${json.items?.length ?? arr.length} file(s)`,
      });
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploading(false);
    }
  }

  async function replaceFile(id: string, file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/media/${id}`, {
        method: "PATCH",
        body: fd,
      });
      const json = (await res.json()) as { item?: MediaItem; error?: string };
      if (!res.ok || !json.item) throw new Error(json.error || "Replace failed");
      toast({ kind: "success", title: "File replaced cleanly" });
      if (selected?.id === id) setSelected(json.item);
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Replace failed",
      });
    } finally {
      setUploading(false);
      setReplaceId(null);
    }
  }

  async function saveMetadata(item: MediaItem) {
    try {
      const res = await fetch(`/api/media/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alt: item.alt,
          caption: item.caption,
          category: item.category,
          tags: item.tags,
        }),
      });
      const json = (await res.json()) as { item?: MediaItem; error?: string };
      if (!res.ok) throw new Error(json.error || "Update failed");
      toast({ kind: "success", title: "Media metadata updated" });
      await load();
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Update failed",
      });
    }
  }

  async function handleDelete(item: MediaItem) {
    const publishedRefs = item.references.filter((r) => r.isPublished);
    if (publishedRefs.length > 0) {
      toast({
        kind: "error",
        title: "Protected from deletion",
        description: `Used in published content: ${publishedRefs.map((r) => r.label).join(", ")}. Unlink it before deleting.`,
      });
      return;
    }

    const ok = await confirm({
      title: `Delete "${item.originalName}"?`,
      description:
        item.references.length > 0
          ? `Referenced by draft content (${item.references.map((r) => r.label).join(", ")}). Confirm permanent deletion?`
          : "This removes the file from storage and deletes its metadata from MongoDB.",
      confirmLabel: "Delete Asset",
      destructive: true,
    });
    if (!ok) return;

    const res = await fetch(`/api/media/${item.id}?force=true`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast({ kind: "error", title: json.error || "Delete failed" });
      return;
    }
    toast({ kind: "success", title: "Media deleted" });
    if (selected?.id === item.id) setSelected(null);
    await load();
  }

  async function openCropFromUrl(item: MediaItem) {
    try {
      const res = await fetch(item.url);
      const blob = await res.blob();
      const file = new File([blob], item.originalName, {
        type: item.mimeType || "image/jpeg",
      });
      setCropTarget({ file, replaceId: item.id });
    } catch {
      toast({ kind: "error", title: "Could not load image for cropping" });
    }
  }

  function copyUrl(item: MediaItem) {
    navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    toast({ kind: "info", title: "Copied URL to clipboard" });
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-bright)]">
            Centralized Assets
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text)]">
            Media Library
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Upload, crop, replace, and track usage across images, PDFs, and
            videos.
          </p>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files.length > 0) {
            void uploadFiles(e.dataTransfer.files);
          }
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragActive
            ? "border-[var(--accent-bright)] bg-[var(--accent-soft)]"
            : "border-[var(--border-strong)] bg-[var(--surface)]"
        }`}
      >
        <UploadCloud className="mx-auto h-8 w-8 text-[var(--accent-bright)]" />
        <p className="mt-2 text-sm font-medium text-[var(--text)]">
          Drag and drop images, PDFs, or videos here
        </p>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          Supports JPEG, PNG, WebP, GIF, AVIF (max 10 MB), PDF (max 15 MB),
          MP4/WebM (max 50 MB)
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <SelectInput
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="!w-auto text-xs"
          >
            <option value="general">Category: General</option>
            <option value="projects">Category: Projects</option>
            <option value="profile">Category: Profile</option>
            <option value="id-card">Category: ID Card</option>
            <option value="logos">Category: Logos</option>
            <option value="certificates">Category: Certificates</option>
            <option value="resume">Category: Resume</option>
            <option value="seo">Category: SEO / OG</option>
          </SelectInput>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,application/pdf,video/mp4,video/webm"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) void uploadFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? "Uploading..." : "Select Files"}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardBody className="flex flex-wrap items-center gap-3 p-3.5">
          <TextInput
            type="search"
            placeholder="Search by filename, alt text, tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[200px]"
          />
          <SelectInput
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="!w-auto"
          >
            <option value="all">All Types</option>
            <option value="image">Images</option>
            <option value="pdf">PDF Documents</option>
            <option value="video">Videos</option>
          </SelectInput>
          <SelectInput
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="!w-auto"
          >
            <option value="all">All Categories</option>
            <option value="general">General</option>
            <option value="projects">Projects</option>
            <option value="profile">Profile</option>
            <option value="id-card">ID Card</option>
            <option value="logos">Logos</option>
            <option value="certificates">Certificates</option>
            <option value="resume">Resume</option>
            <option value="seo">SEO / OG</option>
          </SelectInput>
        </CardBody>
      </Card>

      <input
        ref={replaceInputRef}
        type="file"
        accept="image/*,application/pdf,video/mp4,video/webm"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f && replaceId) void replaceFile(replaceId, f);
        }}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-5 w-5" />}
          title="No media assets found"
          description="Upload images, PDFs, or videos above to manage them here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col overflow-hidden">
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="relative h-40 w-full cursor-pointer bg-[var(--surface-elevated)] text-left"
              >
                {item.kind === "image" ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.url}
                    alt={item.alt || item.originalName}
                    className="h-full w-full object-cover"
                  />
                ) : item.kind === "video" ? (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-[var(--text-muted)]">
                    <Film className="h-8 w-8 text-[var(--accent-bright)]" />
                    <span className="text-[11px] font-mono">VIDEO</span>
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1 text-[var(--text-muted)]">
                    <FileText className="h-8 w-8 text-[var(--accent-bright)]" />
                    <span className="text-[11px] font-mono">PDF</span>
                  </div>
                )}
                <div className="absolute left-2.5 top-2.5 flex gap-1">
                  <StatusBadge tone="neutral">{item.category}</StatusBadge>
                  {item.references.some((r) => r.isPublished) && (
                    <StatusBadge tone="published">In Use</StatusBadge>
                  )}
                </div>
              </button>

              <CardBody className="flex flex-1 flex-col p-3.5">
                <p className="truncate text-xs font-semibold text-[var(--text)]">
                  {item.originalName}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-[var(--text-quiet)]">
                  {(item.size / 1024).toFixed(1)} KB · {item.storageProvider}
                </p>
                {item.references.length > 0 && (
                  <p className="mt-1.5 truncate text-[11px] text-[var(--text-muted)]">
                    Used by: {item.references.map((r) => r.label).join(", ")}
                  </p>
                )}

                <div className="mt-auto flex items-center gap-1 border-t border-[var(--border)] pt-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setSelected(item)}
                  >
                    Inspect
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    title="Copy URL"
                    onClick={() => copyUrl(item)}
                  >
                    {copiedId === item.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  {item.kind === "image" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      title="Crop image"
                      onClick={() => void openCropFromUrl(item)}
                    >
                      <Crop className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    title="Delete asset"
                    onClick={() => void handleDelete(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Media Detail & Metadata Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Inspect media asset"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
              <h2 className="truncate text-sm font-semibold">
                {selected.originalName}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-elevated)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-5 overflow-y-auto p-5 md:grid-cols-2">
              <div className="space-y-3">
                <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                  {selected.kind === "image" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={selected.url}
                      alt={selected.alt || selected.originalName}
                      className="max-h-72 w-full object-contain"
                    />
                  ) : selected.kind === "video" ? (
                    <video
                      src={selected.url}
                      controls
                      className="max-h-72 w-full"
                    />
                  ) : (
                    <iframe
                      src={selected.url}
                      title={selected.originalName}
                      className="h-72 w-full bg-white"
                    />
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setReplaceId(selected.id);
                      replaceInputRef.current?.click();
                    }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Replace File
                  </Button>
                  {selected.kind === "image" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void openCropFromUrl(selected)}
                    >
                      <Crop className="h-3.5 w-3.5" /> Crop Image
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => copyUrl(selected)}
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy URL
                  </Button>
                </div>
              </div>

              <div className="space-y-3.5">
                <Field label="Media URL">
                  <TextInput value={selected.url} readOnly />
                </Field>
                <Field label="Alt Text">
                  <TextInput
                    value={selected.alt}
                    onChange={(e) =>
                      setSelected({ ...selected, alt: e.target.value })
                    }
                  />
                </Field>
                <Field label="Caption">
                  <TextInput
                    value={selected.caption}
                    onChange={(e) =>
                      setSelected({ ...selected, caption: e.target.value })
                    }
                  />
                </Field>
                <Field label="Category">
                  <SelectInput
                    value={selected.category}
                    onChange={(e) =>
                      setSelected({ ...selected, category: e.target.value })
                    }
                  >
                    <option value="general">General</option>
                    <option value="projects">Projects</option>
                    <option value="profile">Profile</option>
                    <option value="id-card">ID Card</option>
                    <option value="logos">Logos</option>
                    <option value="certificates">Certificates</option>
                    <option value="resume">Resume</option>
                    <option value="seo">SEO / OG</option>
                  </SelectInput>
                </Field>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-xs">
                  <div className="font-semibold text-[var(--text)]">
                    Usage Tracking ({selected.references.length})
                  </div>
                  {selected.references.length === 0 ? (
                    <p className="mt-1 text-[var(--text-muted)]">
                      Not referenced by any section or project.
                    </p>
                  ) : (
                    <ul className="mt-1 space-y-1">
                      {selected.references.map((r, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between"
                        >
                          <span>{r.label}</span>
                          <StatusBadge
                            tone={r.isPublished ? "published" : "draft"}
                          >
                            {r.isPublished ? "Published" : "Draft"}
                          </StatusBadge>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => void saveMetadata(selected)}
                  >
                    Save Metadata
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {cropTarget && (
        <ImageCropModal
          file={cropTarget.file}
          aspect={1}
          onCancel={() => setCropTarget(null)}
          onCropped={(cropped) => {
            const targetId = cropTarget.replaceId;
            setCropTarget(null);
            if (targetId) {
              void replaceFile(targetId, cropped);
            } else {
              void uploadFiles([cropped]);
            }
          }}
        />
      )}
    </div>
  );
}
