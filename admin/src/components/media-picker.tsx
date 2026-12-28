"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Crop,
  FileText,
  Image as ImageIcon,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button, Field, TextInput } from "./ui";
import { useAdmin } from "./providers";

interface MediaRecord {
  id: string;
  originalName: string;
  url: string;
  kind: "image" | "pdf" | "video";
  category: string;
  alt: string;
  size: number;
}

export function ImageCropModal({
  file,
  aspect = 1,
  onCancel,
  onCropped,
}: {
  file: File;
  aspect?: number;
  onCancel: () => void;
  onCropped: (croppedFile: File) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setImgEl(img);
    img.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const outW = 360;
    const outH = Math.round(outW / aspect);
    canvas.width = outW;
    canvas.height = outH;

    ctx.clearRect(0, 0, outW, outH);
    const baseScale = Math.max(outW / imgEl.width, outH / imgEl.height);
    const scale = baseScale * zoom;
    const drawW = imgEl.width * scale;
    const drawH = imgEl.height * scale;
    const dx = (outW - drawW) / 2 + offsetX;
    const dy = (outH - drawH) / 2 + offsetY;
    ctx.drawImage(imgEl, dx, dy, drawW, drawH);
  }, [imgEl, zoom, offsetX, offsetY, aspect]);

  function applyCrop() {
    if (!imgEl) return;
    const outW = Math.min(1200, Math.max(600, Math.round(600 * aspect)));
    const outH = Math.round(outW / aspect);
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = outW;
    exportCanvas.height = outH;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    const previewRatio = outW / 360;
    const baseScale = Math.max(outW / imgEl.width, outH / imgEl.height);
    const scale = baseScale * zoom;
    const drawW = imgEl.width * scale;
    const drawH = imgEl.height * scale;
    const dx = (outW - drawW) / 2 + offsetX * previewRatio;
    const dy = (outH - drawH) / 2 + offsetY * previewRatio;
    ctx.drawImage(imgEl, dx, dy, drawW, drawH);

    exportCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const nextName =
          file.name.replace(/\.[^.]+$/, "") + "-cropped.jpg";
        onCropped(new File([blob], nextName, { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.92,
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop image"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-lg)]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <Crop className="h-4 w-4 text-[var(--accent-bright)]" /> Crop
            Image
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-elevated)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex justify-center rounded-xl bg-[var(--bg)] p-3">
          <canvas
            ref={canvasRef}
            className="max-w-full rounded-lg border border-[var(--border)]"
          />
        </div>
        <div className="mt-4 space-y-3">
          <div>
            <label className="flex justify-between text-xs text-[var(--text-muted)]">
              <span>Zoom</span>
              <span className="font-mono">{zoom.toFixed(2)}x</span>
            </label>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-muted)]">
                Horizontal offset
              </label>
              <input
                type="range"
                min={-180}
                max={180}
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-muted)]">
                Vertical offset
              </label>
              <input
                type="range"
                min={-180}
                max={180}
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
            </div>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={applyCrop}>
            Use Cropped Image
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MediaPickerField({
  label,
  value,
  onChange,
  accept = "image/*",
  kind = "image",
  category = "general",
  enableCrop = false,
  cropAspect = 1,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string, meta?: { originalName?: string; id?: string }) => void;
  accept?: string;
  kind?: "image" | "pdf" | "video";
  category?: string;
  enableCrop?: boolean;
  cropAspect?: number;
  hint?: string;
}) {
  const { toast } = useAdmin();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaRecord[]>([]);

  async function uploadFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      const res = await fetch("/api/media", { method: "POST", body: fd });
      const json = (await res.json()) as {
        items?: MediaRecord[];
        error?: string;
      };
      if (!res.ok || !json.items?.[0]) {
        throw new Error(json.error || "Upload failed");
      }
      onChange(json.items[0].url, {
        originalName: json.items[0].originalName,
        id: json.items[0].id,
      });
      toast({ kind: "success", title: "File uploaded" });
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploading(false);
    }
  }

  async function openLibrary() {
    setLibraryOpen(true);
    try {
      const res = await fetch(`/api/media?kind=${kind}`);
      const json = (await res.json()) as { items?: MediaRecord[] };
      setLibraryItems(json.items || []);
    } catch {
      toast({ kind: "error", title: "Failed to load media library" });
    }
  }

  return (
    <Field label={label} hint={hint}>
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <TextInput
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              kind === "pdf"
                ? "/uploads/resume.pdf or https://..."
                : "/demos/analytics.jpg or https://..."
            }
            className="flex-1 min-w-[200px]"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (enableCrop && file.type.startsWith("image/")) {
                setCropFile(file);
              } else {
                void uploadFile(file);
              }
            }}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void openLibrary()}
          >
            <ImageIcon className="h-3.5 w-3.5" /> Library
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange("")}
              aria-label={`Remove ${label}`}
            >
              <Trash2 className="h-3.5 w-3.5 text-red-500" />
            </Button>
          )}
        </div>

        {value && kind === "image" && (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className="h-14 w-20 rounded-lg border border-[var(--border)] object-cover"
            />
            <span className="truncate font-mono text-[11px] text-[var(--text-muted)]">
              {value}
            </span>
          </div>
        )}
        {value && kind === "pdf" && (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-muted)]">
            <FileText className="h-4 w-4 text-[var(--accent-bright)]" />
            <span className="truncate font-mono">{value}</span>
          </div>
        )}
      </div>

      {cropFile && (
        <ImageCropModal
          file={cropFile}
          aspect={cropAspect}
          onCancel={() => setCropFile(null)}
          onCropped={(cropped) => {
            setCropFile(null);
            void uploadFile(cropped);
          }}
        />
      )}

      {libraryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose from Media Library"
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="flex max-h-[82vh] w-full max-w-2xl flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)]">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Select {kind.toUpperCase()} from Media Library
              </h3>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-elevated)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3">
              {libraryItems.length === 0 ? (
                <p className="col-span-full py-10 text-center text-xs text-[var(--text-muted)]">
                  No uploaded {kind} assets yet. Use Upload to add one.
                </p>
              ) : (
                libraryItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(item.url, {
                        originalName: item.originalName,
                        id: item.id,
                      });
                      setLibraryOpen(false);
                    }}
                    className="group overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-left transition-colors hover:border-[var(--accent)]"
                  >
                    {item.kind === "image" ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.url}
                        alt={item.alt || item.originalName}
                        className="h-28 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-28 items-center justify-center bg-[var(--surface-subtle)]">
                        <FileText className="h-8 w-8 text-[var(--accent-bright)]" />
                      </div>
                    )}
                    <div className="p-2">
                      <p className="truncate text-xs font-medium text-[var(--text)]">
                        {item.originalName}
                      </p>
                      <p className="text-[10px] text-[var(--text-quiet)]">
                        {(item.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </Field>
  );
}
