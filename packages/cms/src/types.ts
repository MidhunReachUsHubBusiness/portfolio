export type PublishStatus = "draft" | "published" | "archived";

export type SectionKey =
  | "about"
  | "skills"
  | "projects"
  | "learning"
  | "journey"
  | "achievements"
  | "contact";

export type RouteKey = "" | SectionKey;

export type HeroEmphasisStyle =
  | "italic-serif-red"
  | "serif-red"
  | "bold-accent"
  | "underline-accent";

export type ThemePreference = "system" | "light" | "dark";
export type MotionPreference = "auto" | "on" | "off";

export interface HeroCtaButton {
  id: string;
  label: string;
  url: string;
  isInternal: boolean;
  variant: "primary" | "secondary";
  isVisible: boolean;
  openInNewTab: boolean;
  displayOrder: number;
}

export interface HeroExtraLine {
  id: string;
  text: string;
  isHighlighted: boolean;
}

export interface HeroData {
  displayName: string;
  designation: string;
  introLabel: string;
  availabilityStatus: string;
  showStatusIndicator: boolean;
  headingLine1: string;
  headingLine2: string;
  highlightedLine3: string;
  extraHeadingLines: HeroExtraLine[];
  highlightedPhrase: string;
  emphasisStyle: HeroEmphasisStyle;
  descriptionPrimary: string;
  descriptionSecondary: string;
  descriptionSecondaryBold: boolean;
  supportingCaption: string;
  ctaButtons: HeroCtaButton[];
  footerLabel: string;
  footerHint: string;
}

export interface DeveloperWorkspaceData {
  sectionNumber: string;
  sectionLabel: string;
  deskTitle: string;
  showSectionLabel: boolean;
  showBasePlate: boolean;
  showCodeCard: boolean;
  codeFilename: string;
  codeComment: string;
  codeContent: string;
  codeLanguage: string;
  showDashboardCard: boolean;
  dashboardFilename: string;
  dashboardTitle: string;
  dashboardLabel: string;
  chartBars: number[];
  progressValue: number;
  progressSegments: [number, number, number];
  showChart: boolean;
  showProgressRing: boolean;
  showFloatingBadge: boolean;
  floatingBadgeText: string;
  showInstructionText: boolean;
  instructionLine1: string;
  instructionLine2: string;
  supportingCaption: string;
}

export interface AboutParagraph {
  id: string;
  text: string;
  isHighlighted: boolean;
  isVisible: boolean;
}

export interface IdCardMetaItem {
  id: string;
  label: string;
  value: string;
}

export interface AboutPersonalData {
  fullName: string;
  shortName: string;
  professionalTitle: string;
  designation: string;
  location: string;
  profileImageUrl: string;
  avatarUrl: string;
  initials: string;
  availabilityStatus: string;
  shortIntroduction: string;
}

export interface AboutContentData {
  sectionNumber: string;
  sectionLabel: string;
  mainHeading: string;
  greetingText: string;
  highlightedName: string;
  paragraphs: AboutParagraph[];
  personalQuote: string;
  highlightedText: string;
  closingStatement: string;
}

export interface AboutIdCardData {
  cardTitle: string;
  developerIdLabel: string;
  cardSubtitle: string;
  portfolioEdition: string;
  headerLogoUrl: string;
  headerInitials: string;
  profilePhotoUrl: string;
  avatarImageUrl: string;
  initialsFallback: string;
  useProfilePhoto: boolean;
  fullName: string;
  professionalDesignation: string;
  developerIdNumber: string;
  areaOfExpertise: string;
  editionNumber: string;
  barcodeValue: string;
  showBarcode: boolean;
  lanyardText: string;
  frontExtraMeta: IdCardMetaItem[];
  backTitle: string;
  backUseQuickFacts: boolean;
  backItems: IdCardMetaItem[];
  backSignature: string;
  backExtraText: string;
}

export interface QuickFactItem {
  id: string;
  label: string;
  value: string;
  isVisible: boolean;
  displayOrder: number;
}

export interface AboutData {
  personal: AboutPersonalData;
  content: AboutContentData;
  idCard: AboutIdCardData;
  quickFactsHeading: string;
  quickFacts: QuickFactItem[];
}

export type SocialLinkKind =
  | "resume"
  | "github"
  | "linkedin"
  | "website"
  | "email"
  | "custom";

export interface SocialLinkItem {
  id: string;
  label: string;
  url: string;
  icon: string;
  kind: SocialLinkKind;
  comingSoon: boolean;
  isVisible: boolean;
  showInAbout: boolean;
  showInContact: boolean;
  openInNewTab: boolean;
  displayOrder: number;
}

