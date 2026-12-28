# Midhun M · portfolio review

Use Node 22 or 24. Run `npm ci` from this directory whenever the lockfile changes, then `npm run dev`. Open http://localhost:3000/. The desktop scroll integration uses Lenis 1.3.32 from the lockfile and GSAP's ticker. For production checks run `npm run build`, `npm run check` and `npm start`.

## Editing the draft

Edit `app/content.ts` for profile, résumé, links, skills, journey and projects. Replace the sample timeline and milestones with verified information. Skills appear in their array order across four rows of eight. Family filtering leaves them in place. Select with Tab or arrow keys and Enter. Escape clears the inspector.

Flux, Relay, Forma and Loomline are fictional. Each art key selects matching local HTML and a 1280 × 820 JPEG in `public/demos`. Keep at least two projects. To use a real project, supply its approved artwork, details and full HTTPS URL. Leave embed disabled for an external link only, or enable it for a trusted site that permits framing. Browsers do not reliably report cross-origin embed failures, so the external action remains available. The contact form validates locally and has no delivery or storage integration.

## Navigation and motion

The Light and Dark modes follow system preference until you choose a mode in the navigation. Use `/?theme=light` or `/?theme=dark` for a temporary override. Motion can be toggled separately in the hero footer. Reduced motion and resource-saving modes use manual project selection. Drag the badge horizontally or activate it to flip.

Route names and metadata live in `app/routes.ts`. Section URLs serve focused HTML before the continuous page mounts. The root and section routes remain noindex during review. No canonical host or sitemap is published. At release, verify the domain and real content, decide which distinct pages should be indexed, and include only those URLs in canonicals and the sitemap. Check robots directives in both the layout and route metadata.

## Tests

Run `npx playwright install chromium` or set CHROMIUM to an installed Chromium executable. After building, use `npm test` with port 3000 free or serving the production build. Tests exercise responsive layouts, history, no-script routes, desktop wheel motion, touch, keyboard controls, project frames and contact validation.
