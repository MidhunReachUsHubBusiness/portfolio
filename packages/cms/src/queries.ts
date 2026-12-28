import { connectDB, isDbConfigured } from "./db";
import {
  AboutModel,
  AchievementModel,
  ContactSettingsModel,
  DeveloperWorkspaceModel,
  EducationModel,
  ExperienceModel,
  HeroModel,
  LearningModel,
  ProjectModel,
  SeoSettingsModel,
  SiteSettingsModel,
  SkillCategoryModel,
  SkillModel,
  type CollectionItemDoc,
  type SingletonDoc,
} from "./models";
import {
  DEFAULT_ABOUT_DATA,
  DEFAULT_CONTACT_SETTINGS_DATA,
  DEFAULT_DEVELOPER_WORKSPACE_DATA,
  DEFAULT_HERO_DATA,
  DEFAULT_PORTFOLIO_PAYLOAD,
  DEFAULT_SEO_SETTINGS_DATA,
  DEFAULT_SITE_SETTINGS_DATA,
} from "./seed-data";
import type {
  AboutData,
  AchievementData,
  ContactSettingsData,
  DeveloperWorkspaceData,
  EducationData,
  ExperienceData,
  HeroData,
  LearningData,
  PortfolioPayload,
  ProjectData,
  PublicAchievementItem,
  PublicEducationItem,
  PublicExperienceItem,
  PublicLearningItem,
  PublicProjectItem,
  PublicSkillCategoryItem,
  PublicSkillItem,
  SeoSettingsData,
  SiteSettingsData,
  SkillCategoryData,
  SkillData,
} from "./types";

function pickSingleton<T>(
  doc: SingletonDoc<T> | null,
  fallback: T,
  mode: "published" | "preview",
): T {
  if (!doc) return fallback;
  return (mode === "preview" ? doc.draft : doc.published) ?? fallback;
}

function mapCollection<T extends { isVisible?: boolean; displayOrder?: number }>(
  docs: CollectionItemDoc<T>[],
  mode: "published" | "preview",
): Array<T & { id: string }> {
  const mapped: Array<T & { id: string }> = [];
  for (const doc of docs) {
    if (mode === "published") {
      if (doc.status !== "published" || !doc.data) continue;
      if (doc.data.isVisible === false) continue;
      mapped.push({
        ...(doc.data as T),
        id: String(doc._id),
      });
    } else {
      if (doc.status === "archived") continue;
      const source = (doc.draftData ?? doc.data) as T | null;
      if (!source || source.isVisible === false) continue;
      mapped.push({
        ...source,
        id: String(doc._id),
      });
    }
  }
  return mapped.sort(
    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
  );
}

export async function getPublishedVersionToken(): Promise<string> {
  if (!isDbConfigured()) return "unconfigured";
  try {
    await connectDB({ readonly: true });
    const site = await SiteSettingsModel.findOne({ key: "main" })
      .select("publishNonce version publishedAt")
      .lean();
    if (!site) return "unseeded";
    const pubTime = site.publishedAt
      ? new Date(site.publishedAt).getTime()
      : 0;
    return `${site.publishNonce ?? 1}-${site.version ?? 1}-${pubTime}`;
  } catch {
    return "fallback";
  }
}