export interface SectionNavConfig {
  key: SectionKey;
  topNavLabel: string;
  dockLabel: string;
  showInTopNav: boolean;
  showInDock: boolean;
  isVisible: boolean;
  order: number;
}

export interface CustomNavLink {
  id: string;
  label: string;
  url: string;
  openInNewTab: boolean;
  placement: "top" | "dock" | "both";
  isVisible: boolean;
  order: number;
}

export interface SectionHeadersData {
  projectsEyebrow: string;
  projectsEmptyTitle: string;
  projectsEmptyBody: string;
  skillsEyebrow: string;
  skillsHeadingPrefix: string;
  skillsHeadingHighlight: string;
  skillsSubtitleLine1: string;
  skillsSubtitleLine2: string;
  skillsAllFilterLabel: string;
  skillsEmptyInspectorText: string;
  learningEyebrow: string;
  learningHeadingLine1: string;
  learningHeadingHighlight: string;
  learningSubtitleLine1: string;
  learningSubtitleLine2: string;
  journeyEyebrow: string;
  journeyHeadingPrefix: string;
  journeyHeadingHighlight: string;
  journeyCtaYear: string;
  journeyCtaKind: string;
  journeyCtaTitle: string;
  journeyCtaBody: string;
  journeyCtaButtonLabel: string;
  journeyCtaButtonUrl: string;
  journeyCtaVisible: boolean;
  achievementsEyebrow: string;
  achievementsHeadingPrefix: string;
  achievementsHeadingHighlight: string;
}

export interface SiteSettingsData {
  ownerName: string;
  defaultTitle: string;
  websiteName: string;
  websiteDescription: string;
  navbarLogoType: "svg" | "text" | "image";
  navbarMonogramText: string;
  navbarLogoUrl: string;
  faviconUrl: string;
  defaultProfileImageUrl: string;
  resumeUrl: string;
  resumeFileName: string;
  resumeMediaId: string;
  resumeComingSoon: boolean;
  footerText: string;
  copyrightText: string;
  backToTopLabel: string;
  defaultTheme: ThemePreference;
  motionDefault: MotionPreference;
  socialLinks: SocialLinkItem[];
  sections: SectionNavConfig[];
  customNavLinks: CustomNavLink[];
  sectionHeaders: SectionHeadersData;
}

export interface RouteSeoEntry {
  routeKey: RouteKey;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  noIndex: boolean;
}

export interface SeoSettingsData {
  websiteTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  defaultOgImageUrl: string;
  canonicalBaseUrl: string;
  allowIndexing: boolean;
  routes: Record<RouteKey, RouteSeoEntry>;
}

export interface ContactSettingsData {
  sectionNumber: string;
  sectionLabel: string;
  sectionTitle: string;
  highlightedTitle: string;
  supportingDescription: string;
  contactInstructions: string;
  formHeading: string;
  formSubheading: string;
  nameLabel: string;
  namePlaceholder: string;
  nameError: string;
  emailLabel: string;
  emailPlaceholder: string;
  emailError: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  subjectError: string;
  messageLabel: string;
  messagePlaceholder: string;
  messageError: string;
  submitButtonText: string;
  completionMessage: string;
  showSocialLinks: boolean;
  isVisible: boolean;
}

export type ProjectStatus = "Completed" | "In Progress" | "Archived" | "Concept";
export type PreviewMode = "iframe" | "screenshot" | "local-demo" | "external-only";

export interface ProjectGalleryImage {
  id: string;
  url: string;
  alt: string;
  caption: string;
  device: "desktop" | "mobile" | "general";
  order: number;
}

export interface ProjectCustomLink {
  id: string;
  label: string;
  url: string;
}

export interface ProjectData {
  title: string;
  slug: string;
  category: string;
  projectType: string;
  shortDescription: string;
  fullDescription: string;
  problemStatement: string;
  solution: string;
  developmentProcess: string;
  keyFeatures: string[];
  responsibilities: string[];
  techStack: string[];
  startDate: string;
  completionDate: string;
  projectStatus: ProjectStatus;
  clientName: string;
  role: string;
  isFeatured: boolean;
  isSample: boolean;
  artKey: string;
  coverImageUrl: string;
  thumbnailImageUrl: string;
  coverAlt: string;
  galleryImages: ProjectGalleryImage[];
  desktopScreenshots: ProjectGalleryImage[];
  mobileScreenshots: ProjectGalleryImage[];
  logoUrl: string;
  videoUrl: string;
  liveUrl: string;
  githubUrl: string;
  frontendRepoUrl: string;
  backendRepoUrl: string;
  demoUrl: string;
  customLinks: ProjectCustomLink[];
  previewUrl: string;
  embedEnabled: boolean;
  screenshotFallbackUrl: string;
  previewMode: PreviewMode;
  previewAvailable: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  noIndex: boolean;
  canonicalUrl: string;
  displayOrder: number;
  isVisible: boolean;
}

