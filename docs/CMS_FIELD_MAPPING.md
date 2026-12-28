# Admin CMS Field → Public Portfolio Mapping

Every visible element on the public portfolio (`http://localhost:3000`) maps directly to MongoDB content managed in the Admin Panel (`http://localhost:3001`).

## 1. Home / Hero (`/content/hero` → `hero` collection)

| Admin Field | Public Portfolio Element | Location |
|---|---|---|
| `displayName`, `designation`, `introLabel` | Top uppercase eyebrow label above `<h1>` | Hero lead `<small>` |
| `availabilityStatus` | Optional availability pill beside eyebrow | Hero lead `<span className="heroAvail">` |
| `showStatusIndicator` | Glowing neon-red pulse dot | `.lead small:before` |
| `headingLine1`, `headingLine2` | First two hero display lines (`<h1>`) | Hero `<h1>` |
| `highlightedLine3`, `emphasisStyle` | Emphasized third line (default red italic serif `<i>`) | Hero `<h1> <i>` |
| `extraHeadingLines` | Optional additional hero lines | Hero `<h1>` |
| `highlightedPhrase` | Inline phrase emphasis inside line 1 or line 2 | Hero `<h1>` |
| `descriptionPrimary` | First sentence under `<h1>` | Hero `<p>` |
| `descriptionSecondary`, `descriptionSecondaryBold` | Second sentence (bolded by default) | Hero `<p> <strong>` |
| `supportingCaption` | Optional third caption line | Hero `<p> <span>` |
| `ctaButtons` | Action pill buttons (`primary` red / `secondary` outline) | Hero `.pill` buttons |
| `footerLabel`, `footerHint` | Bottom-left hero bar label and hint | Hero `<footer> <a>` |

## 2. Developer Workspace (`/content/workspace` → `developerWorkspace` collection)

| Admin Field | Public Portfolio Element | Location |
|---|---|---|
| `sectionNumber`, `sectionLabel`, `showSectionLabel` | `01 — DEV DESK` label | `.bench small` |
| `showBasePlate` | Tilted red card base plate | `.bench .base` |
| `showCodeCard`, `codeFilename`, `codeContent` | Dark code editor card (escaped static `<pre>`) | `.bench .code` |
| `showDashboardCard`, `dashboardFilename`, `dashboardTitle` | Elevated dashboard UI card | `.bench .ui` |
| `showChart`, `chartBars` | Vertical bar chart column heights | `.bench .chart i` |
| `showProgressRing`, `progressSegments` | Conic-gradient ring segments | `.bench .chart b` |
| `showFloatingBadge`, `floatingBadgeText` | Floating `IDEA → BUILD` badge | `.bench em` |
| `showInstructionText`, `instructionLine1`, `instructionLine2` | Desktop depth hint caption | `.bench p` |

## 3. About Me & Interactive 3D ID Card (`/content/about` → `about` collection)

### Personal & Biography (Tabs 1 & 2)
| Admin Field | Public Portfolio Element | Location |
|---|---|---|
| `content.sectionNumber`, `content.sectionLabel` | `01 ── About` label | `#about .intro small` |
| `content.greetingText`, `content.highlightedName` | `Hi, I’m` + red italic name | `#about .intro h2` |
| `content.paragraphs` | Ordered biography paragraphs (highlighted or normal) | `#about .intro p` |
| `content.highlightedText`, `content.closingStatement` | Optional emphasized callout & closing note | `#about .intro p` |
| `content.personalQuote` | Italic serif quote below Quick Facts | `#about .facts i` |

### Interactive Developer ID Card (Tab 3)
| Admin Field | Public Portfolio Element | Location |
|---|---|---|
| `idCard.lanyardText` | Vertical text woven onto the hanging strap | `.lanyard .strap` |
| `idCard.headerInitials`, `idCard.headerLogoUrl` | Top-left circular badge mark on card header | `.idHead b` / `.idLogo` |
| `idCard.cardTitle`, `idCard.cardSubtitle` | Card header title (`Developer ID`) and subtitle (`Portfolio · 02`) | `.idHead span` |
| `idCard.useProfilePhoto`, `idCard.profilePhotoUrl`, `personal.profileImageUrl`, `idCard.initialsFallback` | Profile photo (or stylized gradient initials when disabled/empty) | `.face img` / `.face strong` |
| `idCard.fullName`, `idCard.professionalDesignation` | Card holder name & role | `.face > b` + `.face > span` |
| `idCard.developerIdNumber`, `idCard.areaOfExpertise`, `idCard.editionNumber`, `idCard.frontExtraMeta` | Front metadata strip (`ID No.`, `Area`, `Edition`) | `.face .meta` |
| `idCard.showBarcode`, `idCard.barcodeValue` | Bottom barcode graphic (`aria-label`) | `.face .barcode em` |
| `idCard.backTitle` | Back face heading (`My toolkit`) | `.face.reverse > b` |
| `idCard.backUseQuickFacts`, `idCard.backItems` | Numbered list on card reverse face | `.face.reverse > span` |
| `idCard.backExtraText`, `idCard.backSignature` | Optional note & red italic signature on reverse face | `.face.reverse > i` |

