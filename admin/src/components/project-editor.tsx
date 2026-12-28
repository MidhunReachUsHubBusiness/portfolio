"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import {
  slugify,
  type ProjectData,
  type ProjectGalleryImage,
} from "@portfolio/cms";
import { useAdmin } from "@/components/providers";
import { PublishBar } from "@/components/publish-bar";
import { MediaPickerField } from "@/components/media-picker";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  SelectInput,
  SkeletonBlock,
  TextArea,
  TextInput,
  ToggleSwitch,
} from "@/components/ui";

const EMPTY_PROJECT: ProjectData = {
  title: "",
  slug: "",
  category: "Web Application",
  projectType: "Full-stack project",
  shortDescription: "",
  fullDescription: "",
  problemStatement: "",
  solution: "",
  developmentProcess: "",
  keyFeatures: [],
  responsibilities: [],
  techStack: ["Next.js", "TypeScript"],
  startDate: "",
  completionDate: "",
  projectStatus: "Completed",
  clientName: "",
  role: "",
  isFeatured: false,
  isSample: false,
  artKey: "",
  coverImageUrl: "",
  thumbnailImageUrl: "",
  coverAlt: "",
  galleryImages: [],
  desktopScreenshots: [],
  mobileScreenshots: [],
  logoUrl: "",
  videoUrl: "",
  liveUrl: "",
  githubUrl: "",
  frontendRepoUrl: "",
  backendRepoUrl: "",
  demoUrl: "",
  customLinks: [],
  previewUrl: "",
  embedEnabled: false,
  screenshotFallbackUrl: "",
  previewMode: "iframe",
  previewAvailable: true,
  seoTitle: "",
  seoDescription: "",
  ogImageUrl: "",
  noIndex: false,
  canonicalUrl: "",
  displayOrder: 0,
  isVisible: true,
};

interface ProjectApiRecord {
  id: string;
  slug: string;
  status: "draft" | "published" | "archived";
  draftData: ProjectData;
  hasUnpublishedChanges: boolean;
  version: number;
  lastEditedAt: string | null;
  publishedAt: string | null;
}

