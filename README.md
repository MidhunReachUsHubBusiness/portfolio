# Midhun M · private portfolio review

Use Node 22 or 24 and npm. From this directory run `npm ci`, then `npm run dev`. Visit http://localhost:3000/. For a production review run `npm run build`, `npm run check` and `npm start`.

## Review and edit

Edit app/content.ts. Confirm draft intro and technology list, add a portrait path (place your photo in public), replace project summaries, details and URLs, fill in dated timeline entries before the final contact entry, and add links including a mailto address and résumé path. The skill tuples contain symbol, name, family index and description. The array order fills four rows of eight. Families fade in place. Replace the learning topics and portfolio milestones with verified credentials and achievements when available. Keep at least two projects. Flux, Relay, Forma and Loomline are fictional samples. Each art key selects an interface in app/reel.tsx. Forma also uses app/art.tsx. Replace with approved work samples when available. No analytics, external fonts, form endpoint or credentials are required.

Switch Studio to Original at the foot of the hero or open /?theme=original. Toggle motion separately. Desktop project transitions respond to scrolling, with numbered navigation for all sizes. Touch screens and smaller windows support direct project selection. Drag the badge sideways to swing it. Tap or press Enter to flip it. Use Tab and Enter to select skills. Arrow keys move between enabled skills. Escape clears the inspector. Devices without WebGL2 see CSS artwork. Reduced motion defaults to manual project selection.

## Test

After building, run `npx playwright install chromium` and `npm test` with port 3000 free or serving the production build. Alternatively set CHROMIUM to your installed Chromium executable. The tests use desktop and simulated touch viewports, including reduced motion at 320px.

## Vercel after approval

Import a private copy of this project into Vercel using the Next.js preset, npm ci, npm run build and the default output directory. Enable deployment protection before creating previews. Check the root route, deep links and all supplied URLs. Remove the noindex setting in app/layout.tsx only when public indexing is wanted. Deploy to production only after content and release approval.
