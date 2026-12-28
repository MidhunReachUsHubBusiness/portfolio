import crypto from "node:crypto";
import type { Model } from "mongoose";
import { z } from "zod";
import { connectDB } from "@portfolio/cms/db";
import {
  AboutModel,
  AchievementModel,
  ActivityLogModel,
  AdminModel,
  ContactSettingsModel,
  DeveloperWorkspaceModel,
  EducationModel,
  ExperienceModel,
  HeroModel,
  LearningModel,
  MediaModel,
  ProjectModel,
  RevisionModel,
  SeoSettingsModel,
  SiteSettingsModel,
  SkillCategoryModel,
  SkillModel,
  type CollectionItemDoc,
  type SingletonDoc,
} from "@portfolio/cms/models";
import {
  aboutSchema,
  achievementSchema,
  contactSettingsSchema,
  developerWorkspaceSchema,
  educationSchema,
  experienceSchema,
  heroSchema,
  learningSchema,
  projectSchema,
  seoSettingsSchema,
  siteSettingsSchema,
  skillCategorySchema,
  skillSchema,
} from "@portfolio/cms/schemas";
import {
  DEFAULT_ABOUT_DATA,
  DEFAULT_CONTACT_SETTINGS_DATA,
  DEFAULT_DEVELOPER_WORKSPACE_DATA,
  DEFAULT_HERO_DATA,
  DEFAULT_SEO_SETTINGS_DATA,
  DEFAULT_SITE_SETTINGS_DATA,
} from "@portfolio/cms/seed-data";
import { deepClone, slugify } from "@portfolio/cms/sanitize";
import { auth } from "@/lib/auth";

export class CmsError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "CmsError";
    this.status = status;
  }
}

export interface AdminActor {
  id: string;
  email: string;
  name: string;
}

export async function requireAdmin(): Promise<AdminActor> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new CmsError("Authentication required", 401);
  }
  await connectDB();
  const admin = await AdminModel.findById(session.user.id)
    .select("_id email name tokenVersion")
    .lean();
  if (!admin) {
    throw new CmsError("Admin account not found", 401);
  }
  const sessionTokenVersion =
    (session.user as { tokenVersion?: number }).tokenVersion ?? 1;
  if (admin.tokenVersion !== sessionTokenVersion) {
    throw new CmsError("Session invalidated. Please sign in again.", 401);
  }
  return {
    id: String(admin._id),
    email: admin.email,
    name: admin.name,
  };
}

export type SingletonType =
  | "siteSettings"
  | "seoSettings"
  | "hero"
  | "developerWorkspace"
  | "about"
  | "contactSettings";

export type CollectionType =
  | "projects"
  | "experiences"
  | "education"
  | "skillCategories"
  | "skills"
  | "learning"
  | "achievements";

const SINGLETON_REGISTRY: Record<
  SingletonType,
  {
    model: Model<SingletonDoc>;
    schema: z.ZodTypeAny;
    defaultData: unknown;
    label: string;
    tags: string[];
  }
> = {
  siteSettings: {
    model: SiteSettingsModel,
    schema: siteSettingsSchema,
    defaultData: DEFAULT_SITE_SETTINGS_DATA,
    label: "Website Settings & Navigation",
    tags: ["portfolio", "portfolio:settings"],
  },
  seoSettings: {
    model: SeoSettingsModel,
    schema: seoSettingsSchema,
    defaultData: DEFAULT_SEO_SETTINGS_DATA,
    label: "SEO Management",
    tags: ["portfolio", "portfolio:seo"],
  },
  hero: {
    model: HeroModel,
    schema: heroSchema,
    defaultData: DEFAULT_HERO_DATA,
    label: "Home / Hero",
    tags: ["portfolio", "portfolio:hero"],
  },
  developerWorkspace: {
    model: DeveloperWorkspaceModel,
    schema: developerWorkspaceSchema,
    defaultData: DEFAULT_DEVELOPER_WORKSPACE_DATA,
    label: "Developer Workspace",
    tags: ["portfolio", "portfolio:workspace"],
  },
  about: {
    model: AboutModel,
    schema: aboutSchema,
    defaultData: DEFAULT_ABOUT_DATA,
    label: "About Me & ID Card",
    tags: ["portfolio", "portfolio:about"],
  },
  contactSettings: {
    model: ContactSettingsModel,
    schema: contactSettingsSchema,
    defaultData: DEFAULT_CONTACT_SETTINGS_DATA,
    label: "Contact Section",
    tags: ["portfolio", "portfolio:contact"],
  },
};

const COLLECTION_REGISTRY: Record<
  CollectionType,
  {
    model: Model<CollectionItemDoc>;
    schema: z.ZodTypeAny;
    label: string;
    tag: string;
    hasSlug?: boolean;
  }
> = {
  projects: {
    model: ProjectModel,
    schema: projectSchema,
    label: "Project",
    tag: "portfolio:projects",
    hasSlug: true,
  },
  experiences: {
    model: ExperienceModel,
    schema: experienceSchema,
    label: "Experience",
    tag: "portfolio:journey",
  },
  education: {
    model: EducationModel,
    schema: educationSchema,
    label: "Education",
    tag: "portfolio:journey",
  },
  skillCategories: {
    model: SkillCategoryModel,
    schema: skillCategorySchema,
    label: "Skill Category",
    tag: "portfolio:skills",
    hasSlug: true,
  },
  skills: {
    model: SkillModel,
    schema: skillSchema,
    label: "Skill",
    tag: "portfolio:skills",
    hasSlug: true,
  },
  learning: {
    model: LearningModel,
    schema: learningSchema,
    label: "Learning Topic",
    tag: "portfolio:learning",
  },
  achievements: {
    model: AchievementModel,
    schema: achievementSchema,
    label: "Achievement",
    tag: "portfolio:achievements",
  },
};

