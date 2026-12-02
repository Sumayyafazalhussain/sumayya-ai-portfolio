# BUILD NOTES: AI Noir redesign

Paused on 2026-12-02 at the user's request. Everything below is committed on `master`.

## Status at a glance

| Area | State |
|---|---|
| Design system (globals.css, Geist / Geist Mono, backdrop, grain, glass, accent) | Done |
| Data files (`src/data/*`); "Governor Sindh" removed everywhere | Done |
| Photo cutout regenerated from the new `public/profile.png` | Done |
| Preloader (mono boot sequence → SFH → reveal, once per session) | Done, not yet seen in a browser |
| Navbar (sliding active pill, hides on scroll, full-screen mobile menu) | Done, not yet seen in a browser |
| Hero (kinetic name and shimmer, decoding words, rim-lit photo, WebGL RAG demo, marquee) | Done, not yet seen in a browser |
| Liquid cursor (accent gradient, ring on hover, gradient label) | Done |
| 01 About (word-lit statement, metric cards with count-up and sparklines) | Done |
| 02 Services (sticky system window, 5 live diagrams) | Done |
| 03 Skills (node graph at xl and up, cards below xl) | Done |
| 04 Experience (git-log timeline) | Done |
| 05 Projects (app-window cards, live previews, tilt, pinned horizontal track) | Done |
| 06 Education (2 credential cards, seal animation) | Done |
| 07 Contact (⌘K palette and form) | **Half-done: 2 type errors and 1 lint error to fix (below)** |
| Footer (outlined SFH filling on scroll, 6 icons, back to top, ©) | Done |
| SEO (`icon.svg`, `opengraph-image.tsx`, JSON-LD, metadata) | Written, not yet built or verified |
| Old 3D code and deps (R3F, three, postprocessing) | Removed |
| `turbopack.root` in next.config.ts | Added |
| `npm run build` | **Not run yet: blocked by the errors below** |
| Visual review (screenshots, Awwwards-style pass) | Not started |

## Known errors (from `npx tsc --noEmit` and `npx eslint src`)

1. **`src/components/sections/Contact.tsx` ~line 92, TypeScript.** The `run` for the WhatsApp action and the 4 social actions is `() => open(...)`, which returns `Window | null`.
   Fix: change the helper to `const open = (href: string) => { window.open(href, "_blank", "noopener,noreferrer"); };` so it returns void.
2. **`src/components/sections/Contact.tsx` ~line 122, ESLint `react-hooks/refs`.** The `actions` `useMemo` closes over the `timer` ref, so filtering `actions` during render counts as "reading a ref during render".
   Fix: move the copy-success timer out of the memo. For example, keep `actions` as plain data (id, group, label, detail, icon) and run the action in a `runAction(id)` handler defined outside render-time memo. Or drop the `useMemo` and build the array inside an event handler. The simplest option is to replace `timer` with a module-level `let copyTimer` variable.
3. **`src/components/sections/Hero.tsx` lines ~226–227, TypeScript.** `gsap.quickTo(el, "--sx")` is typed to take numbers, but it is passed `"50%"` strings.
   Fix: tween numbers and set the CSS variable via `onUpdate`, or use `gsap.quickSetter(el, "--sx", "%")` with a manual lerp. Alternatively, keep quickTo on a proxy object `{x:-30,y:50}` and write `el.style.setProperty("--sx", p.x + "%")` in an `onUpdate`.

Nothing else fails type-check or lint right now.

## Exact next steps (in order)

1. Fix the 3 errors above. Re-run `npx tsc --noEmit` and `npx eslint src`; both must be clean.
2. Run `npm run build`. Fix anything it reports. Watch for:
   - `opengraph-image.tsx` reads `src/assets/og-portrait.png` with `readFile`; confirm it builds and renders.
   - The `turbopack.root: process.cwd()` setting.
   - `next/image` `preload` prop on the hero photo (the replacement for `priority` in this Next version).
