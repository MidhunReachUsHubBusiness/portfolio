import { z } from "zod";
import { isSafeUrl, sanitizeCodeText, sanitizePlainText } from "./sanitize";

const safeString = (max = 500) =>
  z
    .string()
    .max(max)
    .transform((v) => sanitizePlainText(v, max));

const requiredSafeString = (min = 1, max = 500, label = "Field") =>
  z
    .string()
    .trim()
    .min(min, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`)
    .transform((v) => sanitizePlainText(v, max));

const safeUrlField = (max = 1000) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => isSafeUrl(v), {
      message: "URL must be a valid relative path or http(s)/mailto/tel URL",
    });

const hexColorField = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, {
    message: "Must be a valid hex color",
  });

export const sectionKeyEnum = z.enum([
  "about",
  "skills",
  "projects",
  "learning",
  "journey",
  "achievements",
  "contact",
]);

export const routeKeyEnum = z.enum([
  "",
  "about",
  "skills",
  "projects",
  "learning",
  "journey",
  "achievements",
  "contact",
]);

export const heroCtaButtonSchema = z.object({
  id: safeString(80),
  label: requiredSafeString(1, 60, "Button label"),
  url: safeUrlField(500).refine((v) => v.length > 0, "Button URL is required"),
  isInternal: z.boolean(),
  variant: z.enum(["primary", "secondary"]),
  isVisible: z.boolean(),
  openInNewTab: z.boolean(),
  displayOrder: z.number().int().min(0).max(100),
});

export const heroSchema = z.object({
  displayName: requiredSafeString(1, 80, "Display name"),
  designation: requiredSafeString(1, 100, "Designation"),
  introLabel: safeString(120),
  availabilityStatus: safeString(80),
  showStatusIndicator: z.boolean(),
  headingLine1: safeString(60),
  headingLine2: safeString(60),
  highlightedLine3: safeString(60),
  extraHeadingLines: z
    .array(
      z.object({
        id: safeString(80),
        text: requiredSafeString(1, 60, "Heading line"),
        isHighlighted: z.boolean(),
      }),
    )
    .max(5),
  highlightedPhrase: safeString(60),
  emphasisStyle: z.enum([
    "italic-serif-red",
    "serif-red",
    "bold-accent",
    "underline-accent",
  ]),
  descriptionPrimary: safeString(240),
  descriptionSecondary: safeString(200),
  descriptionSecondaryBold: z.boolean(),
  supportingCaption: safeString(200),
  ctaButtons: z.array(heroCtaButtonSchema).max(6),
  footerLabel: safeString(80),
  footerHint: safeString(120),
});

export const developerWorkspaceSchema = z.object({
  sectionNumber: safeString(20),
  sectionLabel: safeString(60),
  deskTitle: safeString(80),
  showSectionLabel: z.boolean(),
  showBasePlate: z.boolean(),
  showCodeCard: z.boolean(),
  codeFilename: safeString(80),
  codeComment: safeString(120),
  codeContent: z
    .string()
    .max(3000)
    .transform((v) => sanitizeCodeText(v, 3000)),
  codeLanguage: safeString(40),
  showDashboardCard: z.boolean(),
  dashboardFilename: safeString(80),
  dashboardTitle: safeString(80),
  dashboardLabel: safeString(80),
  chartBars: z.array(z.number().min(5).max(100)).min(1).max(12),
  progressValue: z.number().min(0).max(100),
  progressSegments: z.tuple([
    z.number().min(0).max(100),
    z.number().min(0).max(100),
    z.number().min(0).max(100),
  ]),
  showChart: z.boolean(),
  showProgressRing: z.boolean(),
  showFloatingBadge: z.boolean(),
  floatingBadgeText: safeString(40),
  showInstructionText: z.boolean(),
  instructionLine1: safeString(120),
  instructionLine2: safeString(120),
  supportingCaption: safeString(160),
});

export const aboutSchema = z.object({
  personal: z.object({
    fullName: requiredSafeString(1, 80, "Full name"),
    shortName: safeString(50),
    professionalTitle: safeString(100),
    designation: safeString(100),
    location: safeString(100),
    profileImageUrl: safeUrlField(1000),
    avatarUrl: safeUrlField(1000),
    initials: safeString(6),
    availabilityStatus: safeString(80),
    shortIntroduction: safeString(400),
  }),
  content: z.object({
    sectionNumber: safeString(20),
    sectionLabel: safeString(60),
    mainHeading: safeString(120),
    greetingText: safeString(80),
    highlightedName: safeString(80),
    paragraphs: z
      .array(
        z.object({
          id: safeString(80),
          text: requiredSafeString(1, 1500, "Paragraph"),
          isHighlighted: z.boolean(),
          isVisible: z.boolean(),
        }),
      )
      .max(12),
    personalQuote: safeString(260),
    highlightedText: safeString(200),
    closingStatement: safeString(400),
  }),
  idCard: z.object({
    cardTitle: safeString(60),
    developerIdLabel: safeString(60),
    cardSubtitle: safeString(60),
    portfolioEdition: safeString(40),
    headerLogoUrl: safeUrlField(1000),
    headerInitials: safeString(6),
    profilePhotoUrl: safeUrlField(1000),
    avatarImageUrl: safeUrlField(1000),
    initialsFallback: safeString(6),
    useProfilePhoto: z.boolean(),
    fullName: safeString(80),
    professionalDesignation: safeString(80),
    developerIdNumber: safeString(40),
    areaOfExpertise: safeString(60),
    editionNumber: safeString(20),
    barcodeValue: safeString(60),
    showBarcode: z.boolean(),
    lanyardText: safeString(40),
    frontExtraMeta: z
      .array(
        z.object({
          id: safeString(80),
          label: requiredSafeString(1, 40, "Meta label"),
          value: requiredSafeString(1, 60, "Meta value"),
        }),
      )
      .max(4),
    backTitle: safeString(60),
    backUseQuickFacts: z.boolean(),
    backItems: z
      .array(
        z.object({
          id: safeString(80),
          label: requiredSafeString(1, 50, "Label"),
          value: requiredSafeString(1, 80, "Value"),
        }),
      )
      .max(8),
    backSignature: safeString(50),
    backExtraText: safeString(200),
  }),
  quickFactsHeading: safeString(60),
  quickFacts: z
    .array(
      z.object({
        id: safeString(80),
        label: requiredSafeString(1, 50, "Fact label"),
        value: requiredSafeString(1, 100, "Fact value"),
        isVisible: z.boolean(),
        displayOrder: z.number().int().min(0).max(100),
      }),
    )
    .max(12),
});

export const socialLinkSchema = z.object({
  id: safeString(80),
  label: requiredSafeString(1, 50, "Link label"),
  url: safeUrlField(1000),
  icon: safeString(40),
  kind: z.enum(["resume", "github", "linkedin", "website", "email", "custom"]),
  comingSoon: z.boolean(),
  isVisible: z.boolean(),
  showInAbout: z.boolean(),
  showInContact: z.boolean(),
  openInNewTab: z.boolean(),
  displayOrder: z.number().int().min(0).max(100),
});

export const siteSettingsSchema = z.object({
  ownerName: requiredSafeString(1, 80, "Owner name"),
  defaultTitle: requiredSafeString(1, 100, "Default title"),
  websiteName: requiredSafeString(1, 100, "Website name"),
  websiteDescription: safeString(350),
  navbarLogoType: z.enum(["svg", "text", "image"]),
  navbarMonogramText: safeString(10),
  navbarLogoUrl: safeUrlField(1000),
  faviconUrl: safeUrlField(1000),
  defaultProfileImageUrl: safeUrlField(1000),
  resumeUrl: safeUrlField(1000),
  resumeFileName: safeString(180),
  resumeMediaId: safeString(80),
  resumeComingSoon: z.boolean(),
  footerText: safeString(120),
  copyrightText: safeString(180),
  backToTopLabel: safeString(50),
  defaultTheme: z.enum(["system", "light", "dark"]),
  motionDefault: z.enum(["auto", "on", "off"]),
  socialLinks: z.array(socialLinkSchema).max(20),
  sections: z
    .array(
      z.object({
        key: sectionKeyEnum,
        topNavLabel: requiredSafeString(1, 40, "Top nav label"),
        dockLabel: requiredSafeString(1, 40, "Dock label"),
        showInTopNav: z.boolean(),
        showInDock: z.boolean(),
        isVisible: z.boolean(),
        order: z.number().int().min(0).max(50),
      }),
    )
    .min(1)
    .max(12),
  customNavLinks: z
    .array(
      z.object({
        id: safeString(80),
        label: requiredSafeString(1, 40, "Link label"),
        url: safeUrlField(500).refine((v) => v.length > 0, "URL is required"),
        openInNewTab: z.boolean(),
        placement: z.enum(["top", "dock", "both"]),
        isVisible: z.boolean(),
        order: z.number().int().min(0).max(50),
      }),
    )
    .max(10),
  sectionHeaders: z.object({
    projectsEyebrow: safeString(120),
    projectsEmptyTitle: safeString(80),
    projectsEmptyBody: safeString(240),
    skillsEyebrow: safeString(80),
    skillsHeadingPrefix: safeString(80),
    skillsHeadingHighlight: safeString(80),
    skillsSubtitleLine1: safeString(180),
    skillsSubtitleLine2: safeString(180),
    skillsAllFilterLabel: safeString(40),
    skillsEmptyInspectorText: safeString(140),
    learningEyebrow: safeString(80),
    learningHeadingLine1: safeString(60),
    learningHeadingHighlight: safeString(60),
    learningSubtitleLine1: safeString(180),
    learningSubtitleLine2: safeString(180),
    journeyEyebrow: safeString(80),
    journeyHeadingPrefix: safeString(80),
    journeyHeadingHighlight: safeString(80),
    journeyCtaYear: safeString(30),
    journeyCtaKind: safeString(40),
    journeyCtaTitle: safeString(80),
    journeyCtaBody: safeString(200),
    journeyCtaButtonLabel: safeString(60),
    journeyCtaButtonUrl: safeUrlField(500),
    journeyCtaVisible: z.boolean(),
    achievementsEyebrow: safeString(80),
    achievementsHeadingPrefix: safeString(80),
    achievementsHeadingHighlight: safeString(80),
  }),
});

export const routeSeoEntrySchema = z.object({
  routeKey: routeKeyEnum,
  title: safeString(120),
  description: safeString(320),
  ogTitle: safeString(120),
  ogDescription: safeString(320),
  ogImageUrl: safeUrlField(1000),
  canonicalUrl: safeUrlField(1000),
  noIndex: z.boolean(),
});

export const seoSettingsSchema = z.object({
  websiteTitle: requiredSafeString(1, 100, "Website title"),
  titleTemplate: safeString(80),
  defaultDescription: safeString(320),
  defaultOgImageUrl: safeUrlField(1000),
  canonicalBaseUrl: safeUrlField(500),
  allowIndexing: z.boolean(),
  routes: z.record(routeKeyEnum, routeSeoEntrySchema),
});

export const contactSettingsSchema = z.object({
  sectionNumber: safeString(20),
  sectionLabel: safeString(60),
  sectionTitle: safeString(80),
  highlightedTitle: safeString(80),
  supportingDescription: safeString(300),
  contactInstructions: safeString(300),
  formHeading: safeString(80),
  formSubheading: safeString(180),
  nameLabel: safeString(50),
  namePlaceholder: safeString(80),
  nameError: safeString(140),
  emailLabel: safeString(50),
  emailPlaceholder: safeString(80),
  emailError: safeString(140),
  subjectLabel: safeString(50),
  subjectPlaceholder: safeString(100),
  subjectError: safeString(140),
  messageLabel: safeString(50),
  messagePlaceholder: safeString(120),
  messageError: safeString(140),
  submitButtonText: safeString(60),
  completionMessage: safeString(220),
  showSocialLinks: z.boolean(),
  isVisible: z.boolean(),
});

const galleryImageSchema = z.object({
  id: safeString(80),
  url: safeUrlField(1000).refine((v) => v.length > 0, "Image URL is required"),
  alt: safeString(200),
  caption: safeString(240),
  device: z.enum(["desktop", "mobile", "general"]),
  order: z.number().int().min(0).max(200),
});

export const projectSchema = z.object({
  title: requiredSafeString(1, 100, "Project title"),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
  category: requiredSafeString(1, 80, "Category"),
  projectType: safeString(80),
  shortDescription: requiredSafeString(1, 500, "Short description"),
  fullDescription: safeString(4000),
  problemStatement: safeString(2000),
  solution: safeString(2000),
  developmentProcess: safeString(3000),
  keyFeatures: z.array(safeString(240)).max(30),
  responsibilities: z.array(safeString(240)).max(30),
  techStack: z.array(safeString(60)).max(30),
  startDate: safeString(40),
  completionDate: safeString(40),
  projectStatus: z.enum(["Completed", "In Progress", "Archived", "Concept"]),
  clientName: safeString(100),
  role: safeString(100),
  isFeatured: z.boolean(),
  isSample: z.boolean(),
  artKey: safeString(60),
  coverImageUrl: safeUrlField(1000),
  thumbnailImageUrl: safeUrlField(1000),
  coverAlt: safeString(200),
  galleryImages: z.array(galleryImageSchema).max(30),
  desktopScreenshots: z.array(galleryImageSchema).max(20),
  mobileScreenshots: z.array(galleryImageSchema).max(20),
  logoUrl: safeUrlField(1000),
  videoUrl: safeUrlField(1000),
  liveUrl: safeUrlField(1000),
  githubUrl: safeUrlField(1000),
  frontendRepoUrl: safeUrlField(1000),
  backendRepoUrl: safeUrlField(1000),
  demoUrl: safeUrlField(1000),
  customLinks: z
    .array(
      z.object({
        id: safeString(80),
        label: requiredSafeString(1, 60, "Link label"),
        url: safeUrlField(1000).refine((v) => v.length > 0, "URL is required"),
      }),
    )
    .max(10),
  previewUrl: safeUrlField(1000),
  embedEnabled: z.boolean(),
  screenshotFallbackUrl: safeUrlField(1000),
  previewMode: z.enum(["iframe", "screenshot", "local-demo", "external-only"]),
  previewAvailable: z.boolean(),
  seoTitle: safeString(120),
  seoDescription: safeString(320),
  ogImageUrl: safeUrlField(1000),
  noIndex: z.boolean(),
  canonicalUrl: safeUrlField(1000),
  displayOrder: z.number().int().min(0).max(10000),
  isVisible: z.boolean(),
});

export const experienceSchema = z.object({
  companyName: requiredSafeString(1, 120, "Company name"),
  companyLogoUrl: safeUrlField(1000),
  position: requiredSafeString(1, 120, "Position"),
  employmentType: safeString(60),
  location: safeString(120),
  workMode: z.enum(["remote", "hybrid", "onsite"]),
  startDate: safeString(40),
  endDate: safeString(40),
  yearLabel: safeString(40),
  isCurrent: z.boolean(),
  shortDescription: safeString(500),
  detailedDescription: safeString(3000),
  responsibilities: z.array(safeString(280)).max(30),
  contributions: z.array(safeString(280)).max(30),
  technologies: z.array(safeString(60)).max(30),
  companyWebsite: safeUrlField(1000),
  displayOrder: z.number().int().min(0).max(10000),
  isVisible: z.boolean(),
});

export const educationSchema = z.object({
  institutionName: requiredSafeString(1, 140, "Institution name"),
  institutionLogoUrl: safeUrlField(1000),
  degree: requiredSafeString(1, 120, "Degree"),
  qualification: safeString(120),
  fieldOfStudy: safeString(120),
  location: safeString(120),
  startDate: safeString(40),
  endDate: safeString(40),
  yearLabel: safeString(40),
  isCurrent: z.boolean(),
  grade: safeString(50),
  description: safeString(2000),
  activities: z.array(safeString(200)).max(20),
  certificates: z
    .array(
      z.object({
        id: safeString(80),
        title: requiredSafeString(1, 120, "Certificate title"),
        url: safeUrlField(1000),
      }),
    )
    .max(20),
  displayOrder: z.number().int().min(0).max(10000),
  isVisible: z.boolean(),
});

export const skillCategorySchema = z.object({
  name: requiredSafeString(1, 60, "Category name"),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  colorHex: hexColorField,
  textColorHex: hexColorField,
  badgeShapeIndex: z.number().int().min(0).max(5),
  description: safeString(240),
  displayOrder: z.number().int().min(0).max(100),
  isVisible: z.boolean(),
});

export const skillSchema = z.object({
  name: requiredSafeString(1, 60, "Skill name"),
  symbol: requiredSafeString(1, 6, "Skill symbol"),
  skillNumber: z.number().int().min(1).max(999),
  icon: safeString(40),
  categorySlug: requiredSafeString(1, 60, "Category"),
  description: requiredSafeString(1, 400, "Description"),
  technologyDetails: safeString(1000),
  experienceLevel: safeString(60),
  yearsOfExperience: safeString(40),
  docsUrl: safeUrlField(1000),
  gridRow: z.number().int().min(1).max(12),
  gridColumn: z.number().int().min(1).max(8),
  displayOrder: z.number().int().min(0).max(1000),
  isVisible: z.boolean(),
});

export const learningSchema = z.object({
  title: requiredSafeString(1, 120, "Topic title"),
  description: safeString(1000),
  technology: requiredSafeString(1, 80, "Technology"),
  category: safeString(80),
  learningStatus: z.enum([
    "Planning",
    "Currently learning",
    "In progress",
    "Completed",
    "Paused",
  ]),
  progressPercentage: z.number().min(0).max(100),
  startDate: safeString(40),
  completionDate: safeString(40),
  resourceLinks: z
    .array(
      z.object({
        id: safeString(80),
        label: requiredSafeString(1, 80, "Resource label"),
        url: safeUrlField(1000).refine((v) => v.length > 0, "URL is required"),
      }),
    )
    .max(15),
  courseName: safeString(140),
  platform: safeString(100),
  instructor: safeString(100),
  certificates: z
    .array(
      z.object({
        id: safeString(80),
        title: requiredSafeString(1, 120, "Certificate title"),
        url: safeUrlField(1000),
      }),
    )
    .max(10),
  notes: safeString(2000),
  icon: safeString(40),
  displayOrder: z.number().int().min(0).max(1000),
  isVisible: z.boolean(),
});

export const achievementSchema = z.object({
  title: requiredSafeString(1, 120, "Achievement title"),
  shortTitle: safeString(60),
  description: requiredSafeString(1, 600, "Description"),
  category: z.enum([
    "Certification",
    "Award",
    "Hackathon",
    "Competition",
    "Professional milestone",
    "Personal milestone",
    "Project statistic",
  ]),
  achievementDate: safeString(40),
  issuingOrganization: safeString(120),
  imageUrl: safeUrlField(1000),
  certificateUrl: safeUrlField(1000),
  credentialId: safeString(100),
  verificationUrl: safeUrlField(1000),
  numericalValue: safeString(24),
  numericalSuffix: safeString(16),
  supportingCaption: safeString(180),
  icon: safeString(24),
  isFeatured: z.boolean(),
  isSample: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
  isVisible: z.boolean(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(10, "New password must be at least 10 characters")
      .max(128),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
