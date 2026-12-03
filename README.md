# Sumayya Fazal Hussain — Portfolio

Single-page portfolio for a Full-Stack AI Developer & DevOps Engineer. Burgundy, cream and dusty-pink design built with Next.js 16, React 19, Tailwind CSS v4, Framer Motion, Lenis and React Three Fiber (drei).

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
- **Photo:** replace `public/profile.png` and `public/profile-cutout.png` (a transparent-background PNG of the same photo; the site falls back to `profile.png` if the cutout is missing). For the social preview, also replace `src/assets/og-portrait.png`.
- **CV:** "Download CV" serves `public/cv.pdf`; replace that file to update it.
- **Hero 3D on phones:** phones show `public/hero-sculpt.webp`, a still render of the desktop 3D objects. Re-capture it if you change the objects in `src/components/three/Scene3D.tsx`.

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new). The framework is detected automatically.
3. Add the environment variables above under Project → Settings → Environment Variables.
4. Deploy.

More detail is in `BUILD_NOTES.md`.
