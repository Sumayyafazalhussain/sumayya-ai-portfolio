# Sumayya Fazal Hussain — Portfolio

Single-page portfolio for a Full-Stack AI Developer & DevOps Engineer. Dark Carbon / Flame art direction (carbon, graphite, pearl text, flame and tangerine accents) built with Next.js 16, React 19, Tailwind CSS v4, GSAP + ScrollTrigger, Framer Motion, Lenis and React Three Fiber (drei).

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

For a production build: `npm run build && npm start`

## Environment variables

Copy `.env.example` to `.env.local`. It is git-ignored, so never commit it.

| Variable | Required | Purpose |
|---|---|---|
| `RESEND_API_KEY` | For the contact form | Sends inquiries via [Resend](https://resend.com). Without it, the form falls back to the visitor's mail app. |
| `CONTACT_TO_EMAIL` | No | Inbox that receives inquiries. Defaults to the email in `src/data/site.ts`. |
| `CONTACT_FROM_EMAIL` | No | Sender on a domain verified in Resend, e.g. `Portfolio <hello@yourdomain.com>`. |
| `NEXT_PUBLIC_SITE_URL` | No | Production URL, used for OG and canonical links. |

## Editing content

All text lives in `src/data/*.ts`: `site`, `about`, `services`, `skills`, `experience`, `projects` and `education`.

- **Add a project:** copy an entry in `src/data/projects.ts`, set `liveUrl` to the live link (the "View Live" button stays hidden while it's empty) and pick a `cover` artwork.
- **Logo:** the "SF" lettermark lives in `src/lib/sf.ts` (navbar, footer, preloader, favicon and social preview all draw from it). The site uses no photograph.
- **CV:** "Download CV" serves `public/cv.pdf`; replace that file to update it.
- **Hero 3D on phones:** phones, tablets and reduced motion show `src/components/three/LaptopStatic.tsx`, an SVG drawing of the same laptop and notebook. The code on the laptop screen is in `src/components/three/Scene3D.tsx` (`CODE`); keep the two in step if you change it.
- **Project screenshots:** set the optional `image` field in `src/data/projects.ts` (file in `public/projects/`) to replace the abstract cover.

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new). The framework is detected automatically.
3. Add the environment variables above under Project → Settings → Environment Variables.
4. Deploy.

More detail is in `BUILD_NOTES.md`.
