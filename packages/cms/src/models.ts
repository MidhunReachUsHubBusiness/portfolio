import mongoose, { Schema, type Model } from "mongoose";

export interface AdminDoc {
  _id: mongoose.Types.ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  role: "owner";
  tokenVersion: number;
  lastLoginAt?: Date | null;
  passwordChangedAt?: Date | null;
  failedLoginAttempts: number;
  lockedUntil?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<AdminDoc>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["owner"], default: "owner" },
    tokenVersion: { type: Number, default: 1 },
    lastLoginAt: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
  },
  { timestamps: true, collection: "admins" },
);

export interface RateLimitDoc {
  key: string;
  count: number;
  resetAt: Date;
}

const RateLimitSchema = new Schema<RateLimitDoc>(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    resetAt: { type: Date, required: true },
  },
  { collection: "rateLimits" },
);
RateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

export interface SingletonDoc<T = unknown> {
  _id: mongoose.Types.ObjectId;
  key: string;
  status: "draft" | "published";
  isVisible: boolean;
  displayOrder: number;
  draft: T;
  published: T;
  hasUnpublishedChanges: boolean;
  version: number;
  publishNonce?: number;
  lastEditedAt?: Date | null;
  publishedAt?: Date | null;
  createdBy?: string;
  updatedBy?: string;
  publishedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

function createSingletonSchema(collection: string) {
  return new Schema<SingletonDoc>(
    {
      key: { type: String, required: true, unique: true, default: "main" },
      status: {
        type: String,
        enum: ["draft", "published"],
        default: "published",
      },
      isVisible: { type: Boolean, default: true },
      displayOrder: { type: Number, default: 0 },
      draft: { type: Schema.Types.Mixed, required: true },
      published: { type: Schema.Types.Mixed, required: true },
      hasUnpublishedChanges: { type: Boolean, default: false },
      version: { type: Number, default: 1 },
      publishNonce: { type: Number, default: 1 },
      lastEditedAt: { type: Date, default: Date.now },
      publishedAt: { type: Date, default: Date.now },
      createdBy: { type: String, default: "system" },
      updatedBy: { type: String, default: "system" },
      publishedBy: { type: String, default: "system" },
    },
    { timestamps: true, collection, minimize: false },
  );
}

export interface CollectionItemDoc<T = unknown> {
  _id: mongoose.Types.ObjectId;
  slug?: string;
  categorySlug?: string;
  gridRow?: number;
  gridColumn?: number;
  status: "draft" | "published" | "archived";
  isVisible: boolean;
  isFeatured?: boolean;
  isSample?: boolean;
  displayOrder: number;
  data: T | null;
  draftData: T;
  hasUnpublishedChanges: boolean;
  version: number;
  lastEditedAt?: Date | null;
  publishedAt?: Date | null;
  createdBy?: string;
  updatedBy?: string;
  publishedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<CollectionItemDoc>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0, index: true },
    data: { type: Schema.Types.Mixed, default: null },
    draftData: { type: Schema.Types.Mixed, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    lastEditedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date, default: null },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    publishedBy: { type: String, default: "" },
  },
  { timestamps: true, collection: "projects", minimize: false },
);
ProjectSchema.index({ status: 1, isVisible: 1, displayOrder: 1 });

const ExperienceSchema = new Schema<CollectionItemDoc>(
  {
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0, index: true },
    data: { type: Schema.Types.Mixed, default: null },
    draftData: { type: Schema.Types.Mixed, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    lastEditedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date, default: null },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    publishedBy: { type: String, default: "" },
  },
  { timestamps: true, collection: "experiences", minimize: false },
);
ExperienceSchema.index({ status: 1, isVisible: 1, displayOrder: 1 });

const EducationSchema = new Schema<CollectionItemDoc>(
  {
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0, index: true },
    data: { type: Schema.Types.Mixed, default: null },
    draftData: { type: Schema.Types.Mixed, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    lastEditedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date, default: null },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    publishedBy: { type: String, default: "" },
  },
  { timestamps: true, collection: "education", minimize: false },
);
EducationSchema.index({ status: 1, isVisible: 1, displayOrder: 1 });

const SkillCategorySchema = new Schema<CollectionItemDoc>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0, index: true },
    data: { type: Schema.Types.Mixed, default: null },
    draftData: { type: Schema.Types.Mixed, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    lastEditedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date, default: null },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    publishedBy: { type: String, default: "" },
  },
  { timestamps: true, collection: "skillCategories", minimize: false },
);

const SkillSchema = new Schema<CollectionItemDoc>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    categorySlug: { type: String, required: true, index: true },
    gridRow: { type: Number, required: true, min: 1, max: 12 },
    gridColumn: { type: Number, required: true, min: 1, max: 8 },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0, index: true },
    data: { type: Schema.Types.Mixed, default: null },
    draftData: { type: Schema.Types.Mixed, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    lastEditedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date, default: null },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    publishedBy: { type: String, default: "" },
  },
  { timestamps: true, collection: "skills", minimize: false },
);
SkillSchema.index({ status: 1, isVisible: 1, gridRow: 1, gridColumn: 1 });

