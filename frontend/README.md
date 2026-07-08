# Studio Dashboard — React (Vite) version

This is a plain React (Vite) conversion of the original Next.js v0 "Studio
dashboard" project. No Next.js, no server components, no `next/font` /
`next/image` — just React + Vite + Tailwind CSS.

## What changed vs. the Next.js version
- Next.js App Router → single-page Vite React app (`src/App.jsx`)
- `next/font/google` → Google Fonts `<link>` in `index.html`
- `@vercel/analytics` → removed (not needed outside Vercel/Next.js)
- `@base-ui/react` Button primitive → plain native `<button>` with the same
  `class-variance-authority` styling
- Tailwind v4 (`@import "tailwindcss"`) → Tailwind v3 config
  (`tailwind.config.js` + `@tailwind` directives), same design tokens/colors
- `.tsx` → `.jsx` (TypeScript types stripped, all logic/markup identical)

## Later changes
- **Login gate**: the dashboard chrome (sidebar, header, all pages) only
  renders once a user is authenticated. Until then, only the sign-in /
  create-account screen is shown — there is no separate route that skips it,
  since the whole app is a single page.
- **"Saved Video Vault" → "Template Library"**: browse ready-made video
  templates by category, search by keyword, sort, and page through results.
  "Use Prompt" drops the template's prompt straight into the composer.
- **"Account Access" nav item removed** (login now happens before the
  dashboard is ever shown) and replaced with **"Feedback & Support"** — a
  simple email + description form that shows a confirmation toast on submit.

## Getting started

```bash
npm install
npm run dev       # start local dev server (http://localhost:5173)
npm run build     # production build -> dist/
npm run preview   # preview the production build locally
```

## Project structure

```
src/
  main.jsx                 - React entry point
  App.jsx                  - Renders <StudioDashboard />
  index.css                - Tailwind directives + design tokens (CSS vars)
  lib/
    utils.js                - `cn()` classname helper
    studio.js                - Types-as-JS constants & helper functions
  components/
    ui/button.jsx              - Reusable button (cva variants)
    studio/
      studio-dashboard.jsx     - Top-level layout, state, and the login gate
      sidebar.jsx              - Left navigation + job history
      composer.jsx             - Prompt input + template/duration/language pills
      welcome-state.jsx        - Empty state with starter prompts
      job-response.jsx         - Status timeline + finished video card
      template-library-page.jsx - Browsable template grid (search/category/sort/pagination)
      about-page.jsx           - "How PromptMotion Works" pipeline explainer
      account-page.jsx         - Sign in / create account form (the login gate)
      feedback-page.jsx        - Feedback & Support contact form
      toast.jsx                - Toast notification provider
public/                       - icons, placeholder images, sample poster
```

Everything runs entirely client-side with mock/sample data — there's no
backend. The "AI generation" flow just advances through fake status states
and plays a sample video when "complete". "Submit Feedback" just shows a
confirmation toast; wire it up to your own backend/email service when ready.