export function ProjectEditor({ projectId }: { projectId?: string }) {
  const router = useRouter();
  const { toast, setDirty } = useAdmin();
  const isNew = !projectId;

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<ProjectApiRecord | null>(null);
  const [form, setFormState] = useState<ProjectData>(EMPTY_PROJECT);
  const [slugLocked, setSlugLocked] = useState(!isNew);
  const [newTag, setNewTag] = useState("");
  const [newFeature, setNewFeature] = useState("");
  const [newResponsibility, setNewResponsibility] = useState("");
  const baselineRef = useRef<string>(JSON.stringify(EMPTY_PROJECT));

  const load = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/collection/projects/${projectId}`);
      const json = (await res.json()) as {
        item?: ProjectApiRecord;
        error?: string;
      };
      if (!res.ok || !json.item) throw new Error(json.error || "Not found");
      setRecord(json.item);
      setFormState(json.item.draftData);
      baselineRef.current = JSON.stringify(json.item.draftData);
      setDirty(false);
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Failed to load project",
      });
    } finally {
      setLoading(false);
    }
  }, [projectId, setDirty, toast]);

  useEffect(() => {
    void load();
    return () => setDirty(false);
  }, [load, setDirty]);

  const setForm = (updater: (prev: ProjectData) => ProjectData) => {
    setFormState((prev) => {
      const next = updater(prev);
      setDirty(JSON.stringify(next) !== baselineRef.current);
      return next;
    });
  };

  const isDirty = JSON.stringify(form) !== baselineRef.current;

  async function submit(mode: "draft" | "publish") {
    setSaving(true);
    try {
      if (isNew) {
        const res = await fetch("/api/collection/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: {
              ...form,
              slug: form.slug || slugify(form.title) || `project-${Date.now()}`,
            },
            publishImmediately: mode === "publish",
          }),
        });
        const json = (await res.json()) as {
          item?: ProjectApiRecord;
          error?: string;
        };
        if (!res.ok || !json.item) {
          throw new Error(json.error || "Create failed");
        }
        setDirty(false);
        toast({
          kind: "success",
          title:
            mode === "publish"
              ? "Project created and published"
              : "Project saved as draft",
        });
        router.push(`/content/projects/${json.item.id}`);
        return;
      }

      const res = await fetch(`/api/collection/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          data: form,
          expectedVersion: record?.version,
        }),
      });
      const json = (await res.json()) as {
        item?: ProjectApiRecord;
        error?: string;
      };
      if (!res.ok || !json.item) throw new Error(json.error || "Save failed");
      setRecord(json.item);
      setFormState(json.item.draftData);
      baselineRef.current = JSON.stringify(json.item.draftData);
      setDirty(false);
      toast({
        kind: "success",
        title:
          mode === "publish"
            ? "Project published to live portfolio"
            : "Project draft saved",
      });
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Failed to save project",
      });
    } finally {
      setSaving(false);
    }
  }

  async function discard() {
    if (!projectId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/collection/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "discard" }),
      });
      const json = (await res.json()) as {
        item?: ProjectApiRecord;
        error?: string;
      };
      if (!res.ok || !json.item) throw new Error(json.error || "Discard failed");
      setRecord(json.item);
      setFormState(json.item.draftData);
      baselineRef.current = JSON.stringify(json.item.draftData);
      setDirty(false);
      toast({ kind: "info", title: "Draft reverted to published version" });
    } catch (err) {
      toast({
        kind: "error",
        title: err instanceof Error ? err.message : "Discard failed",
      });
    } finally {
      setSaving(false);
    }
  }

  function addGalleryImage(
    field: "galleryImages" | "desktopScreenshots" | "mobileScreenshots",
    device: ProjectGalleryImage["device"],
  ) {
    setForm((p) => ({
      ...p,
      [field]: [
        ...p[field],
        {
          id: `img-${Date.now()}`,
          url: "",
          alt: "",
          caption: "",
          device,
          order: p[field].length,
        },
      ],
    }));
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/content/projects">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
          </Button>
        </Link>
      </div>

      <PublishBar
        title={isNew ? "New Project" : form.title || "Edit Project"}
        subtitle={
          isNew
            ? "Create a new project draft or publish directly to MongoDB"
            : `Route: /projects/${form.slug}`
        }
        status={record?.status || "draft"}
        hasUnpublishedChanges={record?.hasUnpublishedChanges ?? false}
        isDirty={isDirty}
        version={record?.version ?? 1}
        lastEditedAt={record?.lastEditedAt ?? null}
        publishedAt={record?.publishedAt ?? null}
        saving={saving}
        entityType="projects"
        entityId={projectId || "new"}
        previewSection="projects"
        previewSlug={form.slug}
        onSaveDraft={() => submit("draft")}
        onPublish={() => submit("publish")}
        onDiscard={record?.status === "published" ? discard : undefined}
        onRestored={load}
      />

      {/* Core Information */}
      <Card>
        <CardHeader
          title="Project Information"
          description="Title, URL slug, narrative descriptions, and technical stack"
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Project Title" required>
              <TextInput
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((p) => ({
                    ...p,
                    title,
                    slug: slugLocked ? p.slug : slugify(title),
                  }));
                }}
              />
            </Field>
            <Field
              label="URL Slug"
              required
              hint={`Public URL: /projects/${form.slug || "..."}`}
            >
              <div className="flex gap-2">
                <TextInput
                  value={form.slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    setForm((p) => ({ ...p, slug: slugify(e.target.value) }));
                  }}
                />
              </div>
            </Field>
            <Field label="Project Category" required>
              <TextInput
                value={form.category}
                placeholder="SaaS analytics, E-commerce..."
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
              />
            </Field>
            <Field label="Project Type">
              <TextInput
                value={form.projectType}
                placeholder="Web App, Sample project..."
                onChange={(e) =>
                  setForm((p) => ({ ...p, projectType: e.target.value }))
                }
              />
            </Field>
            <Field label="Project Status">
              <SelectInput
                value={form.projectStatus}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    projectStatus: e.target
                      .value as ProjectData["projectStatus"],
                  }))
                }
              >
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Concept">Concept</option>
                <option value="Archived">Archived</option>
              </SelectInput>
            </Field>
            <Field label="Role / Client (Optional)">
              <div className="grid grid-cols-2 gap-2">
                <TextInput
                  value={form.role}
                  placeholder="Role"
                  onChange={(e) =>
                    setForm((p) => ({ ...p, role: e.target.value }))
                  }
                />
                <TextInput
                  value={form.clientName}
                  placeholder="Client"
                  onChange={(e) =>
                    setForm((p) => ({ ...p, clientName: e.target.value }))
                  }
                />
              </div>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Start Date">
              <TextInput
                value={form.startDate}
                placeholder="2025-01"
                onChange={(e) =>
                  setForm((p) => ({ ...p, startDate: e.target.value }))
                }
              />
            </Field>
            <Field label="Completion Date">
              <TextInput
                value={form.completionDate}
                placeholder="2025-04"
                onChange={(e) =>
                  setForm((p) => ({ ...p, completionDate: e.target.value }))
                }
              />
            </Field>
            <Field label="Display Order">
              <TextInput
                type="number"
                value={form.displayOrder}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    displayOrder: Number(e.target.value) || 0,
                  }))
                }
              />
            </Field>
          </div>

          <Field
            label="Short Description"
            required
            valueLength={form.shortDescription.length}
            recommendedMax={180}
          >
            <TextArea
              rows={2}
              value={form.shortDescription}
              onChange={(e) =>
                setForm((p) => ({ ...p, shortDescription: e.target.value }))
              }
            />
          </Field>
          <Field label="Full Description">
            <TextArea
              rows={3}
              value={form.fullDescription}
              onChange={(e) =>
                setForm((p) => ({ ...p, fullDescription: e.target.value }))
              }
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Problem Statement">
              <TextArea
                rows={3}
                value={form.problemStatement}
                onChange={(e) =>
                  setForm((p) => ({ ...p, problemStatement: e.target.value }))
                }
              />
            </Field>
            <Field label="Solution">
              <TextArea
                rows={3}
                value={form.solution}
                onChange={(e) =>
                  setForm((p) => ({ ...p, solution: e.target.value }))
                }
              />
            </Field>
            <Field label="Development Process">
              <TextArea
                rows={3}
                value={form.developmentProcess}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    developmentProcess: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          {/* Tech Stack Tags */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-[var(--text)]">
              Technology Stack ({form.techStack.length})
            </label>
            <div className="flex flex-wrap gap-1.5">
              {form.techStack.map((tag, i) => (
                <span
                  key={tag + i}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 text-xs"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        techStack: p.techStack.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="text-[var(--text-quiet)] hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <TextInput
                value={newTag}
                placeholder="Add technology (e.g. MongoDB)"
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newTag.trim()) {
                    e.preventDefault();
                    setForm((p) => ({
                      ...p,
                      techStack: [...p.techStack, newTag.trim()],
                    }));
                    setNewTag("");
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!newTag.trim()) return;
                  setForm((p) => ({
                    ...p,
                    techStack: [...p.techStack, newTag.trim()],
                  }));
                  setNewTag("");
                }}
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </div>
          </div>

          {/* Features & Responsibilities */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-medium text-[var(--text)]">
                Key Features
              </label>
              <div className="space-y-1.5">
                {form.keyFeatures.map((feat, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5">
                      {feat}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          keyFeatures: p.keyFeatures.filter(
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
              <div className="flex gap-2">
                <TextInput
                  value={newFeature}
                  placeholder="Add key feature"
                  onChange={(e) => setNewFeature(e.target.value)}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!newFeature.trim()) return;
                    setForm((p) => ({
                      ...p,
                      keyFeatures: [...p.keyFeatures, newFeature.trim()],
                    }));
                    setNewFeature("");
                  }}
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[var(--text)]">
                Responsibilities
              </label>
              <div className="space-y-1.5">
                {form.responsibilities.map((resp, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <span className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5">
                      {resp}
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
              </div>
              <div className="flex gap-2">
                <TextInput
                  value={newResponsibility}
                  placeholder="Add responsibility"
                  onChange={(e) => setNewResponsibility(e.target.value)}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!newResponsibility.trim()) return;
                    setForm((p) => ({
                      ...p,
                      responsibilities: [
                        ...p.responsibilities,
                        newResponsibility.trim(),
                      ],
                    }));
                    setNewResponsibility("");
                  }}
                >
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <ToggleSwitch
              label="Visible on Portfolio"
              checked={form.isVisible}
              onChange={(v) => setForm((p) => ({ ...p, isVisible: v }))}
            />
            <ToggleSwitch
              label="Featured Project"
              checked={form.isFeatured}
              onChange={(v) => setForm((p) => ({ ...p, isFeatured: v }))}
            />
            <ToggleSwitch
              label="Sample Project Badge"
              checked={form.isSample}
              onChange={(v) => setForm((p) => ({ ...p, isSample: v }))}
            />
          </div>
        </CardBody>
      </Card>

      {/* Media */}
      <Card>
        <CardHeader
          title="Project Media & Screenshots"
          description="Upload cover, thumbnail, logo, gallery images, desktop/mobile screenshots, and demo video"
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <MediaPickerField
              label="Cover Image"
              value={form.coverImageUrl}
              enableCrop
              cropAspect={16 / 10}
              category="projects"
              onChange={(url) =>
                setForm((p) => ({ ...p, coverImageUrl: url }))
              }
            />
            <MediaPickerField
              label="Ribbon Thumbnail Image"
              value={form.thumbnailImageUrl}
              enableCrop
              cropAspect={1100 / 740}
              category="projects"
              onChange={(url) =>
                setForm((p) => ({ ...p, thumbnailImageUrl: url }))
              }
            />
            <MediaPickerField
              label="Project Logo (Optional)"
              value={form.logoUrl}
              category="projects"
              onChange={(url) => setForm((p) => ({ ...p, logoUrl: url }))}
            />
            <MediaPickerField
              label="Demonstration Video (Optional)"
              kind="video"
              accept="video/mp4,video/webm"
              category="projects"
              value={form.videoUrl}
              onChange={(url) => setForm((p) => ({ ...p, videoUrl: url }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cover Image Alt Text">
              <TextInput
                value={form.coverAlt}
                onChange={(e) =>
                  setForm((p) => ({ ...p, coverAlt: e.target.value }))
                }
              />
            </Field>
            <Field
              label="Local Demo Key (Optional)"
              hint="e.g. analytics, dispatch, shop, flow for built-in local demos"
            >
              <TextInput
                value={form.artKey}
                onChange={(e) =>
                  setForm((p) => ({ ...p, artKey: e.target.value }))
                }
              />
            </Field>
          </div>

          {/* Gallery / Screenshots */}
          {(
            [
              ["galleryImages", "Gallery Images", "general"],
              ["desktopScreenshots", "Desktop Screenshots", "desktop"],
              ["mobileScreenshots", "Mobile Screenshots", "mobile"],
            ] as const
          ).map(([field, heading, device]) => (
            <div
              key={field}
              className="space-y-2.5 border-t border-[var(--border)] pt-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">
                  {heading} ({form[field].length})
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addGalleryImage(field, device)}
                >
                  <Plus className="h-3.5 w-3.5" /> Add Image
                </Button>
              </div>
              {form[field].map((img, idx) => (
                <div
                  key={img.id}
                  className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 sm:grid-cols-3"
                >
                  <TextInput
                    value={img.url}
                    placeholder="Image URL"
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        [field]: p[field].map((x, i) =>
                          i === idx ? { ...x, url: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                  <TextInput
                    value={img.alt}
                    placeholder="Alt text"
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        [field]: p[field].map((x, i) =>
                          i === idx ? { ...x, alt: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                  <div className="flex gap-2">
                    <TextInput
                      value={img.caption}
                      placeholder="Caption"
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          [field]: p[field].map((x, i) =>
                            i === idx ? { ...x, caption: e.target.value } : x,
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
                          [field]: p[field].filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </CardBody>
      </Card>

      {/* Links & Live Website Preview */}
      <Card>
        <CardHeader
          title="Project Links & Live Website Preview"
          description="Configure embedded iframe preview, screenshot fallback, and repository links"
        />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Live Website URL">
              <TextInput
                value={form.liveUrl}
                placeholder="https://..."
                onChange={(e) =>
                  setForm((p) => ({ ...p, liveUrl: e.target.value }))
                }
              />
            </Field>
            <Field label="Website Preview URL (Iframe Source)">
              <TextInput
                value={form.previewUrl}
                placeholder="Defaults to Live Website URL or Demo URL"
                onChange={(e) =>
                  setForm((p) => ({ ...p, previewUrl: e.target.value }))
                }
              />
            </Field>
            <Field label="Local Demo URL">
              <TextInput
                value={form.demoUrl}
                placeholder="/demos/analytics.html"
                onChange={(e) =>
                  setForm((p) => ({ ...p, demoUrl: e.target.value }))
                }
              />
            </Field>
            <Field label="GitHub Repository URL">
              <TextInput
                value={form.githubUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, githubUrl: e.target.value }))
                }
              />
            </Field>
            <Field label="Frontend Repository URL">
              <TextInput
                value={form.frontendRepoUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, frontendRepoUrl: e.target.value }))
                }
              />
            </Field>
            <Field label="Backend Repository URL">
              <TextInput
                value={form.backendRepoUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, backendRepoUrl: e.target.value }))
                }
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Preview Mode">
              <SelectInput
                value={form.previewMode}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    previewMode: e.target.value as ProjectData["previewMode"],
                  }))
                }
              >
                <option value="iframe">Embedded Website Iframe</option>
                <option value="local-demo">Local Demonstration Page</option>
                <option value="screenshot">Screenshot Fallback Only</option>
                <option value="external-only">External Link Only</option>
              </SelectInput>
            </Field>
            <MediaPickerField
              label="Screenshot Fallback Image"
              value={form.screenshotFallbackUrl}
              category="projects"
              onChange={(url) =>
                setForm((p) => ({ ...p, screenshotFallbackUrl: url }))
              }
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <ToggleSwitch
              label="Enable Embedded Iframe Preview"
              description="Only enable for sites that permit iframe embedding (X-Frame-Options/CSP)"
              checked={form.embedEnabled}
              onChange={(v) => setForm((p) => ({ ...p, embedEnabled: v }))}
            />
            <ToggleSwitch
              label="Preview Available"
              description="Controls whether interactive preview chrome renders inside the modal"
              checked={form.previewAvailable}
              onChange={(v) => setForm((p) => ({ ...p, previewAvailable: v }))}
            />
          </div>

          {/* Custom Links */}
          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">Custom Links</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    customLinks: [
                      ...p.customLinks,
                      { id: `cl-${Date.now()}`, label: "Case Study", url: "" },
                    ],
                  }))
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Link
              </Button>
            </div>
            {form.customLinks.map((cl, idx) => (
              <div key={cl.id} className="flex gap-2">
                <TextInput
                  value={cl.label}
                  placeholder="Label"
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      customLinks: p.customLinks.map((x, i) =>
                        i === idx ? { ...x, label: e.target.value } : x,
                      ),
                    }))
                  }
                />
                <TextInput
                  value={cl.url}
                  placeholder="https://..."
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      customLinks: p.customLinks.map((x, i) =>
                        i === idx ? { ...x, url: e.target.value } : x,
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
                      customLinks: p.customLinks.filter((_, i) => i !== idx),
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

      {/* Project SEO */}
      <Card>
        <CardHeader title="Project SEO Metadata" />
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Custom SEO Title">
              <TextInput
                value={form.seoTitle}
                placeholder={`${form.title || "Project"} · Projects`}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seoTitle: e.target.value }))
                }
              />
            </Field>
            <Field label="Canonical URL Override">
              <TextInput
                value={form.canonicalUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, canonicalUrl: e.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="Meta / OG Description">
            <TextArea
              rows={2}
              value={form.seoDescription}
              onChange={(e) =>
                setForm((p) => ({ ...p, seoDescription: e.target.value }))
              }
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <MediaPickerField
              label="Open Graph Image"
              value={form.ogImageUrl}
              category="seo"
              onChange={(url) => setForm((p) => ({ ...p, ogImageUrl: url }))}
            />
            <div className="flex items-end">
              <ToggleSwitch
                label="Exclude from Search Engines (noindex)"
                checked={form.noIndex}
                onChange={(v) => setForm((p) => ({ ...p, noIndex: v }))}
              />
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
