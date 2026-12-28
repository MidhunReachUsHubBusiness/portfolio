# Midhun M · Portfolio & Standalone MongoDB CMS

Two independently runnable Next.js applications backed by MongoDB:

1. **Public Portfolio** (`http://localhost:3000`, root directory `.`) — Preserves the existing interactive design, GSAP ScrollTrigger choreography, Lenis smooth wheel scrolling, 3D hanging developer ID card physics, periodic-table skills matrix, curved project ribbon, water refraction cursor, and Three.js Ember character while fetching all published content dynamically from MongoDB.
2. **Private Admin Panel** (`http://localhost:3001`, directory `admin/`) — Standalone, authenticated single-owner CMS with draft/preview/publish workflows, revision history & restore, drag-and-drop ordering, visual periodic-table editor, media library with image cropping, resume PDF management, SEO controls, and cross-app cache revalidation.
3. **Shared CMS Package** (`packages/cms`, `@portfolio/cms`) — Shared TypeScript types, Zod validation schemas, plain-text/URL sanitizers, Mongoose models, seed defaults, and signed preview token helpers (with zero admin UI libraries leaked into the public portfolio bundle).

For a complete element-by-element field reference, see [docs/CMS_FIELD_MAPPING.md](docs/CMS_FIELD_MAPPING.md).

---

## Architecture Overview

| Component | Path | Default URL | Database Access |
|---|---|---|---|
| Public Portfolio | `.` (`app/`) | `http://localhost:3000` | Read-only preferred (`MONGODB_READONLY_URI` or `MONGODB_URI`) |
| Admin Panel | `admin/` | `http://localhost:3001` | Read/write (`MONGODB_URI`) |
| Shared Schemas & Models | `packages/cms/` | — | Mongoose + Zod |
| Database | MongoDB / Atlas | Private connection | Collections listed below |

### MongoDB Collections
`admins`, `rateLimits`, `siteSettings`, `hero`, `developerWorkspace`, `about`, `projects`, `experiences`, `education`, `skills`, `skillCategories`, `learning`, `achievements`, `contactSettings`, `media`, `revisions`, `activityLogs`.

---

## Exact Terminal Setup Commands

Use Node 22 or 24 (Node 26 also supported).

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy both example files and fill in your MongoDB connection strings and random 32+ character secrets:

```bash
cp .env.example .env.local
cp admin/.env.example admin/.env.local
```

Generate strong random secrets (PowerShell / Bash):
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Ensure `REVALIDATION_SECRET` and `PREVIEW_SECRET` match between `.env.local` and `admin/.env.local`. Never commit `.env.local` files or credentials.

### 3. Import Existing Portfolio Content into MongoDB
Seeds all singletons, 6 skill categories, 32 skills, 8 learning topics, 2 education entries, 1 experience entry, 6 milestones, and the 4 sample projects (`Flux`, `Relay`, `Forma`, `Loomline`). Safe to re-run — skips any collection or singleton that already contains data:

```bash
npm run seed
```

### 4. Create the Initial Administrator Account
Create your single-owner admin account (interactive prompt or flags; enforces minimum 10-character password):

```bash
npm run seed:admin -- --email "you@yourdomain.com" --name "Midhun M" --password "your-strong-password"
```

To rotate an existing admin's password from the CLI, append `--reset`.

### 5. Run Both Applications Locally
In two separate terminals:

```bash
# Terminal 1 — Public Portfolio on http://localhost:3000
npm run dev

# Terminal 2 — Private Admin Panel on http://localhost:3001
npm run dev:admin
```

Or run production builds:
```bash
npm run build
npm run build:admin

# Terminal 1
npm start
# Terminal 2
npm run start:admin
```

---

## MongoDB Atlas Setup Instructions

1. Create a cluster in **MongoDB Atlas** (M0 Free or higher) and create a database named `portfolio_cms` (or include `/portfolio_cms` in your SRV URI).
2. In **Database Access**, create two database users for least-privilege separation:
   - **Admin Write User** (`portfolio_admin`): Role `readWrite` on `portfolio_cms` → put this URI in `admin/.env.local` as `MONGODB_URI`.
   - **Public Read-Only User** (`portfolio_reader`): Role `read` on `portfolio_cms` → put this URI in `.env.local` as `MONGODB_READONLY_URI` (and optionally `MONGODB_URI` for fallback).
3. In **Network Access**, allow your Vercel / server IPs (or `0.0.0.0/0` only if deploying to dynamic serverless regions with strong credentials and TLS).

---

## Media Storage Configuration

### Local Development Storage (Default)
- Set `MEDIA_STORAGE_PROVIDER=local` and `LOCAL_UPLOAD_DIR=../public/uploads` in `admin/.env.local` (`LOCAL_UPLOAD_DIR=./public/uploads` in `.env.local`).
- Uploaded images, PDFs (including your résumé), and videos are validated by MIME type, size, and binary file magic bytes, stored safely on disk, and served via `/uploads/[filename]` on both apps (`3000` and `3001`) in both dev and `next start` production mode.

### Cloudinary Production Storage
1. Create a Cloudinary account and copy your Cloud Name, API Key, and API Secret.
2. Set in `admin/.env.local` (and Vercel Admin project environment variables):
   ```env
   MEDIA_STORAGE_PROVIDER=cloudinary
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   CLOUDINARY_FOLDER=portfolio-cms
   ```
3. Uploaded assets return Cloudinary HTTPS URLs and metadata is indexed in the `media` collection with usage tracking.

---

## Separate Deployment Instructions (Vercel)

Deploy the two applications as **two separate Vercel projects** connected to the same Git repository and MongoDB Atlas database:

### Project 1 — Public Portfolio (`yourdomain.com`)
- **Root Directory**: `.` (repository root)
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Environment Variables**:
  - `MONGODB_READONLY_URI` (Atlas `read` user URI)
  - `MONGODB_URI` (fallback read URI if needed)
  - `REVALIDATION_SECRET` (matches Admin)
  - `PREVIEW_SECRET` (matches Admin)
  - `ADMIN_ORIGIN=https://admin.yourdomain.com`
  - `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`

### Project 2 — Private Admin Panel (`admin.yourdomain.com`)
- **Root Directory**: `admin` (ensure *"Include files outside the root directory"* is enabled so `@portfolio/cms` resolves cleanly)
- **Install Command**: `npm install`
- **Build Command**: `npm run build`
- **Environment Variables**:
  - `MONGODB_URI` (Atlas `readWrite` user URI)
  - `AUTH_SECRET` (unique 32+ byte secret)
  - `AUTH_URL=https://admin.yourdomain.com`
  - `AUTH_TRUST_HOST=true`
  - `PORTFOLIO_URL=https://yourdomain.com`
  - `NEXT_PUBLIC_PORTFOLIO_URL=https://yourdomain.com`
  - `REVALIDATION_SECRET` (matches Public Portfolio)
  - `PREVIEW_SECRET` (matches Public Portfolio)
  - `MEDIA_STORAGE_PROVIDER=cloudinary`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`

---

## Verification & Testing

- **TypeScript checks**:
  ```bash
  npm run check
  npm run check:admin
  ```
- **Baseline portfolio regression tests** (against built server on `:3000`):
  ```bash
  npm test
  ```
- **Full end-to-end real-MongoDB CMS & Portfolio suite** (spins up an isolated persisted `mongod`, seeds content, creates an admin user, runs both apps, verifies auth, drafts, preview, publish, instant cache revalidation, media upload & protection, skill grid geometry, section visibility, revision restore, and persistence across server restarts):
  ```bash
  npx tsx scripts/run-e2e.ts
  ```