const LearningSchema = new Schema<CollectionItemDoc>(
  {
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0, index: true },
    data: { type: Schema.Types.Mixed, default: null },
    draftData: { type: Schema.Types.Mixed, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    lastEditedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date, default: null },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    publishedBy: { type: String, default: "" },
  },
  { timestamps: true, collection: "learning", minimize: false },
);

const AchievementSchema = new Schema<CollectionItemDoc>(
  {
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0, index: true },
    data: { type: Schema.Types.Mixed, default: null },
    draftData: { type: Schema.Types.Mixed, required: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    version: { type: Number, default: 1 },
    lastEditedAt: { type: Date, default: Date.now },
    publishedAt: { type: Date, default: null },
    createdBy: { type: String, default: "system" },
    updatedBy: { type: String, default: "system" },
    publishedBy: { type: String, default: "" },
  },
  { timestamps: true, collection: "achievements", minimize: false },
);

export interface MediaDoc {
  _id: mongoose.Types.ObjectId;
  filename: string;
  originalName: string;
  mimeType: string;
  kind: "image" | "pdf" | "video";
  category: string;
  size: number;
  width?: number | null;
  height?: number | null;
  url: string;
  storageProvider: "local" | "cloudinary";
  storageKey: string;
  alt: string;
  caption: string;
  tags: string[];
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<MediaDoc>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    kind: {
      type: String,
      enum: ["image", "pdf", "video"],
      required: true,
      index: true,
    },
    category: { type: String, default: "general", index: true },
    size: { type: Number, required: true },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    url: { type: String, required: true },
    storageProvider: {
      type: String,
      enum: ["local", "cloudinary"],
      required: true,
    },
    storageKey: { type: String, required: true },
    alt: { type: String, default: "" },
    caption: { type: String, default: "" },
    tags: { type: [String], default: [] },
    uploadedBy: { type: String, default: "admin" },
  },
  { timestamps: true, collection: "media" },
);

export interface RevisionDoc {
  _id: mongoose.Types.ObjectId;
  entityType: string;
  entityId: string;
  entityLabel: string;
  action: "draft" | "publish" | "restore" | "archive" | "create" | "delete";
  snapshot: unknown;
  version: number;
  note?: string;
  createdBy: string;
  createdByEmail: string;
  createdAt: Date;
}

const RevisionSchema = new Schema<RevisionDoc>(
  {
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, required: true, index: true },
    entityLabel: { type: String, required: true },
    action: {
      type: String,
      enum: ["draft", "publish", "restore", "archive", "create", "delete"],
      required: true,
    },
    snapshot: { type: Schema.Types.Mixed, required: true },
    version: { type: Number, default: 1 },
    note: { type: String, default: "" },
    createdBy: { type: String, default: "admin" },
    createdByEmail: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { collection: "revisions", minimize: false },
);
RevisionSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

export interface ActivityLogDoc {
  _id: mongoose.Types.ObjectId;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  details?: Record<string, unknown>;
  actorId: string;
  actorEmail: string;
  ip?: string;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<ActivityLogDoc>(
  {
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, default: "" },
    summary: { type: String, required: true },
    details: { type: Schema.Types.Mixed, default: {} },
    actorId: { type: String, default: "admin" },
    actorEmail: { type: String, default: "" },
    ip: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { collection: "activityLogs" },
);

function getModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

export const AdminModel = getModel<AdminDoc>("Admin", AdminSchema);
export const RateLimitModel = getModel<RateLimitDoc>(
  "RateLimit",
  RateLimitSchema,
);
export const SiteSettingsModel = getModel<SingletonDoc>(
  "SiteSettings",
  createSingletonSchema("siteSettings"),
);
export const HeroModel = getModel<SingletonDoc>(
  "Hero",
  createSingletonSchema("hero"),
);
export const DeveloperWorkspaceModel = getModel<SingletonDoc>(
  "DeveloperWorkspace",
  createSingletonSchema("developerWorkspace"),
);
export const AboutModel = getModel<SingletonDoc>(
  "About",
  createSingletonSchema("about"),
);
export const ContactSettingsModel = getModel<SingletonDoc>(
  "ContactSettings",
  createSingletonSchema("contactSettings"),
);
export const SeoSettingsModel = getModel<SingletonDoc>(
  "SeoSettings",
  createSingletonSchema("seoSettings"),
);
export const ProjectModel = getModel<CollectionItemDoc>(
  "Project",
  ProjectSchema,
);
export const ExperienceModel = getModel<CollectionItemDoc>(
  "Experience",
  ExperienceSchema,
);
export const EducationModel = getModel<CollectionItemDoc>(
  "Education",
  EducationSchema,
);
export const SkillCategoryModel = getModel<CollectionItemDoc>(
  "SkillCategory",
  SkillCategorySchema,
);
export const SkillModel = getModel<CollectionItemDoc>("Skill", SkillSchema);
export const LearningModel = getModel<CollectionItemDoc>(
  "Learning",
  LearningSchema,
);
export const AchievementModel = getModel<CollectionItemDoc>(
  "Achievement",
  AchievementSchema,
);
export const MediaModel = getModel<MediaDoc>("Media", MediaSchema);
export const RevisionModel = getModel<RevisionDoc>("Revision", RevisionSchema);
export const ActivityLogModel = getModel<ActivityLogDoc>(
  "ActivityLog",
  ActivityLogSchema,
);
