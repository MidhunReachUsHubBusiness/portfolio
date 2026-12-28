import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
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
  RevisionModel,
  SeoSettingsModel,
  SiteSettingsModel,
  SkillCategoryModel,
  SkillModel,
} from "../packages/cms/src/models";
import {
  DEFAULT_ABOUT_DATA,
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_CONTACT_SETTINGS_DATA,
  DEFAULT_DEVELOPER_WORKSPACE_DATA,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCES,
  DEFAULT_HERO_DATA,
  DEFAULT_LEARNING,
  DEFAULT_PROJECTS,
  DEFAULT_SEO_SETTINGS_DATA,
  DEFAULT_SITE_SETTINGS_DATA,
  DEFAULT_SKILLS,
  DEFAULT_SKILL_CATEGORIES,
} from "../packages/cms/src/seed-data";
import { deepClone, slugify } from "../packages/cms/src/sanitize";

function loadEnvFiles() {
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "admin/.env.local"),
  ];
  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    const raw = fs.readFileSync(file, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

export async function seedPortfolioDatabase(uriOverride?: string) {
  loadEnvFiles();
  const uri = uriOverride || process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is required. Set it in .env.local or pass it in the environment.",
    );
  }

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  }

  const report: Record<string, "seeded" | "skipped"> = {};
  const now = new Date();

  const singletons = [
    ["siteSettings", SiteSettingsModel, DEFAULT_SITE_SETTINGS_DATA],
    ["seoSettings", SeoSettingsModel, DEFAULT_SEO_SETTINGS_DATA],
    ["hero", HeroModel, DEFAULT_HERO_DATA],
    [
      "developerWorkspace",
      DeveloperWorkspaceModel,
      DEFAULT_DEVELOPER_WORKSPACE_DATA,
    ],
    ["about", AboutModel, DEFAULT_ABOUT_DATA],
    ["contactSettings", ContactSettingsModel, DEFAULT_CONTACT_SETTINGS_DATA],
  ] as const;

  for (const [name, Model, data] of singletons) {
    const existing = await Model.findOne({ key: "main" }).select("_id").lean();
    if (existing) {
      report[name] = "skipped";
      continue;
    }
    await Model.create({
      key: "main",
      status: "published",
      isVisible: true,
      displayOrder: 0,
      draft: deepClone(data),
      published: deepClone(data),
      hasUnpublishedChanges: false,
      version: 1,
      publishNonce: 1,
      lastEditedAt: now,
      publishedAt: now,
      createdBy: "seed",
      updatedBy: "seed",
      publishedBy: "seed",
    });
    await RevisionModel.create({
      entityType: name,
      entityId: "main",
      entityLabel: name,
      action: "publish",
      snapshot: deepClone(data),
      version: 1,
      note: "Initial portfolio seed",
      createdBy: "seed",
      createdByEmail: "seed@system",
      createdAt: now,
    });
    report[name] = "seeded";
  }

  // Skill Categories
  if ((await SkillCategoryModel.countDocuments()) === 0) {
    for (const cat of DEFAULT_SKILL_CATEGORIES) {
      await SkillCategoryModel.create({
        slug: cat.slug,
        status: "published",
        isVisible: cat.isVisible,
        displayOrder: cat.displayOrder,
        data: deepClone(cat),
        draftData: deepClone(cat),
        hasUnpublishedChanges: false,
        version: 1,
        lastEditedAt: now,
        publishedAt: now,
        createdBy: "seed",
        updatedBy: "seed",
        publishedBy: "seed",
      });
    }
    report.skillCategories = "seeded";
  } else {
    report.skillCategories = "skipped";
  }

  // Skills
  if ((await SkillModel.countDocuments()) === 0) {
    for (const skill of DEFAULT_SKILLS) {
      await SkillModel.create({
        slug: slugify(skill.name),
        categorySlug: skill.categorySlug,
        gridRow: skill.gridRow,
        gridColumn: skill.gridColumn,
        status: "published",
        isVisible: skill.isVisible,
        displayOrder: skill.displayOrder,
        data: deepClone(skill),
        draftData: deepClone(skill),
        hasUnpublishedChanges: false,
        version: 1,
        lastEditedAt: now,
        publishedAt: now,
        createdBy: "seed",
        updatedBy: "seed",
        publishedBy: "seed",
      });
    }
    report.skills = "seeded";
  } else {
    report.skills = "skipped";
  }

  // Projects
  if ((await ProjectModel.countDocuments()) === 0) {
    for (const proj of DEFAULT_PROJECTS) {
      await ProjectModel.create({
        slug: proj.slug,
        status: "published",
        isVisible: proj.isVisible,
        isFeatured: proj.isFeatured,
        isSample: proj.isSample,
        displayOrder: proj.displayOrder,
        data: deepClone(proj),
        draftData: deepClone(proj),
        hasUnpublishedChanges: false,
        version: 1,
        lastEditedAt: now,
        publishedAt: now,
        createdBy: "seed",
        updatedBy: "seed",
        publishedBy: "seed",
      });
    }
    report.projects = "seeded";
  } else {
    report.projects = "skipped";
  }

  // Experiences
  if ((await ExperienceModel.countDocuments()) === 0) {
    for (const exp of DEFAULT_EXPERIENCES) {
      await ExperienceModel.create({
        status: "published",
        isVisible: exp.isVisible,
        displayOrder: exp.displayOrder,
        data: deepClone(exp),
        draftData: deepClone(exp),
        hasUnpublishedChanges: false,
        version: 1,
        lastEditedAt: now,
        publishedAt: now,
        createdBy: "seed",
        updatedBy: "seed",
        publishedBy: "seed",
      });
    }
    report.experiences = "seeded";
  } else {
    report.experiences = "skipped";
  }

  // Education
  if ((await EducationModel.countDocuments()) === 0) {
    for (const edu of DEFAULT_EDUCATION) {
      await EducationModel.create({
        status: "published",
        isVisible: edu.isVisible,
        displayOrder: edu.displayOrder,
        data: deepClone(edu),
        draftData: deepClone(edu),
        hasUnpublishedChanges: false,
        version: 1,
        lastEditedAt: now,
        publishedAt: now,
        createdBy: "seed",
        updatedBy: "seed",
        publishedBy: "seed",
      });
    }
    report.education = "seeded";
  } else {
    report.education = "skipped";
  }

  // Learning
  if ((await LearningModel.countDocuments()) === 0) {
    for (const topic of DEFAULT_LEARNING) {
      await LearningModel.create({
        status: "published",
        isVisible: topic.isVisible,
        displayOrder: topic.displayOrder,
        data: deepClone(topic),
        draftData: deepClone(topic),
        hasUnpublishedChanges: false,
        version: 1,
        lastEditedAt: now,
        publishedAt: now,
        createdBy: "seed",
        updatedBy: "seed",
        publishedBy: "seed",
      });
    }
    report.learning = "seeded";
  } else {
    report.learning = "skipped";
  }

  // Achievements
  if ((await AchievementModel.countDocuments()) === 0) {
    for (const ach of DEFAULT_ACHIEVEMENTS) {
      await AchievementModel.create({
        status: "published",
        isVisible: ach.isVisible,
        isFeatured: ach.isFeatured,
        isSample: ach.isSample,
        displayOrder: ach.displayOrder,
        data: deepClone(ach),
        draftData: deepClone(ach),
        hasUnpublishedChanges: false,
        version: 1,
        lastEditedAt: now,
        publishedAt: now,
        createdBy: "seed",
        updatedBy: "seed",
        publishedBy: "seed",
      });
    }
    report.achievements = "seeded";
  } else {
    report.achievements = "skipped";
  }

  return report;
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith("seed.ts");

if (isDirectRun) {
  seedPortfolioDatabase()
    .then(async (report) => {
      console.log("Portfolio database seed complete:");
      console.table(report);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error("Seed error:", err);
      await mongoose.disconnect().catch(() => { });
      process.exit(1);
    });
}
