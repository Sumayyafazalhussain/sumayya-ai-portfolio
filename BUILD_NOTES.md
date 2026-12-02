# BUILD NOTES: burgundy, cream and dusty-pink redesign

Status: **complete.** `npm run build`, `npx tsc --noEmit` and `npx eslint src` all pass with zero errors. The browser console is clean on desktop and mobile.

## What was built

| Area | Notes |
|---|---|
| Theme | Cream `#F6EFE6` base, sand cards `#EFE4D8`, hairlines `#E2D3C4`. Burgundy `#6B1F2E` for headings, buttons and links; ink `#2B1418` body text; muted `#6E555A` secondary text. Dusty pink `#D9A6A9` is decoration only on cream. Hero, Contact and Footer use deep burgundy `#4A1420`. Instrument Serif (display) and Geist (text). |
| Contrast (WCAG AA) | wine/cream 9.9 · ink/cream 15.1 · muted/cream 5.9 · muted/sand 5.4 · rose/cream 4.8 · cream/deep 13.0 · cream-dim/deep 8.5 · pink/deep 7.1. |
| Global | SFH preloader (CSS, about 1.3 s, once per session), dusty-pink liquid cursor, scroll progress line, floating pill navbar with active-section indicator, full-screen mobile menu, magnetic buttons, rolling labels, animated underlines, burgundy focus rings (pink on dark sections). |
| Hero | Kinetic name (CSS so it paints before JavaScript), title, "Forward Deployed AI Engineer" with a hand-drawn underline, location, buttons, socials, arch portrait with rim light, and one marquee of services. |
| 3D (React Three Fiber + drei) | Glossy ceramic shapes (pink torus, burgundy sphere, blush rounded cube, cream capsule) and a 3D SFH monogram tile in studio lighting. They float, lean toward the mouse and drift on scroll. They sit at the edges, outside the face's column, so they never cover the face or the text. Desktop loads the live scene after the first interaction and pauses it off screen. Phones, tablets and reduced motion get a still render (`public/hero-objects.webp`) with a soft CSS float, so three.js is never downloaded. The same objects appear smaller in About and Contact on desktop. |
| 01 About | Your text, with the four counters (3+ · 50+ · 30% · 99%). |
| 02 Services | 8 3D flip cards. Hover (desktop), tap (touch) or Enter/Space (keyboard) flips a card, and focus moves to "Let's talk". Escape or Tab flips it back. With reduced motion, both sides show as plain text. |
| 03 Skills | Compact bento with pill hover fills. DevOps & Cloud is emphasised on a burgundy panel. |
| 04 Experience | Clean timeline whose rail fills as you scroll; cards wipe in. |
| 05 Projects | 5 compact cards with abstract covers and tilt. No GitHub anywhere; "View Live" shows only when `liveUrl` is set. |
| 06 Education | BS Computer Science · Certified Cloud Applied Generative AI Engineer. |
| 07 Contact + Footer | Kinetic headline; copy-email, email, WhatsApp and Download CV (the CV button never links to a missing file); socials; form (labels, zod validation, consent, honeypot, Resend with mailto fallback). The footer monogram fills with pink as you scroll. |
| Animation system | Section titles rise word by word. Dusty-pink doodles draw themselves. Fade, slide and mask reveals are staggered. All are CSS transitions toggled by one shared IntersectionObserver, so they cost nothing to hydrate. Framer Motion drives the springs, tilt, magnetic buttons, scroll-linked progress, timeline, footer fill, navbar and form. Everything respects reduced motion. |

## Removed

The RAG demo and point cloud, the service diagrams, the git-log experience, the node-graph skills, GSAP, verified badges and "credential" wording, and every GitHub button or link in Projects. GitHub stays in socials. The photo cutout's violet edge halo was cleaned, and the original is unchanged in git history.

## Lighthouse (local production build)

| | Mobile | Desktop |
|---|---|---|
| Performance | 72–77 | 93 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| CLS | 0 | 0.006 |

Mobile Performance falls short of 90. What remains is LCP of about 3.4 s under Lighthouse's simulated slow-4G mobile network, plus React hydration (TBT about 600 ms). Options if that matters more than the effects:
- Drop the preloader on phones.
- Serve a smaller portrait.
- Turn more of the page into static server output.

## What I need from you

1. **Live project links:** set `liveUrl` for each project in `src/data/projects.ts`. Also replace the placeholder titles, descriptions and tags.
2. **`public/cv.pdf`:** your CV. Until it exists, "Download CV" shows a friendly notice.
3. **Resend:** add `RESEND_API_KEY` in Vercel → Project → Settings → Environment Variables. It is already set locally in `.env.local`, which is not committed. To deliver to any inbox, also set `CONTACT_FROM_EMAIL` on a domain verified in Resend.

## How to …

- **Add a project:** copy one object in `src/data/projects.ts` and set `title`, `description`, `year`, `tags`, `liveUrl` and `cover` (one of "orbit", "grid", "wave", "stack" or "bloom").
- **Replace the photo:** overwrite `public/profile.png` and `public/profile-cutout.png` (transparent background). Also replace `src/assets/og-portrait.png` for the social preview.
- **Replace the CV:** drop the file at `public/cv.pdf`.
- **Run:** `npm install`, then `npm run dev` → http://localhost:3000.
- **Deploy:** push to `main`, and Vercel redeploys automatically.

## Content map

All text lives in `src/data/*.ts`:
- `site.ts`: name, hero, nav, socials, contact, SEO
- `about.ts`
- `services.ts`
- `skills.ts`
- `experience.ts`
- `projects.ts`
- `education.ts`

## Notes

- **Rotate the Resend key.** It was pasted in a chat while building, so create a new one in Resend and update `.env.local` and Vercel.
- **Re-render the static 3D image** (`public/hero-objects.webp`, used on phones, tablets and reduced motion) after changing the hero objects in `src/components/three/Scene3D.tsx`: run a production build, capture the transparent canvas at about 1200×900 with a headless browser, and save it as WebP.
- The brief asked for the impeccable, ui-ux-pro-max and 21st.dev skills, and for Skiper UI components. None of the skills were available in this environment, and the Skiper UI registry refused requests (401/404). The equivalent components (kinetic text, flip cards, magnetic buttons, marquee, liquid cursor) were written from scratch.