### Quick Facts & Links (Tabs 4 & 5)
| Admin Field | Public Portfolio Element | Location |
|---|---|---|
| `quickFactsHeading`, `quickFacts` | Key-value fact rows on the right column | `#about .facts` |
| `siteSettings.socialLinks` (`showInAbout`) | Action buttons below bio (`Résumé`, `GitHub`, `LinkedIn`, etc.) | `#about .outlets` |

## 4. Projects & Live Preview (`/content/projects` → `projects` collection)

| Admin Field | Public Portfolio Element | Location |
|---|---|---|
| `title`, `category` | Card title/subtitle on 3D ribbon canvas & modal header | `#work .ribbon`, `.selector h2`, `.toolbar` |
| `slug` | Permalink route (`/projects/[slug]`) | Dynamic route & URL pushState |
| `thumbnailImageUrl`, `coverImageUrl`, `artKey` | Ribbon texture artwork & case cover animation | `.ribbon`, `.caseCover`, `.caseMedia img` |
| `shortDescription`, `fullDescription`, `problemStatement`, `solution`, `keyFeatures` | Modal case study details | `.preview .toolbar` |
| `techStack` | Technology pills | `.preview .tags` |
| `liveUrl`, `demoUrl`, `previewUrl`, `embedEnabled`, `previewMode`, `previewAvailable`, `screenshotFallbackUrl` | Embedded interactive `<iframe>`, blocked-iframe fallback notice, and primary external CTA (`Visit Website ↗` / `Full local demo ↗`) | `.preview .caseMedia`, `.toolbar a.pill` |
| `githubUrl`, `frontendRepoUrl`, `backendRepoUrl`, `customLinks`, `videoUrl`, `desktopScreenshots`, `mobileScreenshots`, `galleryImages` | Additional repo links, demo video player, and screenshot gallery inside modal | `.preview .toolbar` & `.caseMedia` |

## 5. Skills & Categories (`/content/skills` → `skills` & `skillCategories`)

| Admin Field | Public Portfolio Element | Location |
|---|---|---|
| `skillCategories` (`name`, `colorHex`, `textColorHex`, `badgeShapeIndex`) | Filter pills, tile palette, and SVG mark shape in inspector | `#skills .filters`, `.elements button`, `.inspector .mark` |
| `skills` (`symbol`, `name`, `skillNumber`, `gridRow`, `gridColumn`, `description`, `technologyDetails`, `experienceLevel`, `yearsOfExperience`, `docsUrl`) | Cell placement in the 8-column periodic table & detail inspector | `#skills .elements button` & `#skill-info` |

## 6. Learning, Journey & Achievements

- **Learning (`/content/learning` → `learning`)**: `title`, `technology`, `courseName`, `platform` render as numbered interactive rows in `#learning`.
- **Experience & Education (`/content/experience`, `/content/education` → `experiences`, `education`)**: Merged by `displayOrder` into `#journey .spine .event` timeline cards (`yearLabel`, `kind`, `title`, `description`, `tags`). Final CTA node controlled via Website Settings (`journeyCta*`).
- **Achievements (`/content/achievements` → `achievements`)**: `icon`, `title`, `shortTitle` / `category`, `description`, `numericalValue` + `numericalSuffix` render in the 3D layered card stack in `#achievements .rail`.

## 7. Contact, Navigation, Global Settings & SEO

- **Contact (`/content/contact` → `contactSettings`)**: Section heading, form heading, instructions, all 4 labels/placeholders/validation errors, submit button text, and completion notice (`#contact`).
- **Navigation (`/config/navigation`)**: Top navbar labels/order (`<nav .links>`), floating dock labels/order (`<aside.dock>`), custom links, and hidden section filtering.
- **Website Settings (`/config/settings`)**: Owner name, navbar logo (`svg`/`text`/`image`), favicon, default theme/motion, section visibility manager, footer/copyright text, and section headings/subtitles.
- **SEO Management (`/config/seo`)**: Server-rendered `<title>`, `<meta name="description">`, Open Graph tags, canonical URLs, `robots.txt` indexing directive, and dynamic `sitemap.xml`.
