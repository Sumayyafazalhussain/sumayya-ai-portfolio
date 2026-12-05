# BUILD NOTES: Carbon / Flame

Status: `npm run build`, `npx tsc --noEmit` and `npx eslint src` pass with zero errors.

## Colour system

| Token | Hex | Use |
|---|---|---|
| Carbon | `#171819` | Main background (`carbon-2` `#0F1011` for nav, footer, deep surfaces) |
| Graphite | `#343536` | Cards and panels (`graphite-2` `#1F2021` for alternate section backgrounds) |
| Stone | `#6B6259` | Hairlines and dividers only, never readable text |
| Flame | `#D84D27` | Primary buttons, active states, glows, 3D rim light, the drawn label lines |
| Tangerine | `#F18A45` | Accent words, small accent text, hovers, links |
| Pearl | `#F5EDE1` | Headings, main text, the logo |
| Pearl dim | `#D4CDC3` | Secondary text (Pearl at 85% on Carbon) |

WCAG AA, measured on rendered pixels: Pearl/Carbon 16.0, Pearl dim/Carbon 12.0, Tangerine/Carbon 7.2, Pearl dim/Graphite 7.8, Tangerine/Graphite 5.0, Carbon label/Flame button 4.5 (bold labels), Carbon/Tangerine 7.2.

## Typography (three families, next/font, `display: swap`)

- **Geist**: headings (600–700, leading 1.0–1.1, -0.02 to -0.045em) and body (17–18px, 1.6, at most 65ch).
- **Instrument Serif italic**: one accent word per heading, in Tangerine (hero: Flame → Tangerine gradient).
- **Geist Mono** (500): labels, 12.5px, uppercase, 0.12em.
- Fluid scale (`.t-hero`, `.t-display`, `.t-section`, `.t-title`, `.t-lead`, `.t-body` in `globals.css`): hero name 48→112px, hero headline 40→72px, section titles 44→64px, card titles 20→24px. Readable text is never below 15px.
- Every section opens the same way: `02 — SERVICES` label with a Flame line drawing beside it, a large headline with one serif accent, then body text.

## Motion system

- One curve (`--ease-silk`, expo out `cubic-bezier(0.16, 1, 0.3, 1)`) and one duration family (`--dur-fast` 0.3s, `--dur-base` 0.6s, `--dur-slow` 0.9s, `--dur-slower` 1.2s), shared by CSS reveals, Framer Motion and the navbar.
- Intro (about 1.5s): minimal SF preloader, navbar fades down, hero words rise from masks, the rest fades up, the laptop eases in with a slight turn and starts typing.
- Hero: the laptop tilts toward the pointer; the hero content drifts up and fades a little (never below 55%) as you scroll away.
- Headings rise word by word from masks; About fills word by word with colour as you scroll; counters count up once and sharpen from a soft blur.
- Experience: the timeline draws in Flame as you scroll, and each dot pops and pulses once when reached.
- Skills: marquees lift gently with scroll speed; pills lift with a soft Flame glow.
- Cards (`.card`, `.card-lift`): Graphite, 1px hairline, inner highlight, slight lift with a Flame border glow on hover.
- Coffee mug (`MugTraveller`, `MugScene`): one small fixed canvas positioned by ScrollTrigger and Lenis. It rests in empty boxes reserved in About, Services, Experience, Projects and Contact, and settles with a tiny bounce. It pauses off-screen and when the tab is hidden. Phones, tablets and reduced motion show the static SVG mug in About only.
- Lenis is tuned calm (`lerp 0.12`). Reduced motion: content appears instantly, with no movement and no 3D.

## Navbar

"SF Sumayya" on the left, centred links without numbers, and a Flame underline that slides to the active section. A glass bar (Carbon, blur, Graphite hairline) fades in after scrolling. The navbar hides on scroll down and shows on scroll up. Mobile: a full-screen menu with large links that rise in a short stagger.

## What I need from you

1. **Projects:** replace the placeholder titles, descriptions, years and tags in `src/data/projects.ts`, set each `liveUrl`, and optionally add `image` screenshots.
2. **Resend:** set `RESEND_API_KEY` (and `CONTACT_FROM_EMAIL` on a verified domain) in Vercel → Project → Settings → Environment Variables.
