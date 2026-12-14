# Abdalrahman Ahmad Hajjo's Portfolio [Link](https://abdalrahmanhajjo.netlify.app/)

> 🛠️ This portfolio is **full-stack and inline-editable** (WordPress-style on-page editing,
> no admin dashboard). For running the backend, database, auth, and editing, see **[SETUP.md](./SETUP.md)**.

📍 Tripoli, North Lebanon | 📧 [abdulrahman.a.hajjo@gmail.com](mailto:abdulrahman.a.hajjo@gmail.com) | 📞 [+961 76 536 462](tel:+96176536462)
🔗 [GitHub](https://github.com/abdalrahmanhajjo) | 🔗 [LinkedIn](https://www.linkedin.com/in/abdalrahmanhajjo/) | 📄 [CV](./public/cv.pdf)

## 💡 Professional Summary

AI Full-Stack Engineer specializing in production web applications and the AI features inside them, and equally
comfortable owning the interface, the API and the data layer behind the screens. Three years building and shipping
real products, from freelance client work to full-stack product development in an Agile team, including a live ledger
platform with 1,500+ customer accounts. Treats accuracy, testing and human oversight of AI as delivery requirements
rather than afterthoughts. Computer Science graduate of Beirut Arab University (CGPA 3.65/4.0), certified by Meta,
Microsoft and WordPress.

## ⚙ Technical Skills

- **AI & LLMs**: LLM APIs (Claude, Gemini, Ollama), vision pipelines, structured output, prompt engineering, human-in-the-loop review
- **Front-End**: HTML5, CSS3, JavaScript, TypeScript, React.js, Next.js (App Router), Vue 3, Tailwind CSS, shadcn/ui, Vite, responsive & cross-browser layout
- **UI & Design**: Design systems, component libraries, Figma-to-code, UI/UX principles, accessibility, motion & micro-interactions, web performance, technical SEO
- **State & Forms**: Zustand, Pinia, TanStack Query, React Hook Form, Zod validation, URL-driven state, loading & error state design
- **Back-End**: Node.js, Express.js, NestJS, REST API design, layered architecture (controllers, services, repositories), Python, FastAPI, Django, Django REST Framework, Flask, PHP
- **Integrations**: Stripe Checkout & webhooks, ImageKit CDN, Auth.js, AI APIs, Supabase, third-party REST APIs, webhook verification & idempotency
- **Databases**: PostgreSQL, Supabase, MongoDB, Mongoose, MySQL, SQLite, SQL & NoSQL schema design
- **Auth & Security**: JWT, refresh-token rotation, httpOnly cookies, Auth.js, RBAC, rate limiting, CORS, Helmet
- **Testing & CI/CD**: Vitest, Playwright (E2E), Jest, GitHub Actions, Docker, Vercel, Render
- **Tools & Practices**: Git, GitHub, Stripe, ImageKit, WordPress, Agile & Scrum, Clean Code, SOLID, technical documentation

## 💼 Professional Experience

### Full-Stack Web Development Intern — The Digital Hub UNRWA (May 2026 – Nov 2026)

- Built component-driven interfaces in React, Next.js and TypeScript against Node.js/Express REST APIs
- Implemented authentication and role-based authorization end to end, from protected routes to interface states
- Modeled and queried MySQL and MongoDB data layers, and integrated third-party AI APIs into product features
- Worked to Clean Code and SOLID in an Agile team, with code review, automated testing and CI/CD

### Web Developer & Trainer — NUWAT Association (Aug 2025 – Oct 2025)

- Optimized and maintained the organization's WordPress sites, improving page load speed and user-experience scores by 60%
- Trained non-technical staff to manage content, troubleshoot common issues and publish updates without developer support
- Delivered technical fixes and process changes that streamlined the team's day-to-day operations

### Freelance Web Developer — Self-Employed (June 2023 – Present)

- Translated Figma designs into pixel-accurate, responsive production builds across a range of client budgets and timelines
- Delivered 10+ client websites end to end — scoping, design implementation, launch and handover — with consistently positive client feedback

## 🎓 Education

### BSc in Computer Science — Beirut Arab University (Graduated May 2026)

- CGPA: 3.65 / 4.0
- Relevant coursework: Data Structures, Algorithms, Database Systems, Software Engineering, OOP, Operating Systems, Computer Networks

## 📜 Industry Certifications

- **Meta Front-End Developer Certificate (Jul – Aug 2025)** — Programming with JavaScript · HTML & CSS in Depth · Version Control Systems · Intro to Front-End Development
- **Microsoft 365 Fundamentals Specialization (Aug 2025)** — Word Expert · Excel Specialist · PowerPoint Pro
- **WordPress Development Certifications (Jul 2025)** — Full Website Development · Free Website Building
- **IC3 Digital Literacy Certification**

## 🛠 Selected Projects

### [Hajjo Home](https://hajjohome.vercel.app) | AI Ledger & Installment Platform

- Built an AI pipeline that reads handwritten notebook photos into JSON using Gemini, Claude or Ollama
- Checked every row with an automatic balance-chain validation and auto-repair, so only rows that fail go to human review
- Built the React 19 + Supabase app for a live shop, with atomic money saves and WhatsApp reminders

**Stack:** React 19, TypeScript, Vite, Tailwind 4, Supabase, PostgreSQL, Python, Gemini & Claude APIs, Vitest, Playwright

### [Sparkly](https://github.com/abdalrahmanhajjo/Sparkly) | Full-Stack Online Course Platform

- Implemented the entire interface in Vue 3 and Tailwind from the product design — landing page, catalog, curriculum accordion, sticky purchase panel, student dashboard and a full admin panel with a curriculum editor
- Structured the front end around reusable UI primitives, feature components, Pinia stores and shared composables for data fetching and page metadata, keeping view files thin as the product grew
- Made the catalog URL-driven and designed explicit loading, empty and error states — skeletons, a reconnect banner, views that refetch when the API returns — with a skip-to-content link and per-page SEO metadata
- Built the NestJS API behind it: auth, users, courses, mentors, enrolments, payments, uploads, blog and contact modules over MongoDB and Mongoose, guarded by JWT with explicit public opt-outs
- Integrated Stripe Checkout, granting paid access from a signature-verified idempotent webhook rather than the success page, and ImageKit for signed direct-to-CDN uploads with responsive delivery
- Published a shared Zod schema package validating both API and client forms, secured sessions with in-memory access tokens and rotating hashed httpOnly refresh cookies, and covered the system with 447 unit and 110 end-to-end tests in CI

**Stack:** Vue 3, TypeScript, Tailwind v4, Pinia, Vite, NestJS, MongoDB, Mongoose, Zod, Stripe, ImageKit, Vitest, Playwright, Docker

### [Boardly](https://billboard-hub.vercel.app) ([source](https://github.com/abdalrahmanhajjo/BillBoard-Hub)) | Billboard Marketplace & Operations Platform

- Built the public marketing site, inventory catalog and both role-specific dashboards in Next.js and React on a customized shadcn/ui component library, keeping a large screen count visually consistent
- Implemented the reservation, scheduling and creative-upload flows with React Hook Form against shared Zod contracts, surfacing field-level validation directly in the interface
- Built the server side in layers — thin App Router route handlers over domain services and repositories on MongoDB and Mongoose — with shared Zod contracts validating across the boundary
- Implemented the booking domain logic: reservation pricing, conflict detection against existing bookings, moderation and cancellation, plus non-overlapping playlist scheduling for digital screens
- Exposed public now-playing and impression-ingestion endpoints feeding an admin analytics and playback-preview view, with Auth.js role-based sessions and ImageKit uploads integrated throughout
- Delivered documented SEO work across the public pages and shipped to Vercel with linting, type-checking and tests in CI

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Auth.js 5, MongoDB, Mongoose, Zod, React Hook Form, ImageKit, Vitest, Playwright, Vercel

### [StoreFlow](https://github.com/abdalrahmanhajjo/StoreFlow-Mern-Stack) | Multi-Tenant SaaS Point-of-Sale Platform

- Owned the UI/UX design system and front-end architecture as one of three developers on a multi-tenant point-of-sale platform for small and medium retailers
- Established the shared visual language and component patterns the rest of the team built against, and delivered the conversion-oriented SaaS landing page
- Built the POS and store-management interfaces against a backend enforcing per-store data isolation and four-role access control, covering checkout, loyalty points and subscription-tier feature gating

**Stack:** React, Tailwind CSS, Node.js, Express.js, MongoDB, Mongoose, JWT with refresh-token rotation, Axios interceptors

### [Visit Tripoli](https://visit-tripoli.com) | Tourism Web & Mobile Platform

- Designed and built the React web client with Vite and React Router, using a reusable CSS theme-variable system so it matched the companion Flutter app's visual language exactly
- Delivered places, tours, events, categories, trips, authentication, profiles and detail pages from a single shared data model
- Built the Node.js/Express API on PostgreSQL/Supabase, prepared for production with environment validation, Helmet, CORS, rate limiting, health probes and connection pooling

**Stack:** Flutter, Dart, React.js, Vite, React Router, Node.js, Express.js, PostgreSQL, Supabase, JWT, bcrypt, REST APIs

## 🌍 Languages

- Arabic (Native)
- English (Professional Proficiency)

---

## 🔄 Keeping content in sync

Site copy lives in **`src/data/fallback.js`** — the single source of truth. It is bundled so the public site renders
fully even when the API is asleep, and it seeds the database.

```bash
npm run sync-seed   # regenerates server/src/seedData.js from src/data/fallback.js
```

Never edit `server/src/seedData.js` by hand: it is generated. Edit `fallback.js` (or edit the live site inline, which
writes to the database) instead. The CV those files are derived from is at `public/cv.pdf`.

The header nav (`NAV` in `src/components/Header.jsx`) and `footer.quickLinks` must list the same destinations in the
same order — `npm run audit:a11y` fails if they drift.

## 🖼 Adding real project screenshots

Sparkly, Boardly and StoreFlow currently show generated cover graphics. A real screenshot is worth far more to a
reviewer than a stylised placeholder — it is the single highest-value change left on this page.

1. Take a screenshot of the running app, ideally **1200×900** or any 4:3 crop (rows use `aspect-ratio: 4/3`, or 16:9
   below 780px, and cover-crop either way).
2. Save it to `public/images/` using the project slug: `sparkly.jpg`, `boardly.jpg`, `storeflow.jpg`.
3. Point the project at it in `src/data/fallback.js` — change `image: 'images/sparkly.svg'` to `'images/sparkly.jpg'`.
4. `npm run sync-seed`, or just edit the image inline on the live site, which writes straight to the database.

If a path is wrong or the file is not there yet, the row falls back to `images/project-placeholder.svg` rather than
showing a broken-image icon.

**Also worth adding when you have them:** `liveLink` for each of the three — they currently show only a Source link,
and a working demo is the fastest way for a reviewer to believe the write-up.

## 📊 How the stats are calculated

The stats band counts the real content rather than quoting round numbers. In `src/data/fallback.js`, a stat with a
`source` is computed at render time by `src/data/statSources.js`:

| Source | Counts |
|---|---|
| `projects` | entries in the projects array |
| `certifications` | every individual certificate across all issuers |
| `skills` | every named skill across all groups |
| `yearsExperience` | current year minus the earliest year in the experience list |

Add a project and the number moves on its own. Only `clientsCount` is hand-entered, because client work that never
appears on this page cannot be counted from it — that one is quoted from the CV and keeps its `+`.

## ♿ Accessibility checks

```bash
npm run audit:a11y          # wide screen
npm run audit:a11y:mobile   # same checks at 375px
```

Renders the app in jsdom with the API offline and audits the resulting DOM: heading order, accessible names, `alt`
text, form labels, landmarks, in-page anchor integrity, header/footer nav parity, disclosure state, and that every
derived stat equals what is actually on the page.

It also drives the phone menu end to end — opens it, checks focus moves in and is trapped, presses Escape, confirms
the scroll lock releases and focus returns to the button, then closes it by backdrop and by choosing a destination.
That wiring is what breaks silently; a menu that fails to open is obvious, one that strands keyboard focus is not.

It drives the Skills search the same way: types a query, checks the row count narrows, that the matched run is marked
and the live count announces it, that a query matching nothing shows an empty state with a way back, and that clearing
restores every row.

The mobile run reports a 375px viewport to `matchMedia`, so it also exercises the phone-only paths — the Skills
category tabs get the same treatment as the menu: tap a tab, arrow between them, Home/End, wraparound.

It finishes with source-level checks a rendered DOM cannot see:

- **Sticky header** — no ancestor of the header may set `overflow: hidden|auto|scroll`, because that makes the element
  a scroll container and silently cancels `position: sticky`. The declaration stays in the CSS and simply stops working.
- **Stats** — every source is checked against 13 malformed portfolios (`skills` as a string, `certifications` as an
  object, a null experience entry) to prove none of them throw. Sections are `Mixed` in Mongo, so those shapes are
  realistic edits, and a throw during render blanks the page rather than breaking a number.

The rendered run also asserts that every counter settles on its real value with IntersectionObserver stubbed dead —
the condition that previously left the band showing zeros for good.

See **[UX-AUDIT.md](./UX-AUDIT.md)** for the full audit, findings table and remaining risks.