export async function bumpPublishNonce(): Promise<void> {
  const existing = await SiteSettingsModel.findOne({ key: "main" });
  if (!existing) {
    await SiteSettingsModel.create({
      key: "main",
      status: "published",
      draft: deepClone(DEFAULT_SITE_SETTINGS_DATA),
      published: deepClone(DEFAULT_SITE_SETTINGS_DATA),
      hasUnpublishedChanges: false,
      version: 1,
      publishNonce: 2,
    });
  } else {
    await SiteSettingsModel.updateOne(
      { key: "main" },
      { $inc: { publishNonce: 1 } },
    );
  }
}

export async function revalidatePublicPortfolio(
  tags: string[] = ["portfolio"],
): Promise<{ ok: boolean; status?: number; message?: string }> {
  const portfolioUrl = (
    process.env.PORTFOLIO_URL ||
    process.env.NEXT_PUBLIC_PORTFOLIO_URL ||
    "http://localhost:3000"
  )
    .trim()
    .replace(/\/$/, "");
  const secret = process.env.REVALIDATION_SECRET?.trim() || "";
  if (!portfolioUrl) {
    return { ok: false, message: "PORTFOLIO_URL not set" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(`${portfolioUrl}/api/revalidate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(secret ? { "x-revalidation-secret": secret } : {}),
      },
      body: JSON.stringify({ tags }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return { ok: res.ok, status: res.status };
  } catch (err) {
    clearTimeout(timeout);
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Revalidation unreachable",
    };
  }
}

export async function logActivity(params: {
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  details?: Record<string, unknown>;
  actor: AdminActor;
}): Promise<void> {
  await ActivityLogModel.create({
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId || "",
    summary: params.summary,
    details: params.details || {},
    actorId: params.actor.id,
    actorEmail: params.actor.email,
  });
}

export async function recordRevision(params: {
  entityType: string;
  entityId: string;
  entityLabel: string;
  action: "draft" | "publish" | "restore" | "archive" | "create" | "delete";
  snapshot: unknown;
  version: number;
  note?: string;
  actor: AdminActor;
}): Promise<void> {
  await RevisionModel.create({
    entityType: params.entityType,
    entityId: params.entityId,
    entityLabel: params.entityLabel,
    action: params.action,
    snapshot: deepClone(params.snapshot),
    version: params.version,
    note: params.note || "",
    createdBy: params.actor.id,
    createdByEmail: params.actor.email,
  });
}

function serializeSingleton<T>(doc: SingletonDoc<T>) {
  return {
    id: String(doc._id),
    key: doc.key,
    status: doc.status,
    draft: doc.draft,
    published: doc.published,
    hasUnpublishedChanges: doc.hasUnpublishedChanges,
    version: doc.version,
    lastEditedAt: doc.lastEditedAt?.toISOString() ?? null,
    publishedAt: doc.publishedAt?.toISOString() ?? null,
    updatedBy: doc.updatedBy ?? "",
    publishedBy: doc.publishedBy ?? "",
  };
}

export async function getSingleton(type: SingletonType) {
  await connectDB();
  const entry = SINGLETON_REGISTRY[type];
  let doc = await entry.model.findOne({ key: "main" }).lean<SingletonDoc>();
  if (!doc) {
    const created = await entry.model.create({
      key: "main",
      status: "published",
      draft: deepClone(entry.defaultData),
      published: deepClone(entry.defaultData),
      hasUnpublishedChanges: false,
      version: 1,
      publishNonce: 1,
    });
    doc = created.toObject() as SingletonDoc;
  }
  return serializeSingleton(doc);
}

export async function updateSingleton(params: {
  type: SingletonType;
  mode: "draft" | "publish";
  input: unknown;
  expectedVersion?: number;
  actor: AdminActor;
}) {
  await connectDB();
  const entry = SINGLETON_REGISTRY[params.type];
  const parsed = entry.schema.safeParse(params.input);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((i) => `${i.path.join(".") || "field"}: ${i.message}`)
      .join("; ");
    throw new CmsError(msg, 400);
  }

  let doc = await entry.model.findOne({ key: "main" });
  if (!doc) {
    doc = await entry.model.create({
      key: "main",
      status: "published",
      draft: deepClone(entry.defaultData),
      published: deepClone(entry.defaultData),
      hasUnpublishedChanges: false,
      version: 1,
      publishNonce: 1,
    });
  }

  if (
    params.expectedVersion !== undefined &&
    doc.version !== params.expectedVersion
  ) {
    throw new CmsError(
      "This content was updated elsewhere. Reload the page to get the latest version.",
      409,
    );
  }

  const now = new Date();
  const cleanData = parsed.data;
  const nextVersion = doc.version + 1;

  if (params.mode === "draft") {
    const changedFromPublished =
      JSON.stringify(cleanData) !== JSON.stringify(doc.published);
    doc.draft = cleanData;
    doc.hasUnpublishedChanges = changedFromPublished;
    doc.lastEditedAt = now;
    doc.updatedBy = params.actor.email;
    doc.version = nextVersion;
    doc.markModified("draft");
    await doc.save();

    await recordRevision({
      entityType: params.type,
      entityId: "main",
      entityLabel: entry.label,
      action: "draft",
      snapshot: cleanData,
      version: nextVersion,
      actor: params.actor,
    });
    await logActivity({
      action: `${params.type}.draft`,
      entityType: params.type,
      entityId: "main",
      summary: `Saved draft for ${entry.label}`,
      actor: params.actor,
    });

    return {
      item: serializeSingleton(doc.toObject() as SingletonDoc),
      revalidated: false,
    };
  }

  doc.draft = deepClone(cleanData);
  doc.published = deepClone(cleanData);
  doc.status = "published";
  doc.hasUnpublishedChanges = false;
  doc.lastEditedAt = now;
  doc.publishedAt = now;
  doc.updatedBy = params.actor.email;
  doc.publishedBy = params.actor.email;
  doc.version = nextVersion;
  if (params.type === "siteSettings") {
    doc.publishNonce = (doc.publishNonce ?? 1) + 1;
  }
  doc.markModified("draft");
  doc.markModified("published");
  await doc.save();

  if (params.type !== "siteSettings") {
    await bumpPublishNonce();
  }

  await recordRevision({
    entityType: params.type,
    entityId: "main",
    entityLabel: entry.label,
    action: "publish",
    snapshot: cleanData,
    version: nextVersion,
    actor: params.actor,
  });
  await logActivity({
    action: `${params.type}.publish`,
    entityType: params.type,
    entityId: "main",
    summary: `Published ${entry.label}`,
    actor: params.actor,
  });

  const reval = await revalidatePublicPortfolio(entry.tags);

  return {
    item: serializeSingleton(doc.toObject() as SingletonDoc),
    revalidated: reval.ok,
  };
}

export async function discardSingletonDraft(
  type: SingletonType,
  actor: AdminActor,
) {
  await connectDB();
  const entry = SINGLETON_REGISTRY[type];
  const doc = await entry.model.findOne({ key: "main" });
  if (!doc) throw new CmsError("Content record not found", 404);

  doc.draft = deepClone(doc.published);
  doc.hasUnpublishedChanges = false;
  doc.version += 1;
  doc.updatedBy = actor.email;
  doc.markModified("draft");
  await doc.save();

  await logActivity({
    action: `${type}.discard`,
    entityType: type,
    entityId: "main",
    summary: `Discarded draft changes for ${entry.label}`,
    actor,
  });

  return serializeSingleton(doc.toObject() as SingletonDoc);
}

function serializeCollectionDoc<T>(doc: CollectionItemDoc<T>) {
  return {
    id: String(doc._id),
    slug: doc.slug ?? "",
    categorySlug: doc.categorySlug ?? "",
    gridRow: doc.gridRow ?? null,
    gridColumn: doc.gridColumn ?? null,
    status: doc.status,
    isVisible: doc.isVisible,
    isFeatured: doc.isFeatured ?? false,
    isSample: doc.isSample ?? false,
    displayOrder: doc.displayOrder,
    data: doc.data,
    draftData: doc.draftData,
    hasUnpublishedChanges: doc.hasUnpublishedChanges,
    version: doc.version,
    lastEditedAt: doc.lastEditedAt?.toISOString() ?? null,
    publishedAt: doc.publishedAt?.toISOString() ?? null,
    updatedBy: doc.updatedBy ?? "",
    publishedBy: doc.publishedBy ?? "",
    createdAt: doc.createdAt?.toISOString() ?? null,
    updatedAt: doc.updatedAt?.toISOString() ?? null,
  };
}

function getItemLabel(type: CollectionType, data: Record<string, unknown>): string {
  return String(
    data.title ||
      data.name ||
      data.position ||
      data.degree ||
      data.companyName ||
      data.institutionName ||
      type,
  );
}

async function assertCollectionConstraints(
  type: CollectionType,
  cleanData: Record<string, unknown>,
  excludeId?: string,
) {
  const entry = COLLECTION_REGISTRY[type];
  if (entry.hasSlug && typeof cleanData.slug === "string") {
    const conflict = await entry.model
      .findOne({
        slug: cleanData.slug,
        ...(excludeId ? { _id: { $ne: excludeId } } : {}),
      })
      .select("_id")
      .lean();
    if (conflict) {
      throw new CmsError(
        `Slug "${cleanData.slug}" is already in use by another ${entry.label.toLowerCase()}.`,
        409,
      );
    }
  }

  if (type === "skills") {
    const row = Number(cleanData.gridRow);
    const col = Number(cleanData.gridColumn);
    const catSlug = String(cleanData.categorySlug || "");

    const catExists = await SkillCategoryModel.findOne({
      slug: catSlug,
      status: { $ne: "archived" },
    })
      .select("_id")
      .lean();
    if (!catExists) {
      throw new CmsError(`Skill category "${catSlug}" does not exist.`, 400);
    }

    const cellConflict = await SkillModel.findOne({
      status: { $ne: "archived" },
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
      $or: [
        { "draftData.gridRow": row, "draftData.gridColumn": col },
        { gridRow: row, gridColumn: col },
      ],
    })
      .select("_id draftData.name")
      .lean();

    if (cellConflict) {
      const existingName =
        (cellConflict.draftData as { name?: string })?.name || "another skill";
      throw new CmsError(
        `Grid cell Row ${row}, Column ${col} is already occupied by ${existingName}. Move or swap the existing skill first.`,
        409,
      );
    }
  }
}

export async function listCollection(type: CollectionType) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[type];
  const sort: Record<string, 1 | -1> =
    type === "skills"
      ? { gridRow: 1, gridColumn: 1, displayOrder: 1 }
      : { displayOrder: 1, createdAt: 1 };
  const docs = await entry.model.find().sort(sort).lean<CollectionItemDoc[]>();
  return docs.map(serializeCollectionDoc);
}

export async function getCollectionItem(type: CollectionType, id: string) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[type];
  const doc = await entry.model.findById(id).lean<CollectionItemDoc | null>();
  if (!doc) throw new CmsError(`${entry.label} not found`, 404);
  return serializeCollectionDoc(doc);
}

export async function createCollectionItem(params: {
  type: CollectionType;
  input: unknown;
  publishImmediately: boolean;
  actor: AdminActor;
}) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[params.type];
  const raw = { ...(params.input as Record<string, unknown>) };

  if (entry.hasSlug && !raw.slug) {
    const sourceName = String(raw.title || raw.name || "item");
    raw.slug = slugify(sourceName) || `item-${Date.now()}`;
  }

  const parsed = entry.schema.safeParse(raw);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((i) => `${i.path.join(".") || "field"}: ${i.message}`)
      .join("; ");
    throw new CmsError(msg, 400);
  }
  const cleanData = parsed.data as Record<string, unknown>;
  await assertCollectionConstraints(params.type, cleanData);

  const now = new Date();
  const count = await entry.model.countDocuments();
  const displayOrder =
    typeof cleanData.displayOrder === "number"
      ? cleanData.displayOrder
      : count;
  cleanData.displayOrder = displayOrder;

  const doc = await entry.model.create({
    ...(entry.hasSlug ? { slug: String(cleanData.slug) } : {}),
    ...(params.type === "skills"
      ? {
          categorySlug: String(cleanData.categorySlug),
          gridRow: Number(cleanData.gridRow),
          gridColumn: Number(cleanData.gridColumn),
        }
      : {}),
    status: params.publishImmediately ? "published" : "draft",
    isVisible: cleanData.isVisible !== false,
    isFeatured: Boolean(cleanData.isFeatured),
    isSample: Boolean(cleanData.isSample),
    displayOrder,
    data: params.publishImmediately ? deepClone(cleanData) : null,
    draftData: deepClone(cleanData),
    hasUnpublishedChanges: !params.publishImmediately,
    version: 1,
    lastEditedAt: now,
    publishedAt: params.publishImmediately ? now : null,
    createdBy: params.actor.email,
    updatedBy: params.actor.email,
    publishedBy: params.publishImmediately ? params.actor.email : "",
  });

  const label = getItemLabel(params.type, cleanData);
  await recordRevision({
    entityType: params.type,
    entityId: String(doc._id),
    entityLabel: label,
    action: params.publishImmediately ? "publish" : "create",
    snapshot: cleanData,
    version: 1,
    actor: params.actor,
  });
  await logActivity({
    action: `${params.type}.${params.publishImmediately ? "publish" : "create"}`,
    entityType: params.type,
    entityId: String(doc._id),
    summary: `${params.publishImmediately ? "Created and published" : "Created draft"} ${entry.label}: ${label}`,
    actor: params.actor,
  });

  if (params.publishImmediately) {
    await bumpPublishNonce();
    await revalidatePublicPortfolio(["portfolio", entry.tag]);
  }

  return serializeCollectionDoc(doc.toObject() as CollectionItemDoc);
}

export async function updateCollectionItem(params: {
  type: CollectionType;
  id: string;
  mode: "draft" | "publish";
  input: unknown;
  expectedVersion?: number;
  actor: AdminActor;
}) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[params.type];
  const doc = await entry.model.findById(params.id);
  if (!doc) throw new CmsError(`${entry.label} not found`, 404);

  if (
    params.expectedVersion !== undefined &&
    doc.version !== params.expectedVersion
  ) {
    throw new CmsError(
      "This item was modified in another session. Refresh to load the latest version.",
      409,
    );
  }

  const parsed = entry.schema.safeParse(params.input);
  if (!parsed.success) {
    const msg = parsed.error.issues
      .map((i) => `${i.path.join(".") || "field"}: ${i.message}`)
      .join("; ");
    throw new CmsError(msg, 400);
  }
  const cleanData = parsed.data as Record<string, unknown>;
  await assertCollectionConstraints(params.type, cleanData, params.id);

  const now = new Date();
  const nextVersion = doc.version + 1;
  const label = getItemLabel(params.type, cleanData);

  doc.draftData = deepClone(cleanData);
  doc.lastEditedAt = now;
  doc.updatedBy = params.actor.email;
  doc.version = nextVersion;

  if (params.mode === "draft") {
    const sameAsLive =
      doc.status === "published" &&
      doc.data &&
      JSON.stringify(cleanData) === JSON.stringify(doc.data);
    doc.hasUnpublishedChanges = !sameAsLive;
    if (doc.status !== "published") {
      if (entry.hasSlug) doc.slug = String(cleanData.slug);
      doc.isVisible = cleanData.isVisible !== false;
      doc.displayOrder = Number(cleanData.displayOrder ?? doc.displayOrder);
      if (params.type === "skills") {
        doc.categorySlug = String(cleanData.categorySlug);
        doc.gridRow = Number(cleanData.gridRow);
        doc.gridColumn = Number(cleanData.gridColumn);
      }
    }
    doc.markModified("draftData");
    await doc.save();

    await recordRevision({
      entityType: params.type,
      entityId: String(doc._id),
      entityLabel: label,
      action: "draft",
      snapshot: cleanData,
      version: nextVersion,
      actor: params.actor,
    });
    await logActivity({
      action: `${params.type}.draft`,
      entityType: params.type,
      entityId: String(doc._id),
      summary: `Saved draft for ${entry.label}: ${label}`,
      actor: params.actor,
    });

    return {
      item: serializeCollectionDoc(doc.toObject() as CollectionItemDoc),
      revalidated: false,
    };
  }

  // Publish mode
  doc.data = deepClone(cleanData);
  doc.status = "published";
  doc.hasUnpublishedChanges = false;
  doc.publishedAt = now;
  doc.publishedBy = params.actor.email;
  doc.isVisible = cleanData.isVisible !== false;
  doc.isFeatured = Boolean(cleanData.isFeatured);
  doc.isSample = Boolean(cleanData.isSample);
  doc.displayOrder = Number(cleanData.displayOrder ?? doc.displayOrder);
  if (entry.hasSlug) doc.slug = String(cleanData.slug);
  if (params.type === "skills") {
    doc.categorySlug = String(cleanData.categorySlug);
    doc.gridRow = Number(cleanData.gridRow);
    doc.gridColumn = Number(cleanData.gridColumn);
  }
  doc.markModified("draftData");
  doc.markModified("data");
  await doc.save();

  await bumpPublishNonce();
  await recordRevision({
    entityType: params.type,
    entityId: String(doc._id),
    entityLabel: label,
    action: "publish",
    snapshot: cleanData,
    version: nextVersion,
    actor: params.actor,
  });
  await logActivity({
    action: `${params.type}.publish`,
    entityType: params.type,
    entityId: String(doc._id),
    summary: `Published ${entry.label}: ${label}`,
    actor: params.actor,
  });

  const reval = await revalidatePublicPortfolio(["portfolio", entry.tag]);
  return {
    item: serializeCollectionDoc(doc.toObject() as CollectionItemDoc),
    revalidated: reval.ok,
  };
}

export async function discardCollectionDraft(
  type: CollectionType,
  id: string,
  actor: AdminActor,
) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[type];
  const doc = await entry.model.findById(id);
  if (!doc) throw new CmsError(`${entry.label} not found`, 404);
  if (!doc.data) {
    throw new CmsError("Cannot discard an unpublished draft; delete it instead.", 400);
  }
  doc.draftData = deepClone(doc.data);
  doc.hasUnpublishedChanges = false;
  doc.version += 1;
  doc.updatedBy = actor.email;
  doc.markModified("draftData");
  await doc.save();

  await logActivity({
    action: `${type}.discard`,
    entityType: type,
    entityId: id,
    summary: `Discarded draft changes for ${getItemLabel(type, doc.data as Record<string, unknown>)}`,
    actor,
  });
  return serializeCollectionDoc(doc.toObject() as CollectionItemDoc);
}

export async function archiveCollectionItem(
  type: CollectionType,
  id: string,
  actor: AdminActor,
) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[type];
  const doc = await entry.model.findById(id);
  if (!doc) throw new CmsError(`${entry.label} not found`, 404);

  if (type === "skillCategories") {
    const activeSkills = await SkillModel.countDocuments({
      categorySlug: doc.slug,
      status: { $ne: "archived" },
    });
    if (activeSkills > 0) {
      throw new CmsError(
        `Cannot archive category "${doc.slug}" while ${activeSkills} active skill(s) belong to it.`,
        409,
      );
    }
  }

  const wasPublished = doc.status === "published";
  doc.status = "archived";
  doc.updatedBy = actor.email;
  doc.version += 1;
  await doc.save();

  const label = getItemLabel(type, doc.draftData as Record<string, unknown>);
  await recordRevision({
    entityType: type,
    entityId: id,
    entityLabel: label,
    action: "archive",
    snapshot: doc.draftData,
    version: doc.version,
    actor,
  });
  await logActivity({
    action: `${type}.archive`,
    entityType: type,
    entityId: id,
    summary: `Archived ${entry.label}: ${label}`,
    actor,
  });

  if (wasPublished) {
    await bumpPublishNonce();
    await revalidatePublicPortfolio(["portfolio", entry.tag]);
  }
  return serializeCollectionDoc(doc.toObject() as CollectionItemDoc);
}

export async function deleteCollectionItem(
  type: CollectionType,
  id: string,
  actor: AdminActor,
) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[type];
  const doc = await entry.model.findById(id);
  if (!doc) throw new CmsError(`${entry.label} not found`, 404);

  if (type === "skillCategories") {
    const referencing = await SkillModel.countDocuments({
      categorySlug: doc.slug,
    });
    if (referencing > 0) {
      throw new CmsError(
        `Cannot delete category "${doc.slug}" while ${referencing} skill(s) reference it. Reassign those skills first.`,
        409,
      );
    }
  }

  const wasPublished = doc.status === "published";
  const label = getItemLabel(type, doc.draftData as Record<string, unknown>);

  await recordRevision({
    entityType: type,
    entityId: id,
    entityLabel: label,
    action: "delete",
    snapshot: doc.draftData,
    version: doc.version,
    actor,
  });
  await entry.model.deleteOne({ _id: doc._id });
  await logActivity({
    action: `${type}.delete`,
    entityType: type,
    entityId: id,
    summary: `Deleted ${entry.label}: ${label}`,
    actor,
  });

  if (wasPublished) {
    await bumpPublishNonce();
    await revalidatePublicPortfolio(["portfolio", entry.tag]);
  }
  return { deleted: true, id };
}

export async function reorderCollectionItems(
  type: CollectionType,
  orderedIds: string[],
  actor: AdminActor,
) {
  await connectDB();
  const entry = COLLECTION_REGISTRY[type];
  let publishedTouched = false;

  for (let i = 0; i < orderedIds.length; i++) {
    const doc = await entry.model.findById(orderedIds[i]);
    if (!doc) continue;
    doc.displayOrder = i;
    if (doc.draftData && typeof doc.draftData === "object") {
      doc.draftData = {
        ...(doc.draftData as Record<string, unknown>),
        displayOrder: i,
      };
      doc.markModified("draftData");
    }
    if (doc.status === "published" && doc.data && typeof doc.data === "object") {
      doc.data = {
        ...(doc.data as Record<string, unknown>),
        displayOrder: i,
      };
      doc.markModified("data");
      publishedTouched = true;
    }
    doc.updatedBy = actor.email;
    await doc.save();
  }

  await logActivity({
    action: `${type}.reorder`,
    entityType: type,
    summary: `Reordered ${orderedIds.length} ${entry.label.toLowerCase()} entries`,
    actor,
  });

  if (publishedTouched) {
    await bumpPublishNonce();
    await revalidatePublicPortfolio(["portfolio", entry.tag]);
  }
  return listCollection(type);
}

export async function duplicateProject(id: string, actor: AdminActor) {
  await connectDB();
  const source = await ProjectModel.findById(id).lean<CollectionItemDoc | null>();
  if (!source) throw new CmsError("Project not found", 404);
  const baseData = deepClone(source.draftData as Record<string, unknown>);
  const suffix = crypto.randomBytes(2).toString("hex");
  const nextSlug = `${String(baseData.slug || "project")}-copy-${suffix}`.slice(0, 75);
  baseData.title = `${String(baseData.title || "Project")} (Copy)`;
  baseData.slug = nextSlug;
  baseData.isSample = false;

  return createCollectionItem({
    type: "projects",
    input: baseData,
    publishImmediately: false,
    actor,
  });
}

export async function moveSkillGridPosition(params: {
  skillId: string;
  targetRow: number;
  targetColumn: number;
  publishImmediately: boolean;
  actor: AdminActor;
}) {
  await connectDB();
  if (
    params.targetRow < 1 ||
    params.targetRow > 12 ||
    params.targetColumn < 1 ||
    params.targetColumn > 8
  ) {
    throw new CmsError("Target cell must be within columns 1–8 and rows 1–12", 400);
  }
  const source = await SkillModel.findById(params.skillId);
  if (!source) throw new CmsError("Skill not found", 404);

  const occupant = await SkillModel.findOne({
    _id: { $ne: source._id },
    status: { $ne: "archived" },
    gridRow: params.targetRow,
    gridColumn: params.targetColumn,
  });

  const oldRow = source.gridRow ?? 1;
  const oldCol = source.gridColumn ?? 1;

  const updatePos = (
    doc: CollectionItemDoc,
    row: number,
    col: number,
    publish: boolean,
  ) => {
    doc.gridRow = row;
    doc.gridColumn = col;
    doc.draftData = {
      ...(doc.draftData as Record<string, unknown>),
      gridRow: row,
      gridColumn: col,
    };
    if (publish && doc.status === "published" && doc.data) {
      doc.data = {
        ...(doc.data as Record<string, unknown>),
        gridRow: row,
        gridColumn: col,
      };
    }
    doc.updatedBy = params.actor.email;
    doc.version += 1;
  };

  if (occupant) {
    updatePos(occupant, oldRow, oldCol, params.publishImmediately);
    occupant.markModified("draftData");
    occupant.markModified("data");
    await occupant.save();
  }

  updatePos(
    source,
    params.targetRow,
    params.targetColumn,
    params.publishImmediately,
  );
  source.markModified("draftData");
  source.markModified("data");
  await source.save();

  await logActivity({
    action: "skills.move_cell",
    entityType: "skills",
    entityId: params.skillId,
    summary: occupant
      ? `Swapped skill cell (${oldRow},${oldCol}) with (${params.targetRow},${params.targetColumn})`
      : `Moved skill to row ${params.targetRow}, col ${params.targetColumn}`,
    actor: params.actor,
  });

  if (params.publishImmediately) {
    await bumpPublishNonce();
    await revalidatePublicPortfolio(["portfolio", "portfolio:skills"]);
  }

  return listCollection("skills");
}

export async function restoreRevision(params: {
  revisionId: string;
  publishImmediately: boolean;
  actor: AdminActor;
}) {
  await connectDB();
  const rev = await RevisionModel.findById(params.revisionId).lean();
  if (!rev) throw new CmsError("Revision not found", 404);

  if (rev.entityType in SINGLETON_REGISTRY) {
    return updateSingleton({
      type: rev.entityType as SingletonType,
      mode: params.publishImmediately ? "publish" : "draft",
      input: rev.snapshot,
      actor: params.actor,
    });
  }

  if (rev.entityType in COLLECTION_REGISTRY) {
    const type = rev.entityType as CollectionType;
    const entry = COLLECTION_REGISTRY[type];
    const existing = await entry.model.findById(rev.entityId);
    if (!existing) {
      return createCollectionItem({
        type,
        input: rev.snapshot,
        publishImmediately: params.publishImmediately,
        actor: params.actor,
      });
    }
    return updateCollectionItem({
      type,
      id: rev.entityId,
      mode: params.publishImmediately ? "publish" : "draft",
      input: rev.snapshot,
      actor: params.actor,
    });
  }

  throw new CmsError("Unsupported revision entity type", 400);
}

export async function findMediaReferences(url: string) {
  await connectDB();
  const references: Array<{
    entityType: string;
    entityId: string;
    label: string;
    isPublished: boolean;
  }> = [];

  if (!url) return references;

  const checkSingletons: Array<[SingletonType, string]> = [
    ["siteSettings", "Website Settings"],
    ["seoSettings", "SEO Settings"],
    ["about", "About Me & ID Card"],
  ];

  for (const [type, label] of checkSingletons) {
    const doc = await SINGLETON_REGISTRY[type].model
      .findOne({ key: "main" })
      .lean<SingletonDoc | null>();
    if (!doc) continue;
    const pubStr = JSON.stringify(doc.published ?? {});
    const draftStr = JSON.stringify(doc.draft ?? {});
    if (pubStr.includes(url) || draftStr.includes(url)) {
      references.push({
        entityType: type,
        entityId: "main",
        label,
        isPublished: pubStr.includes(url),
      });
    }
  }

  const checkCols: CollectionType[] = [
    "projects",
    "experiences",
    "education",
    "achievements",
  ];
  for (const col of checkCols) {
    const docs = await COLLECTION_REGISTRY[col].model
      .find()
      .lean<CollectionItemDoc[]>();
    for (const d of docs) {
      const pubStr = JSON.stringify(d.data ?? {});
      const draftStr = JSON.stringify(d.draftData ?? {});
      if (pubStr.includes(url) || draftStr.includes(url)) {
        references.push({
          entityType: col,
          entityId: String(d._id),
          label: getItemLabel(col, (d.draftData ?? d.data ?? {}) as Record<string, unknown>),
          isPublished: d.status === "published" && pubStr.includes(url),
        });
      }
    }
  }

  return references;
}

export async function getDashboardOverview() {
  await connectDB();
  const [
    projects,
    skillsCount,
    experiencesCount,
    educationCount,
    achievementsCount,
    learningCount,
    mediaCount,
    recentLogs,
    recentRevisions,
    siteDoc,
    heroDoc,
    workspaceDoc,
    aboutDoc,
    contactDoc,
    seoDoc,
  ] = await Promise.all([
    ProjectModel.find()
      .select("status draftData.title slug hasUnpublishedChanges updatedAt publishedAt")
      .lean(),
    SkillModel.countDocuments({ status: { $ne: "archived" } }),
    ExperienceModel.countDocuments({ status: { $ne: "archived" } }),
    EducationModel.countDocuments({ status: { $ne: "archived" } }),
    AchievementModel.countDocuments({ status: { $ne: "archived" } }),
    LearningModel.countDocuments({ status: { $ne: "archived" } }),
    MediaModel.countDocuments(),
    ActivityLogModel.find().sort({ createdAt: -1 }).limit(12).lean(),
    RevisionModel.find().sort({ createdAt: -1 }).limit(10).lean(),
    SiteSettingsModel.findOne({ key: "main" })
      .select("hasUnpublishedChanges lastEditedAt publishedAt")
      .lean(),
    HeroModel.findOne({ key: "main" })
      .select("hasUnpublishedChanges lastEditedAt publishedAt")
      .lean(),
    DeveloperWorkspaceModel.findOne({ key: "main" })
      .select("hasUnpublishedChanges lastEditedAt publishedAt")
      .lean(),
    AboutModel.findOne({ key: "main" })
      .select("hasUnpublishedChanges lastEditedAt publishedAt")
      .lean(),
    ContactSettingsModel.findOne({ key: "main" })
      .select("hasUnpublishedChanges lastEditedAt publishedAt")
      .lean(),
    SeoSettingsModel.findOne({ key: "main" })
      .select("hasUnpublishedChanges lastEditedAt publishedAt")
      .lean(),
  ]);

  const totalProjects = projects.filter((p) => p.status !== "archived").length;
  const publishedProjects = projects.filter((p) => p.status === "published").length;
  const draftProjects = projects.filter((p) => p.status === "draft").length;

  const singletonTimestamps = [
    siteDoc?.publishedAt,
    heroDoc?.publishedAt,
    workspaceDoc?.publishedAt,
    aboutDoc?.publishedAt,
    contactDoc?.publishedAt,
    seoDoc?.publishedAt,
    ...projects.map((p) => p.publishedAt),
  ]
    .filter(Boolean)
    .map((d) => new Date(d as Date).getTime());

  const lastPortfolioUpdate =
    singletonTimestamps.length > 0
      ? new Date(Math.max(...singletonTimestamps)).toISOString()
      : null;

  const pendingDrafts: Array<{
    type: string;
    label: string;
    href: string;
    state: string;
    updatedAt: string | null;
  }> = [];

  const singletonCheck: Array<[SingletonDoc | null, string, string, string]> = [
    [heroDoc as SingletonDoc | null, "hero", "Home / Hero", "/content/hero"],
    [
      workspaceDoc as SingletonDoc | null,
      "developerWorkspace",
      "Developer Workspace",
      "/content/workspace",
    ],
    [aboutDoc as SingletonDoc | null, "about", "About Me & ID Card", "/content/about"],
    [
      contactDoc as SingletonDoc | null,
      "contactSettings",
      "Contact Section",
      "/content/contact",
    ],
    [
      siteDoc as SingletonDoc | null,
      "siteSettings",
      "Website Settings",
      "/config/settings",
    ],
    [seoDoc as SingletonDoc | null, "seoSettings", "SEO Settings", "/config/seo"],
  ];

  for (const [doc, type, label, href] of singletonCheck) {
    if (doc?.hasUnpublishedChanges) {
      pendingDrafts.push({
        type,
        label,
        href,
        state: "Unpublished edits",
        updatedAt: doc.lastEditedAt ? new Date(doc.lastEditedAt).toISOString() : null,
      });
    }
  }

  for (const p of projects) {
    if (p.status === "draft" || p.hasUnpublishedChanges) {
      pendingDrafts.push({
        type: "projects",
        label: (p.draftData as { title?: string })?.title || p.slug || "Project",
        href: `/content/projects/${String(p._id)}`,
        state: p.status === "draft" ? "Draft project" : "Unpublished project edits",
        updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : null,
      });
    }
  }

  return {
    stats: {
      totalProjects,
      publishedProjects,
      draftProjects,
      totalSkills: skillsCount,
      totalExperiences: experiencesCount,
      totalEducation: educationCount,
      totalAchievements: achievementsCount,
      totalLearning: learningCount,
      uploadedMediaCount: mediaCount,
      lastPortfolioUpdate,
    },
    pendingDrafts,
    recentlyEdited: recentRevisions.map((r) => ({
      id: String(r._id),
      entityType: r.entityType,
      entityId: r.entityId,
      entityLabel: r.entityLabel,
      action: r.action,
      version: r.version,
      actorEmail: r.createdByEmail,
      createdAt: r.createdAt.toISOString(),
    })),
    recentActivity: recentLogs.map((l) => ({
      id: String(l._id),
      action: l.action,
      entityType: l.entityType,
      summary: l.summary,
      actorEmail: l.actorEmail,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}

export async function searchAdminContent(query: string) {
  await connectDB();
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const staticRoutes = [
    { label: "Dashboard Overview", group: "Dashboard", href: "/" },
    { label: "Home / Hero Content", group: "Portfolio", href: "/content/hero" },
    { label: "Developer Workspace", group: "Portfolio", href: "/content/workspace" },
    { label: "About Me & ID Card", group: "Portfolio", href: "/content/about" },
    { label: "Projects", group: "Portfolio", href: "/content/projects" },
    { label: "Experience", group: "Portfolio", href: "/content/experience" },
    { label: "Education", group: "Portfolio", href: "/content/education" },
    { label: "Skills Periodic Table", group: "Portfolio", href: "/content/skills" },
    { label: "Learning Topics", group: "Portfolio", href: "/content/learning" },
    { label: "Achievements & Milestones", group: "Portfolio", href: "/content/achievements" },
    { label: "Contact Section", group: "Portfolio", href: "/content/contact" },
    { label: "Media Library", group: "Assets", href: "/assets/media" },
    { label: "Resume Management", group: "Assets", href: "/assets/resume" },
    { label: "Navigation Manager", group: "Configuration", href: "/config/navigation" },
    { label: "Social Links", group: "Configuration", href: "/config/social" },
    { label: "SEO Management", group: "Configuration", href: "/config/seo" },
    { label: "Website Settings", group: "Configuration", href: "/config/settings" },
    { label: "Account Settings", group: "Configuration", href: "/config/account" },
    { label: "Revision History", group: "Configuration", href: "/config/revisions" },
    { label: "Preview Portfolio", group: "Preview", href: "/preview" },
  ].filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q),
  );

  const [projects, skills, media] = await Promise.all([
    ProjectModel.find().select("draftData.title draftData.category slug").lean(),
    SkillModel.find().select("draftData.name draftData.symbol").lean(),
    MediaModel.find().select("originalName category kind").lean(),
  ]);

  const projectHits = projects
    .filter((p) => {
      const d = p.draftData as { title?: string; category?: string };
      return (
        (d.title || "").toLowerCase().includes(q) ||
        (d.category || "").toLowerCase().includes(q) ||
        (p.slug || "").toLowerCase().includes(q)
      );
    })
    .slice(0, 6)
    .map((p) => ({
      label: (p.draftData as { title?: string })?.title || p.slug || "Project",
      group: "Project",
      href: `/content/projects/${String(p._id)}`,
    }));

  const skillHits = skills
    .filter((s) => {
      const d = s.draftData as { name?: string; symbol?: string };
      return (
        (d.name || "").toLowerCase().includes(q) ||
        (d.symbol || "").toLowerCase().includes(q)
      );
    })
    .slice(0, 6)
    .map((s) => ({
      label: `${(s.draftData as { name?: string })?.name || "Skill"} (${(s.draftData as { symbol?: string })?.symbol || ""})`,
      group: "Skill",
      href: "/content/skills",
    }));

  const mediaHits = media
    .filter((m) => m.originalName.toLowerCase().includes(q))
    .slice(0, 5)
    .map((m) => ({
      label: m.originalName,
      group: `Media (${m.kind})`,
      href: "/assets/media",
    }));

  return [...staticRoutes.slice(0, 6), ...projectHits, ...skillHits, ...mediaHits];
}
