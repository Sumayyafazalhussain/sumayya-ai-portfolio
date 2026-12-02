# BUILD NOTES: AI Noir redesign

Status: **complete.** `npm run build` passes with zero errors. `npx tsc --noEmit` and `npx eslint src` are both clean.

## What was built

| Area | Notes |
|---|---|
| Design system | `#08080A` base, glass surfaces, hairlines, one rose → orchid accent used as light. Geist and Geist Mono. Faint dot-grid backdrop and cheap film grain. |
| Preloader | Mono boot sequence with status lines and a counter, resolving into SFH, then a curtain reveal. About 2.4 s, once per session, skipped with reduced motion. |
| Cursor | WebGL liquid cursor in the accent gradient, with inertia and a ring over links. Shows "View", "GitHub" or "Hire" labels. Off on touch and reduced motion. |
| Navbar | SFH logo (shimmer and spark on hover only), sliding active pill, hides on scroll down, full-screen mobile menu (Escape closes it, focus is trapped). |
| Hero | Kinetic name with a pointer-following gradient light, decoding focus words, rim-lit portrait, CTAs and socials. Below it, the live **RAG system in action** demo: a typed query, a WebGL embedding cloud (4,096 vectors, 1,536 on phones) with kNN beams, scored chunks and a streamed cited answer, looping through 3 queries. Pauses off-screen. |
| 01 About | The statement lights up word by word as you scroll. Monitoring-style metric cards count up and draw sparklines. |
| 02 Services | Feature tour: the list scrolls while a sticky system window swaps between 5 live diagrams (agents, RAG pipeline, deployment, full-stack, business layers). Mobile shows each diagram inline. |
| 03 Skills | Node graph with AI/ML at the hub (xl screens and up). Hover or focus highlights a cluster's path. Below xl it becomes clustered cards. |
| 04 Experience | Git-log timeline whose branch line draws on scroll. Order: Freelance (Present) → Meta Frolic (2025–2026) → 10Pearls (Oct 2025). |
| 05 Projects | 5 app-window cards with live previews (terminal, agents, dashboard, chat, pipeline), 3D tilt and a "GitHub" cursor label. Pinned horizontal track on desktop, stack on mobile, native scrolling with reduced motion. |
| 06 Education | 2 credential cards with a verified-seal animation. No issuer or university names; Governor Sindh is removed everywhere. |
| 07 Contact | ⌘K / Ctrl+K command palette (combobox; arrow keys and Enter): copy email (with success state), email, WhatsApp, 4 profiles, CV. Inquiry form with zod inline errors, live-region announcements, honeypot, Resend route and mailto fallback. |
| Footer | Giant outlined SFH that fills with the gradient on scroll, 6 labelled icons, back to top, © 2026. |
| SEO | Title and description, OG image (`src/app/opengraph-image.tsx`), SFH favicon (`src/app/icon.svg`), JSON-LD Person with all social links. |

## Review fixes made after the first build

- Hero intro elements stayed invisible: `.from()` had captured the CSS-hidden state. Switched to explicit `fromTo`.
- The embedding cloud didn't draw: vertex and fragment shaders declared shared uniforms with mismatched precision (link error). Fixed.
- Accent words in section titles were invisible after the char split. Each char now gets its own slice of the gradient.
- Service diagram gradients and packets didn't render: duplicate SVG ids (mobile and desktop copies). Ids are now unique per instance.
- Skills nodes stuck at opacity 0: a GSAP and CSS-transition conflict. Opacity is handed back to CSS after the entrance.
- Smaller fixes: the AI hub stays lit while another cluster is highlighted; the Education shine fades out; the whole command palette is visible; the vector count label is accurate; a dev-facing sentence was removed from the Projects intro.

## Lighthouse (local production build)

| | Mobile | Desktop |
|---|---|---|
| Performance | 59 | 51 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| CLS | 0 | 0.004 |
| LCP | 3.3 s | 2.0 s |

- Done so far: Performance went from 35 to 59 on mobile.
  - Below-the-fold animations (titles, About, Skills, Experience, Education, Contact, Footer) now set up only when their section is within one screen.
  - Title gradient measurements are batched.
  - Dim text was raised to AA contrast.
- Why it's still under 90: the remaining Total Blocking Time is React hydration of one large client-rendered page, plus the boot preloader and hero intro animations, measured under Lighthouse's CPU throttling.
- Next options if 90+ matters more than the effects:
  - Shorten or remove the preloader.
  - Turn the static parts of sections into server components so less of the page hydrates.
  - Lazy-load the Projects/Services animations as well.

## What I need from you

1. **`public/cv.pdf`:** your CV. Until it exists, "Download CV" shows a friendly notice instead of a broken link.
2. **Real projects:** edit `src/data/projects.ts` (instructions are at the top of the file). The 5 cards are placeholders. "View on GitHub" stays on the page while `github` is `"#"`.
3. **Contact form email delivery:** create a key at resend.com and set `RESEND_API_KEY` in `.env.local` and in Vercel (Project → Settings → Environment Variables).
   - Optional: `CONTACT_FROM_EMAIL` from a domain verified in Resend. Without it, Resend's test sender only delivers to your own Resend account email.
   - `CONTACT_TO_EMAIL` defaults to safiafazal847@gmail.com.
   - Without a key, the form opens the visitor's mail app instead.
4. **Experience order:** freelance is listed first because it's ongoing. Say if you'd prefer strict start-date order.
5. **Hero demo content:** sample data in `src/data/hero-demo.ts`, labelled "sample data" in the window. Edit freely.

## How to …

- **Add a project:** copy one object in `src/data/projects.ts`, edit it, and pick a `preview` ("terminal" | "agents" | "dashboard" | "chat" | "pipeline").
- **Replace the photo:** overwrite `public/profile.png` and `public/profile-cutout.png` (transparent background, made with any background-removal tool). The original is used automatically if the cutout fails to load. Also update `src/assets/og-portrait.png` for the social preview.
- **Replace the CV:** drop the file at `public/cv.pdf`.
- **Run:** `npm install`, then `npm run dev` → http://localhost:3000. Use `npm run build && npm start` for production locally.
- **Deploy on Vercel:** push to GitHub and import the repo in Vercel. Add `RESEND_API_KEY` (plus optional `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL`), and `NEXT_PUBLIC_SITE_URL=https://your-domain` for correct OG and canonical URLs. Then deploy.

## Content and edit map

All text lives in `src/data/*.ts`:
- `site.ts`: name, hero, nav, socials, contact, SEO
- `about.ts`
- `services.ts`
- `skills.ts`
- `experience.ts`
- `projects.ts`
- `education.ts`
- `hero-demo.ts`
