# BUILD NOTES: burgundy, cream and dusty-pink portfolio

Status: **complete.** `npm run build`, `npx tsc --noEmit` and `npx eslint src` pass with zero errors. The browser console is clean on desktop and mobile.

## Latest round: eye-catching upgrade + simpler footer

| Area | What changed |
|---|---|
| SFH logo | An original monogram (`src/lib/sfh.ts`): S, F and H as thick rounded strokes, interlocked (the F's arm runs into the H's crossbar) and turned 40°. The letters are filled with stipple grain, with a fine dotted outline and dusty-pink sparkles. On desktop the navbar logo is a live particle canvas (`src/lib/particles.ts`) that shimmers and breathes; particles near the cursor scatter slightly and flow back, so the mark always stays readable. Phones, tablets and reduced motion show the static stipple SVG. It is also used in the preloader, footer, favicon (`src/app/icon.svg`) and OG image. |
| Preloader | Desktop: particles fly in and assemble into the logo, drawn by a tiny inline script so it never waits for the app's JavaScript (~1.4 s, once per session). Phones: the same mark settles in with a light CSS animation. |
| CV | "Download CV" downloads `public/cv.pdf` directly. |
| Hero | The name rises letter by letter, then fills with dusty pink as you scroll (desktop). The portrait reveals with an arch-shaped mask while the photo settles from a slight zoom. 3D: a soft glossy SFH tube form built from the logo's own geometry, a morphing burgundy blob, a glass capsule, ceramic torus/cube/spheres. Objects turn with scroll, recede and twist away from the cursor (never sideways into the photo), and float. |
| Section transitions | The hero's burgundy retracts like a curtain into About. Contact expands out of a rounded inset mask (desktop) and has a rounded bottom over the footer. Section titles split by word and rotate up into place. |
| Text | The About intro fills with colour word by word as you scroll. Technical words (Docker, CI/CD, AWS…) decode/scramble once. Screen readers always get the plain words. |
| Services | Flip cards with a dusty-pink light travelling around the border (while hovered, focused or flipped), a spotlight that follows the mouse, a lift on hover and a springy 3D flip. Keyboard behaviour is unchanged (Enter/Space flip, Escape/Tab back). |
| Skills | One infinite marquee row per group, alternating directions, speeding up with scroll velocity (desktop) and pausing on hover. Pills fill and pop on hover. DevOps & Cloud stays emphasised on burgundy. Screen readers and reduced motion get a plain wrapped list. |
| Experience | The timeline rail draws as you scroll, the dots pop in and the cards wipe in. |
| Projects | Sticky stacking cards on tablet/desktop: each pins under the navbar, and earlier cards scale back and dim as the next slides over. Tilt and the "View Live" cursor label stay; the button only appears when `liveUrl` is set. Phones get a simple list. |
| Doodles | Hand-drawn dusty-pink underlines, circles, squiggles, sparkles and an arrow draw themselves on scroll. They sit in their own space and never cross text. |
| Cursor | A dusty-pink sparkle trail when the liquid cursor moves over buttons and links. |
| Footer | Simplified at your request: a compact two-row bar with the SFH logo + name, "Full-Stack AI Developer & DevOps Engineer", GitHub/LinkedIn/X/Instagram/email/WhatsApp icons, back to top and "© 2026 Sumayya Fazal Hussain". Flat burgundy, pink hover on links, simple fade-in only. |

Tools: GSAP + ScrollTrigger (scroll-linked effects, `src/lib/scrollfx.ts`), Framer Motion, Lenis, React Three Fiber + drei. GSAP loads only on desktop after the first interaction, never with reduced motion. Without it, all content is already visible in its final state.

## Accessibility

- WCAG AA contrast: wine/cream 9.9 · ink/cream 15.1 · muted/cream 5.9 · muted/sand 5.4 · rose/cream 5.6 · rose/sand 5.1 · cream/deep 13.0 · cream-dim/deep 8.5 · pink/deep 7.1. Rose was darkened to `#8E4A55` to pass on the sand cards.
- Keyboard navigable with visible focus rings; flip cards work with Enter/Space/Escape. Decorative canvases, 3D and doodles are `aria-hidden`.
- Full reduced-motion fallback: no movement, flip cards shown as plain text, skills as a static list, static logo and 3D image.

## Lighthouse (local production build, this machine)

| | Mobile | Desktop |
|---|---|---|
| Performance | 50–61 | 70–76 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| CLS | 0 | 0–0.006 |

Performance is **below the 90 target** and lower than the previous, simpler design (mobile ~75, desktop 93). Results vary a lot between runs on this low-core machine (mobile TBT measured 1.9–2.9 s on the final build). The extra cost comes from the bigger page (more DOM for marquees, word-fill text and 3D/particles) and hydration. Fixes already made in this round:
- The page is fully idle when nothing moves: there's no continuous main-thread work.
- The particle logo is desktop only, with a timer-based idle shimmer.
- GSAP is desktop only.
- The pulse dot and border light are compositor-only or hover-only.

Further options, if speed matters more than effects:
- Drop the preloader on phones.
- Remove the skills marquee on phones (static pills).
- Lazy-render the Projects and Skills sections.

## What I need from you

1. **Live project links:** set `liveUrl` for each project in `src/data/projects.ts`, and replace the placeholder titles, descriptions and tags.
2. **Resend:** add `RESEND_API_KEY` in Vercel → Project → Settings → Environment Variables (it's in `.env.local` locally, which is not committed). To deliver to any inbox, also set `CONTACT_FROM_EMAIL` on a domain verified in Resend.
3. **Rotate the Resend key**, since it was pasted in a chat while building.

## How to …

- **Add a project:** copy one object in `src/data/projects.ts` and set `title`, `description`, `year`, `tags`, `liveUrl` and `cover` ("orbit", "grid", "wave", "stack" or "bloom").
- **Replace the photo:** overwrite `public/profile.png` and `public/profile-cutout.png` (transparent background), and `src/assets/og-portrait.png` for the social preview.
- **Replace the CV:** overwrite `public/cv.pdf`.
- **Re-render the static 3D image** (`public/hero-sculpt.webp`, used on phones/tablets/reduced motion) after changing `src/components/three/Scene3D.tsx`: run a production build, capture the hero canvas with a transparent background in a headless browser (~1060 px wide) and save it as WebP.
- **Run:** `npm install`, then `npm run dev` → http://localhost:3000. **Deploy:** push to `main`, and Vercel redeploys.

## Content map

All text lives in `src/data/*.ts`: `site.ts` (name, hero, nav, socials, contact, SEO), `about.ts`, `services.ts`, `skills.ts`, `experience.ts`, `projects.ts`, `education.ts`.

## Notes

- The brief asked for the impeccable, ui-ux-pro-max and 21st.dev skills and Skiper UI components. None of these skills exist in this environment, and the Skiper UI registry refused requests (401/404). The equivalent components (particle logo, kinetic text, flip cards with travelling border light, marquees, stacking cards, magnetic buttons, liquid cursor) were written from scratch in the site's theme.
- No music or audio code was added.
