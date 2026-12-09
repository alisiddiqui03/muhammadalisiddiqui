# M Ali Siddiqui | Portfolio

A single page portfolio for **M Ali Siddiqui**, Full Stack Developer &
UI/UX Designer — mobile apps, web experiences and e-commerce stores.
Next.js App Router, TypeScript, Tailwind v4, Motion.

All content was transcribed from an audit of his previous portfolio
(`portfolio-migration-data/` at the workspace root). Nothing on this site is
invented; where the audit had no data, the field is hidden rather than guessed.

---

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint
```

Node 20+ recommended.

---

## Where things live

| What | Where |
|---|---|
| Name, role, email, socials, nav, facts, specialties, tools, portrait slot | `lib/site.ts` |
| Projects (single source of truth) | `data/projects.ts` |
| Which projects each surface shows (orbit, hero pins, process) | `data/portfolio.ts` |
| Experience | `data/experience.ts` → `components/sections/Experience.tsx` |
| Skills section words | `components/sections/Services.tsx` (`AREAS`) |
| FAQ | `data/faq.ts` |
| Process phases | `data/process.ts` |
| Testimonials (intentionally empty, unused) | `data/testimonials.ts` |
| Design tokens & type scale | `app/globals.css` |
| Motion language | `lib/motion.ts` |
| Page composition | `app/page.tsx` |
| Project screenshots | `public/portfolio/` |
| Portrait slot | `public/profile/` (see its README) |
| Share image | `public/og.png` (1200×630) |

---

## Adding a project

Append one object to `projects` in `data/projects.ts`:

```ts
{
  slug: "acme",
  name: "Acme App",
  category: "Mobile App",
  summary: "One line, shown in the viewer.",
  description: "A short paragraph.",
  features: ["…"],
  tech: ["Flutter", "Firebase"],
  links: { live: "https://acme.com/", playStore: "…", appStore: "…", github: "…" },
  desktopImage: "/portfolio/acme-desktop.webp",  // 16:10
  fullImage: "/portfolio/acme-full.webp",        // tall, scrolls in the viewer
  mobileImage: "/portfolio/acme-mobile.webp",    // optional, real phone capture
  cursorTheme: "light",                          // "dark" if the capture is dark
  featured: false,
}
```

- No screenshots? Leave the image fields out. The project stays in the archive,
  stays out of the image-led surfaces, and the viewer shows "Preview unavailable".
- No links? Use `links: {}` and the link buttons are hidden.
- The viewer's main button uses the best link available (live → Play Store →
  App Store → GitHub); any other links appear beside it as secondary buttons.

### Screenshots

The current files were built from his original captures. Each `-desktop.webp`
is a 16:10 crop that is never upscaled, and each `-full.webp` stacks both
original screenshots uncropped. MD Scents and the travel app are phone
captures, as is VendrVille, so their card is a board of screens side by side
and their `-mobile.webp` stacks the screens for the viewer's Mobile mode. The
supplied originals are kept in `portfolio-migration-data/assets/<slug>/`.

### Responsive showcase

The "Looks good here. And here. And here." section shows **one** project at
three real widths. It stays hidden until `responsiveShowcase` in
`data/projects.ts` is filled with desktop (1440×900), tablet (834×1112) and
phone (390×844) captures of the same build.

---

## Contact form / email

The enquiry and website-review forms validate on the client **and** on the
server (`app/api/enquiry/route.ts`). Without credentials the API returns `503`
and the UI says so plainly, pointing visitors to his email instead. **It never
claims a message was sent when it wasn't.**

To enable delivery, copy `.env.example` to `.env.local` and fill it in:

```bash
RESEND_API_KEY=re_xxx
ENQUIRY_FROM_EMAIL=website@yourverifieddomain.com   # verified sender
ENQUIRY_TO_EMAIL=ali.siddiqui0324@gmail.com         # server-side only
```

---

## Analytics

Nothing loads unless the variable is set:

```bash
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=000000000000000
NEXT_PUBLIC_LINKEDIN_PARTNER_ID=0000000
```

---

## Theme notes

All tokens are in the `@theme` block at the top of `app/globals.css`.

1. Element resets live inside `@layer base` and component classes inside
   `@layer components`. **Unlayered CSS outranks every Tailwind utility.**
2. `--color-accent` only reaches 3:1 on ink. Use `--color-accent-soft` for small
   accent text on dark surfaces.

---

## Motion & accessibility

- One shared easing/duration system in `lib/motion.ts`.
- `prefers-reduced-motion` disables Lenis, parallax, magnetic buttons, marquees
  and text reveals.
- Modals trap focus, close on Escape, lock body scroll and restore focus.

---

## Still needed before going live

- **Portrait.** Three cut-out figures plus `portrait.hasPortrait = true` in
  `lib/site.ts`. Until then each slot shows a monogram card.
- **LinkedIn.** `siteConfig.social.linkedin` is `null`, so it is hidden.
- **Tech stack for Quantiva HQ** (not stated yet; the viewer shows none).
- **`NEXT_PUBLIC_SITE_URL`.** Unset. His old site declared
  `https://alisiddiqui.dev`, but that is unconfirmed.
- **Email delivery env vars** (see above).
- **Responsive showcase captures** (see above).

---

## House style

No dash characters (em dash, en dash or hyphen) in anything a visitor reads:
copy, titles or metadata. Use commas, colons, "to" or " | " instead.