3. Run a production server on port 3123 (stop any old one first) and take screenshots with the scratchpad playwright scripts (`shot.js`; Chrome with `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`; never two probes at once). Check:
   - Preloader timing (< 2.5 s) and the hero intro: name chars rising, the shimmer after the intro, and the photo rim light.
   - The RAG demo loop: typing → query point → beams → chunks → streamed answer with citation pills. Confirm the WebGL cloud renders and pauses off-screen.
   - Services diagrams: the CSS `offset-path` packets inside SVG (`.packet` uses `transform-box: view-box`). Verify packets follow the paths at the right scale. If not, switch to SVG `<animateMotion>`.
   - Skills graph at 1440 px: chip collisions, especially the AI ring and the long "Python (FastAPI, Django, Flask)" chip.
   - The Projects pinned track (desktop) and the vertical stack on mobile (390 px).
   - The Footer SFH fill on scroll.
   - The mobile menu, focus rings, the skip link, and Escape closing the menu.
   - Reduced-motion mode (everything visible and static).
4. Strict review pass (spacing, type scale, accent usage around 5–8%, contrast for `text-dim` #5C5C66, which is only used for decorative labels). Fix what you find, then commit.
5. Run a Lighthouse check (goal 90+). The WebGL cloud and cursor are dynamically imported; the contact form is in its own chunk.
6. Run the final `npm run build` (zero errors), then `npm run dev`, and share the localhost link and summary.

## What I need from you

- **`public/cv.pdf`:** your CV. Until it exists, "Download CV" shows a friendly notice instead of a 404.
- **Real projects:** edit `src/data/projects.ts` (instructions are at the top of the file). The 5 cards are placeholders, and "View on GitHub" stays on the page while `github` is `"#"`.
- **Contact form email delivery:** set `RESEND_API_KEY` (and optionally `CONTACT_FROM_EMAIL` from a domain verified in Resend) in `.env.local` and in Vercel → Project → Settings → Environment Variables. `CONTACT_TO_EMAIL` defaults to safiafazal847@gmail.com. Without the key, the form falls back to opening the visitor's mail app.
- **Experience order (decided):** Freelance (02/2023 – Present) is listed first as ongoing work, then Meta Frolic Labs (2025 – 2026), then 10Pearls (Oct 2025). Tell me if you prefer strict start-date order.
- **Hero demo content:** the RAG demo uses illustrative sample data (`src/data/hero-demo.ts`), labelled "sample data" in the window. Edit freely.

## File map (new / rewritten)

- `src/app/layout.tsx`: fonts, metadata, JSON-LD, boot script, backdrop.
- `src/app/globals.css`: tokens and all keyframes.
- `src/app/icon.svg` and `src/app/opengraph-image.tsx`: SEO assets.
- `src/components/animations/`:
  - `Preloader.tsx`
  - `RevealHeading.tsx` (scrubbed split or rotate titles)
  - `Scramble.tsx` (decode effect)
  - `SmoothScroll.tsx` and `ClientEffects.tsx` (unchanged)
- `src/components/three/`:
  - `EmbeddingCloud.tsx` (raw WebGL point cloud, async shader compile)
  - `LiquidCursor.tsx`
- `src/components/ui/`:
  - `Logo`, `Icons`, `scrollLink`, `MagneticButton`, `Marquee`, `ScrollProgress`, `SectionHeader`
  - `RagDemo`, `ServiceDiagram`, `ProjectPreview`, `ProjectCard`, `ContactForm`
- `src/components/sections/*`: all rewritten.
- `src/data/hero-demo.ts`: new.

## Run / deploy

- `npm install`, then `npm run dev` → http://localhost:3000
- `npm run build && npm start` runs a production build locally.
- Vercel: import the repo, add the env vars above, deploy. Set `NEXT_PUBLIC_SITE_URL` to the final domain for correct OG/canonical URLs.