export type WorkMode = "remote" | "hybrid" | "onsite";

export interface ExperienceData {
  companyName: string;
  companyLogoUrl: string;
  position: string;
  employmentType: string;
  location: string;
  workMode: WorkMode;
  startDate: string;
  endDate: string;
  yearLabel: string;
  isCurrent: boolean;
  shortDescription: string;
  detailedDescription: string;
  responsibilities: string[];
  contributions: string[];
  technologies: string[];
  companyWebsite: string;
  displayOrder: number;
  isVisible: boolean;
}

export interface EducationCertificate {
  id: string;
  title: string;
  url: string;
}

export interface EducationData {
  institutionName: string;
  institutionLogoUrl: string;
  degree: string;
  qualification: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string;
  yearLabel: string;
  isCurrent: boolean;
  grade: string;
  description: string;
  activities: string[];
  certificates: EducationCertificate[];
  displayOrder: number;
  isVisible: boolean;
}

export interface SkillCategoryData {
  name: string;
  slug: string;
  colorHex: string;
  textColorHex: string;
  badgeShapeIndex: number;
  description: string;
  displayOrder: number;
  isVisible: boolean;
}

export interface SkillData {
  name: string;
  symbol: string;
  skillNumber: number;
  icon: string;
  categorySlug: string;
  description: string;
  technologyDetails: string;
  experienceLevel: string;
  yearsOfExperience: string;
  docsUrl: string;
  gridRow: number;
  gridColumn: number;
  displayOrder: number;
  isVisible: boolean;
}

export type LearningStatus =
  | "Planning"
  | "Currently learning"
  | "In progress"
  | "Completed"
  | "Paused";

export interface LearningLink {
  id: string;
  label: string;
  url: string;
}

export interface LearningData {
  title: string;
  description: string;
  technology: string;
  category: string;
  learningStatus: LearningStatus;
  progressPercentage: number;
  startDate: string;
  completionDate: string;
  resourceLinks: LearningLink[];
  courseName: string;
  platform: string;
  instructor: string;
  certificates: LearningLink[];
  notes: string;
  icon: string;
  displayOrder: number;
  isVisible: boolean;
}

export type AchievementCategory =
  | "Certification"
  | "Award"
  | "Hackathon"
  | "Competition"
  | "Professional milestone"
  | "Personal milestone"
  | "Project statistic";

export interface AchievementData {
  title: string;
  shortTitle: string;
  description: string;
  category: AchievementCategory;
  achievementDate: string;
  issuingOrganization: string;
  imageUrl: string;
  certificateUrl: string;
  credentialId: string;
  verificationUrl: string;
  numericalValue: string;
  numericalSuffix: string;
  supportingCaption: string;
  icon: string;
  isFeatured: boolean;
  isSample: boolean;
  displayOrder: number;
  isVisible: boolean;
}

export interface PublicProjectItem extends ProjectData {
  id: string;
}

export interface PublicSkillCategoryItem extends SkillCategoryData {
  id: string;
}

export interface PublicSkillItem extends SkillData {
  id: string;
}

export interface PublicExperienceItem extends ExperienceData {
  id: string;
}

export interface PublicEducationItem extends EducationData {
  id: string;
}

export interface PublicLearningItem extends LearningData {
  id: string;
}

export interface PublicAchievementItem extends AchievementData {
  id: string;
}

export interface PortfolioPayload {
  mode: "published" | "preview";
  contentVersion: string;
  siteSettings: SiteSettingsData;
  seoSettings: SeoSettingsData;
  hero: HeroData;
  developerWorkspace: DeveloperWorkspaceData;
  about: AboutData;
  contactSettings: ContactSettingsData;
  projects: PublicProjectItem[];
  experiences: PublicExperienceItem[];
  education: PublicEducationItem[];
  skillCategories: PublicSkillCategoryItem[];
  skills: PublicSkillItem[];
  learning: PublicLearningItem[];
  achievements: PublicAchievementItem[];
}