export async function assemblePortfolioPayload(
  mode: "published" | "preview" = "published",
): Promise<PortfolioPayload> {
  if (!isDbConfigured()) {
    return { ...DEFAULT_PORTFOLIO_PAYLOAD, mode };
  }

  try {
    await connectDB({ readonly: mode === "published" });

    const [
      siteDoc,
      seoDoc,
      heroDoc,
      workspaceDoc,
      aboutDoc,
      contactDoc,
      projectDocs,
      expDocs,
      eduDocs,
      catDocs,
      skillDocs,
      learnDocs,
      achDocs,
    ] = await Promise.all([
      SiteSettingsModel.findOne({ key: "main" }).lean<
        SingletonDoc<SiteSettingsData>
      >(),
      SeoSettingsModel.findOne({ key: "main" }).lean<
        SingletonDoc<SeoSettingsData>
      >(),
      HeroModel.findOne({ key: "main" }).lean<SingletonDoc<HeroData>>(),
      DeveloperWorkspaceModel.findOne({ key: "main" }).lean<
        SingletonDoc<DeveloperWorkspaceData>
      >(),
      AboutModel.findOne({ key: "main" }).lean<SingletonDoc<AboutData>>(),
      ContactSettingsModel.findOne({ key: "main" }).lean<
        SingletonDoc<ContactSettingsData>
      >(),
      ProjectModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<CollectionItemDoc<ProjectData>[]>(),
      ExperienceModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<CollectionItemDoc<ExperienceData>[]>(),
      EducationModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<CollectionItemDoc<EducationData>[]>(),
      SkillCategoryModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<CollectionItemDoc<SkillCategoryData>[]>(),
      SkillModel.find()
        .sort({ gridRow: 1, gridColumn: 1, displayOrder: 1 })
        .lean<CollectionItemDoc<SkillData>[]>(),
      LearningModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<CollectionItemDoc<LearningData>[]>(),
      AchievementModel.find()
        .sort({ displayOrder: 1, createdAt: 1 })
        .lean<CollectionItemDoc<AchievementData>[]>(),
    ]);

    // If database has not been seeded at all yet, safely fall back to defaults
    const isEmptyDb =
      !siteDoc &&
      !heroDoc &&
      !aboutDoc &&
      projectDocs.length === 0 &&
      skillDocs.length === 0;
    if (isEmptyDb) {
      return { ...DEFAULT_PORTFOLIO_PAYLOAD, mode };
    }

    const versionParts = [
      siteDoc?.publishNonce ?? 1,
      siteDoc?.version ?? 0,
      heroDoc?.version ?? 0,
      workspaceDoc?.version ?? 0,
      aboutDoc?.version ?? 0,
      contactDoc?.version ?? 0,
      seoDoc?.version ?? 0,
      projectDocs.length,
      skillDocs.length,
    ];

    const siteSettings = pickSingleton(
      siteDoc,
      DEFAULT_SITE_SETTINGS_DATA,
      mode,
    );
    const seoSettings = pickSingleton(seoDoc, DEFAULT_SEO_SETTINGS_DATA, mode);
    const hero = pickSingleton(heroDoc, DEFAULT_HERO_DATA, mode);
    const developerWorkspace = pickSingleton(
      workspaceDoc,
      DEFAULT_DEVELOPER_WORKSPACE_DATA,
      mode,
    );
    const about = pickSingleton(aboutDoc, DEFAULT_ABOUT_DATA, mode);
    const contactSettings = pickSingleton(
      contactDoc,
      DEFAULT_CONTACT_SETTINGS_DATA,
      mode,
    );

    const projects = mapCollection(projectDocs, mode) as PublicProjectItem[];
    const experiences = mapCollection(
      expDocs,
      mode,
    ) as PublicExperienceItem[];
    const education = mapCollection(eduDocs, mode) as PublicEducationItem[];
    const skillCategories = mapCollection(
      catDocs,
      mode,
    ) as PublicSkillCategoryItem[];
    const skills = mapCollection(skillDocs, mode) as PublicSkillItem[];
    const learning = mapCollection(learnDocs, mode) as PublicLearningItem[];
    const achievements = mapCollection(
      achDocs,
      mode,
    ) as PublicAchievementItem[];

    return {
      mode,
      contentVersion: versionParts.join("-"),
      siteSettings,
      seoSettings,
      hero,
      developerWorkspace,
      about,
      contactSettings,
      projects,
      experiences,
      education,
      skillCategories,
      skills,
      learning,
      achievements,
    };
  } catch (err) {
    console.error("[CMS] Failed to load portfolio data from MongoDB:", err);
    return {
      ...DEFAULT_PORTFOLIO_PAYLOAD,
      mode,
      contentVersion: "fallback-error",
    };
  }
}

export async function getPublishedProjectBySlug(
  slug: string,
  mode: "published" | "preview" = "published",
): Promise<PublicProjectItem | null> {
  const payload = await assemblePortfolioPayload(mode);
  return (
    payload.projects.find(
      (p) => p.slug.toLowerCase() === slug.toLowerCase(),
    ) ?? null
  );
}
