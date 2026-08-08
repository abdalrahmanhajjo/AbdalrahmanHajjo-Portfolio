// Bundled default content used when the API is unreachable (e.g. backend asleep
// on a free tier, or local dev without a server). Keeps the public site fully
// rendered and graceful. The live database is the source of truth when online.
//
// Content here is derived from the CV (AbdalrahmanHajjo-CV.pdf, public/cv.pdf).
// Nothing is invented: every bullet, date, stack line and certification below
// appears on the CV. Keep the two in sync when either changes.

const fallbackPortfolio = {
  // ── Who you are ──────────────────────────────────────────────────────────
  // Single source of truth for identity. Other sections read from here rather
  // than repeating the name, role, or resume URL.
  profile: {
    name: 'Abdalrahman Hajjo',
    role: 'Full-Stack Web Developer',
    tagline:
      'I build responsive interfaces, REST APIs, and the databases behind them — from first sketch through to deployment.',
    location: 'Tripoli, North Lebanon',
    availability: 'Open to full-time roles and freelance work',
    remote: 'Remote or hybrid',
    email: 'abedhajjo57@gmail.com',
    phone: '+961 76 536 462',
    resumeUrl: '/cv.pdf',
    github: 'https://github.com/abdalrahmanhajjo',
    linkedin: 'https://www.linkedin.com/in/abdalrahman-hajjo-176888309/',

    // The headline stack, curated and ordered by how central each item is to
    // the work. The hero used to print the *category* names here ("UI &
    // Design", "State & Forms") under a heading that said "Stack", which told
    // a reviewer nothing about what is actually used. Eight is the most a
    // person reliably takes in at a glance; the full list lives in Skills.
    stack: [
      'React',
      'Next.js',
      'Vue 3',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'NestJS',
      'MongoDB',
    ],
  },

  // ── Experience ───────────────────────────────────────────────────────────
  // Straight from the CV. Every optional field (summary, highlights, tech)
  // renders only when non-empty, so nothing ships as a visible placeholder.
  experience: [
    {
      role: 'Full-Stack Web Development Intern',
      org: 'Digital Hub UNRWA',
      type: 'Internship',
      location: 'Lebanon',
      start: 'May 2026',
      end: 'Present',
      summary:
        'Building component-driven interfaces and the REST APIs behind them inside an Agile/Scrum team, working to Clean Code and SOLID principles.',
      highlights: [
        'Build responsive, component-driven interfaces in React, Next.js and TypeScript, and integrate them with the Node.js/Express REST APIs behind them.',
        'Implement authentication and role-based authorization end to end, from protected routes through to the corresponding interface states.',
        'Model and query SQL and NoSQL data layers — MySQL, MongoDB and Mongoose — to support the features being built.',
        'Work to Clean Code and SOLID principles in an Agile/Scrum team, with Git/GitHub code review, automated testing, CI/CD and written documentation.',
        'Integrate third-party AI APIs into application features and apply prompt engineering to shape their output.',
      ],
      tech: [
        'React',
        'Next.js',
        'TypeScript',
        'Node.js',
        'Express.js',
        'MySQL',
        'MongoDB',
        'Mongoose',
        'Git',
        'CI/CD',
      ],
    },
    {
      role: 'Web Developer & Trainer',
      org: 'Nuwat Association',
      type: 'Part-time',
      location: 'Tripoli, Lebanon',
      start: 'Aug 2025',
      end: 'Oct 2025',
      summary:
        'Maintained the organisation’s web presence and handed day-to-day content ownership back to the team.',
      highlights: [
        'Optimized and maintained the organization’s WordPress sites, improving page load speed and user-experience scores by 60%.',
        'Trained non-technical staff to manage content, troubleshoot common issues and publish updates without developer support.',
        'Delivered technical fixes and process changes that streamlined the team’s day-to-day operations.',
      ],
      tech: ['WordPress', 'PHP', 'Web Performance', 'Technical SEO'],
    },
    {
      role: 'Freelance Web Developer',
      org: 'Self-employed',
      type: 'Freelance',
      location: 'Remote',
      start: '2023',
      end: 'Present',
      summary:
        'Client work end to end — scoping, design implementation, launch and handover.',
      highlights: [
        'Translated Figma designs into pixel-accurate, responsive production builds across a range of client budgets and timelines.',
        'Delivered 10+ client websites end to end — scoping, design implementation, launch and handover — with consistently positive client feedback.',
      ],
      tech: ['React', 'JavaScript', 'Tailwind CSS', 'Node.js', 'WordPress', 'Figma-to-Code'],
    },
  ],

  // ── Education ────────────────────────────────────────────────────────────
  education: [
    {
      degree: 'BSc in Computer Science',
      org: 'Beirut Arab University',
      location: 'Tripoli, Lebanon',
      start: '2022',
      end: 'May 2026',
      summary: 'Graduated May 2026 with a CGPA of 3.65 / 4.0.',
      coursework: [
        'Data Structures',
        'Algorithms',
        'Database Systems',
        'Software Engineering',
        'OOP',
        'Operating Systems',
        'Computer Networks',
      ],
    },
  ],

  // Only the three fields the Hero actually renders.
  //
  // This block used to carry ten more — `headlineTop`, `headlineBottom`,
  // `kicker`, `taglineLead`, `builds`, `badge`, `buttons`, `name` — left over
  // from an earlier hero design. Nothing read them, so editing them in the
  // inline editor changed nothing on screen and silently persisted dead data.
  // Identity now lives in `profile`; the hero reads from there.
  hero: {
    subtitle:
      'Computer Science graduate building web products end to end — the interface a person actually touches, and the API and data model behind it.',
    image: 'images/me-cutout.webp',
    social: [
      { label: 'GitHub', href: 'https://github.com/abdalrahmanhajjo', icon: 'FaGithub' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/abdalrahman-hajjo-176888309/', icon: 'FaLinkedin' },
      { label: 'Email', href: 'mailto:abedhajjo57@gmail.com', icon: 'FaEnvelope' },
    ],
  },

  about: {
    title: 'About Me',
    cvLabel: 'Download CV',
    cvLink: '/cv.pdf',
    paragraphs: [
      'A full-stack developer based in Tripoli, Lebanon, working across the stack with a focus on front-end architecture, design systems and user interface engineering.',
      'I graduated in Computer Science from Beirut Arab University with a CGPA of 3.65 / 4.0, and I’m currently completing a full-stack development internship at Digital Hub UNRWA. I’m certified by Meta, Microsoft and WordPress.',
      'I translate designs into responsive, accessible interfaces and structure component libraries, application state and data fetching so a codebase stays workable as it grows — while equally comfortable building the REST APIs, data models and third-party integrations behind them.',
      'Performance, accessibility and search visibility are delivery requirements in how I work, not afterthoughts bolted on at the end.',
    ],
  },

  // ── Skills ───────────────────────────────────────────────────────────────
  // Grouped the way a technical reviewer reads a stack, mirroring the CV's own
  // groupings. `evidence` names something on this page that demonstrates the
  // skill — a project in Selected work, or a role in Experience. Skills with
  // `evidence: null` render as a plain row, never with a fabricated reference.
  // No percentage bars — a self-assigned "React 95%" tells a reviewer nothing.
  skills: [
    {
      title: 'Front-End',
      categoryIcon: 'FaReact',
      description: 'Component architecture, state, and responsive layout',
      skills: [
        { name: 'React', icon: 'FaReact', evidence: 'Boardly' },
        { name: 'Next.js (App Router)', icon: 'SiNextdotjs', evidence: 'Boardly' },
        { name: 'Vue 3', icon: 'SiVuedotjs', evidence: 'Sparkly' },
        { name: 'TypeScript', icon: 'SiTypescript', evidence: 'Sparkly' },
        { name: 'JavaScript (ES6+)', icon: 'SiJavascript', evidence: 'Visit Tripoli' },
        { name: 'Tailwind CSS', icon: 'SiTailwindcss', evidence: 'Sparkly' },
        { name: 'shadcn/ui', icon: 'SiShadcnui', evidence: 'Boardly' },
        { name: 'Vite', icon: 'SiVite', evidence: 'Visit Tripoli' },
      ],
    },
    {
      title: 'UI & Design',
      categoryIcon: 'FaPalette',
      description: 'Design systems, accessibility, performance, and SEO',
      skills: [
        { name: 'Design systems', icon: 'FaPalette', evidence: 'StoreFlow' },
        { name: 'Component libraries', icon: 'FaPenNib', evidence: 'Boardly' },
        { name: 'Figma-to-code', icon: 'FaFigma', evidence: 'Freelance work' },
        { name: 'Accessibility', icon: 'FaCheckCircle', evidence: 'Sparkly' },
        { name: 'Motion & micro-interactions', icon: 'SiFramer', evidence: 'This portfolio' },
        { name: 'Web performance', icon: 'FaChartLine', evidence: 'Nuwat Association' },
        { name: 'Technical SEO', icon: 'FaGlobe', evidence: 'Boardly' },
      ],
    },
    {
      title: 'State & Forms',
      categoryIcon: 'SiRedux',
      description: 'Client state, data fetching, validation, and error states',
      skills: [
        { name: 'Zustand', icon: 'SiRedux', evidence: null },
        { name: 'Pinia', icon: 'SiVuedotjs', evidence: 'Sparkly' },
        { name: 'TanStack Query', icon: 'FaExchangeAlt', evidence: null },
        { name: 'React Hook Form', icon: 'FaReact', evidence: 'Boardly' },
        { name: 'Zod validation', icon: 'SiZod', evidence: 'Sparkly' },
        { name: 'URL-driven state', icon: 'FaLink', evidence: 'Sparkly' },
        { name: 'Loading & error state design', icon: 'FaBug', evidence: 'Sparkly' },
      ],
    },
    {
      title: 'Back-End',
      categoryIcon: 'FaNodeJs',
      description: 'Servers, REST design, and layered application logic',
      skills: [
        { name: 'Node.js', icon: 'FaNodeJs', evidence: 'Ghafour Ice Cream' },
        { name: 'Express.js', icon: 'SiExpress', evidence: 'Visit Tripoli' },
        { name: 'NestJS', icon: 'SiNestjs', evidence: 'Sparkly' },
        { name: 'REST API design', icon: 'FaExchangeAlt', evidence: 'Visit Tripoli' },
        { name: 'Layered architecture', icon: 'FaServer', evidence: 'Boardly' },
        { name: 'Python (FastAPI, Django, Flask)', icon: 'FaPython', evidence: 'SportBootsPro' },
        { name: 'PHP', icon: 'FaPhp', evidence: 'Children Album' },
      ],
    },
    {
      title: 'Databases',
      categoryIcon: 'SiMongodb',
      description: 'Schema design, queries, and data modelling',
      skills: [
        { name: 'MongoDB', icon: 'SiMongodb', evidence: 'Sparkly' },
        { name: 'Mongoose', icon: 'SiMongodb', evidence: 'Boardly' },
        { name: 'PostgreSQL', icon: 'SiPostgresql', evidence: 'Visit Tripoli' },
        { name: 'Supabase', icon: 'SiSupabase', evidence: 'Visit Tripoli' },
        { name: 'MySQL', icon: 'SiMysql', evidence: 'SportBootsPro' },
        { name: 'SQLite', icon: 'SiSqlite', evidence: null },
      ],
    },
    {
      title: 'Auth & Security',
      categoryIcon: 'FaLock',
      description: 'Sessions, tokens, roles, and hardening',
      skills: [
        { name: 'JWT', icon: 'SiJsonwebtokens', evidence: 'Visit Tripoli' },
        { name: 'Refresh-token rotation', icon: 'FaLock', evidence: 'StoreFlow' },
        { name: 'httpOnly cookies', icon: 'FaShieldAlt', evidence: 'Sparkly' },
        { name: 'Auth.js', icon: 'SiAuth0', evidence: 'Boardly' },
        { name: 'Role-based access control', icon: 'FaUserTie', evidence: 'StoreFlow' },
        { name: 'Rate limiting, CORS, Helmet', icon: 'FaShieldAlt', evidence: 'Visit Tripoli' },
      ],
    },
    {
      title: 'Integrations',
      categoryIcon: 'FaExchangeAlt',
      description: 'Payments, media, and third-party APIs',
      skills: [
        { name: 'Stripe Checkout & webhooks', icon: 'SiStripe', evidence: 'Sparkly' },
        { name: 'Webhook verification & idempotency', icon: 'FaShieldAlt', evidence: 'Sparkly' },
        { name: 'ImageKit CDN', icon: 'FaCloud', evidence: 'Boardly' },
        { name: 'AI APIs & prompt engineering', icon: 'FaMagic', evidence: 'Digital Hub UNRWA' },
        { name: 'Supabase', icon: 'SiSupabase', evidence: 'Visit Tripoli' },
      ],
    },
    {
      title: 'Testing, CI/CD & Tools',
      categoryIcon: 'FaTools',
      description: 'Automated tests, pipelines, and delivery',
      skills: [
        { name: 'Vitest', icon: 'SiVitest', evidence: 'Sparkly' },
        { name: 'Playwright (E2E)', icon: 'FaBug', evidence: 'Sparkly' },
        { name: 'Jest', icon: 'SiJest', evidence: null },
        { name: 'GitHub Actions', icon: 'SiGithubactions', evidence: 'Sparkly' },
        { name: 'Docker', icon: 'SiDocker', evidence: 'Sparkly' },
        { name: 'Git & GitHub', icon: 'FaGitAlt', evidence: 'Every project' },
        { name: 'Vercel', icon: 'SiVercel', evidence: 'Boardly' },
        { name: 'WordPress', icon: 'FaWordpress', evidence: 'Nuwat Association' },
      ],
    },
  ],

  // ── Stats ────────────────────────────────────────────────────────────────
  // A stat with a `source` is counted from the content of this file at render
  // time (see data/statSources.js), so the number on screen is always the
  // number of things actually on the page — a reader can scroll down and check
  // it. These were four hand-typed round numbers before, which is a claim
  // rather than a fact, and went stale the moment anything was added.
  //
  // `target` is only for figures the site genuinely cannot count. Client work
  // that never appears here is the one such case; it is quoted from the CV and
  // keeps its "+" because it is an honest approximation, not a count.
  stats: [
    { id: 'projectsCount', icon: 'FiLayers', source: 'projects', label: 'Projects on this page' },
    { id: 'certificationsCount', icon: 'FiAward', source: 'certifications', label: 'Certifications earned' },
    { id: 'skillsCount', icon: 'FiZap', source: 'skills', label: 'Technologies in the stack' },
    { id: 'experienceCount', icon: 'FiClock', source: 'yearsExperience', label: 'Years building for the web' },
    { id: 'clientsCount', icon: 'FiUsers', target: 10, suffix: '+', label: 'Client sites delivered' },
  ],

  certifications: [
    {
      title: 'Meta Front-End Developer',
      org: 'Meta · Jul – Aug 2025',
      items: [
        { name: 'Introduction to Front-End Development', link: 'https://coursera.org/verify/RAAEAFPMVHIB' },
        { name: 'Programming with JavaScript', link: 'https://coursera.org/verify/EK15N702H23' },
        { name: 'HTML and CSS in Depth', link: 'https://coursera.org/verify/Y5VU7GUNR8L3' },
        { name: 'Version Control', link: 'https://coursera.org/verify/MWQY8Q2GSGKB' },
      ],
    },
    {
      title: 'Microsoft 365 Fundamentals',
      org: 'Microsoft · Aug 2025',
      items: [
        { name: 'Microsoft 365 Fundamentals (Specialization)', link: 'https://coursera.org/verify/specialization/ZUFE1PARK2IQ' },
        { name: 'Work Smarter with Microsoft Word', link: 'https://coursera.org/verify/GMESU21RV1KX' },
        { name: 'Work Smarter with Microsoft Excel', link: 'https://coursera.org/verify/B4UTBTO886ML' },
        { name: 'Work Smarter with Microsoft PowerPoint', link: 'https://coursera.org/verify/KGHI5KKTQYZV' },
      ],
    },
    {
      title: 'WordPress & Digital Literacy',
      org: 'WordPress · Jul 2025',
      items: [
        { name: 'Build a Full Website using WordPress', link: 'https://coursera.org/verify/X7DW97GS835M' },
        { name: 'Build a Free Website with WordPress', link: 'https://coursera.org/verify/6BM1PW7YPW7J' },
        { name: 'IC3 Digital Literacy Certification', link: null },
      ],
    },
  ],

  contact: {
    shout: "Let's talk",
    subtitle: 'Have a project in mind, or a role to fill? Email is the fastest way to reach me — I reply within a day.',
    methods: [
      { icon: 'FaEnvelope', label: 'Email', value: 'abedhajjo57@gmail.com', href: 'mailto:abedhajjo57@gmail.com' },
      { icon: 'FaPhone', label: 'Phone', value: '+961 76 536 462', href: 'tel:+96176536462' },
      { icon: 'FaMapMarkerAlt', label: 'Location', value: 'Tripoli, North Lebanon', href: null },
    ],
    social: [
      { icon: 'FaGithub', label: 'GitHub', value: 'github.com/abdalrahmanhajjo', href: 'https://github.com/abdalrahmanhajjo' },
      { icon: 'FaLinkedinIn', label: 'LinkedIn', value: 'linkedin.com/in/abdalrahman-hajjo', href: 'https://linkedin.com/in/abdalrahman-hajjo-176888309' },
    ],
  },

  site: {
    brand: 'Abdalrahman Hajjo',
    workTitle: 'Featured work',
    credsTitle: 'Certifications',
    experienceTitle: 'Experience',
    educationTitle: 'Education',
    skillsTitle: 'Technical Expertise',
    // Says exactly what the right-hand column contains. The previous wording
    // promised "the project on this page", but several entries point at a role
    // in the Experience section instead — a small claim the reader can catch
    // you on, which is the worst kind.
    skillsSubtitle:
      'Grouped the way a reviewer reads a stack. Where a skill has been used in something on this page — a project or a role — that is named beside it.',
  },

  footer: {
    // Must mirror the NAV list in components/Header.jsx, in the same order —
    // two different menus for one page is a consistency failure the visitor
    // notices immediately.
    quickLinks: [
      { label: 'Home', href: '#home' },
      { label: 'About', href: '#about' },
      { label: 'Projects', href: '#work' },
      { label: 'Skills', href: '#skills' },
      { label: 'Experience', href: '#experience' },
      { label: 'Education', href: '#education' },
      { label: 'Certifications', href: '#credentials' },
      { label: 'Contact', href: '#contact' },
    ],
    social: [
      { icon: 'FaGithub', href: 'https://github.com/abdalrahmanhajjo', label: 'GitHub' },
      { icon: 'FaLinkedinIn', href: 'https://linkedin.com/in/abdalrahman-hajjo-176888309', label: 'LinkedIn' },
      { icon: 'FaEnvelope', href: 'mailto:abedhajjo57@gmail.com', label: 'Email' },
    ],
  },

  // ── Projects ─────────────────────────────────────────────────────────────
  // Order is the ranking. The section sorts featured entries ahead of the
  // rest and JavaScript's sort is stable, so within each group this array's
  // order is what a visitor sees — and the first row is the one that opens on
  // load. Visit Tripoli leads; the other three the CV leads with follow, then
  // earlier work in reverse-chronological order. `role`, `problem`,
  // `challenge` and `features` all render only when non-empty.
  projects: [
    {
      _id: 'seed-1',
      image: 'images/tripoli-explorer.jpg',
      title: 'Visit Tripoli',
      category: 'Web & Mobile',
      subtitle: 'Tourism web and mobile platform for Tripoli, Lebanon',
      description:
        'A tourism platform with a Flutter mobile app and a React web client sharing one data model and one production-hardened Node.js API on PostgreSQL/Supabase.',
      date: '2025',
      tech: ['Flutter', 'Dart', 'React.js', 'Vite', 'React Router', 'Node.js', 'Express.js', 'PostgreSQL', 'Supabase', 'JWT'],
      liveLink: 'https://visit-tripoli.com',
      codeLink: 'https://github.com/abdalrahmanhajjo',
      featured: true,
      status: 'Live',
      stack: {
        frontend: ['Flutter', 'Dart', 'React.js', 'Vite', 'React Router'],
        backend: ['Node.js', 'Express.js'],
        database: ['PostgreSQL', 'Supabase'],
        auth: ['JWT', 'bcrypt'],
        deployment: [],
      },
      role:
        'Designed and built the React web client and the Node.js/Express API behind both clients.',
      problem:
        'Tripoli’s places, tours and events were scattered across social posts and word of mouth, with nothing a visitor could plan a trip from.',
      challenge:
        'Keeping the web client visually identical to the companion Flutter app — solved with a reusable CSS theme-variable system mirroring the app’s design tokens.',
      features: [
        'React web client built with Vite and React Router, using a reusable CSS theme-variable system so it matched the Flutter app’s visual language exactly.',
        'Places, tours, events, categories, trips, authentication, profiles and detail pages delivered from a single shared data model.',
        'Node.js/Express API on PostgreSQL/Supabase, prepared for production with environment validation, Helmet, CORS, rate limiting, health probes and connection pooling.',
      ],
      order: 3,
    },
    {
      _id: 'seed-sparkly',
      image: 'images/sparkly.svg',
      title: 'Sparkly',
      category: 'Full-Stack Platform',
      subtitle: 'Full-stack online course platform',
      description:
        'An online course platform built end to end: a Vue 3 storefront, student dashboard and admin curriculum editor over a modular NestJS API, with Stripe Checkout granting paid access from a signature-verified webhook.',
      date: '2026',
      tech: ['Vue 3', 'TypeScript', 'Tailwind CSS v4', 'Pinia', 'NestJS', 'MongoDB', 'Zod', 'Stripe', 'Vitest', 'Playwright', 'Docker'],
      liveLink: null,
      codeLink: 'https://github.com/abdalrahmanhajjo/Sparkly',
      featured: true,
      status: 'Source available',
      stack: {
        frontend: ['Vue 3', 'TypeScript', 'Tailwind CSS v4', 'Pinia', 'Vite'],
        backend: ['NestJS'],
        database: ['MongoDB', 'Mongoose'],
        auth: ['JWT', 'Rotating hashed httpOnly refresh cookies'],
        deployment: ['Docker', 'GitHub Actions CI'],
      },
      role:
        'Sole developer — product design implementation, front-end architecture, NestJS API, payments and test suite.',
      problem:
        'Selling courses online needs more than a catalogue: enrolment has to be granted reliably at the moment money moves, and the admin has to be able to restructure a curriculum without a developer.',
      challenge:
        'Granting paid access from a signature-verified, idempotent Stripe webhook rather than the success page — so a closed tab, a retry or a replayed event never produces a wrong enrolment.',
      features: [
        'Landing page, catalog, curriculum accordion, sticky purchase panel, student dashboard and a full admin panel with a curriculum editor.',
        'Front end structured around reusable UI primitives, feature components, Pinia stores and shared composables for data fetching and page metadata, keeping view files thin.',
        'URL-driven catalog with explicit loading, empty and error states — skeletons, a reconnect banner, views that refetch when the API returns — plus a skip-to-content link and per-page SEO metadata.',
        'NestJS API covering auth, users, courses, mentors, enrolments, payments, uploads, blog and contact modules over MongoDB and Mongoose, guarded by JWT with explicit public opt-outs.',
        'ImageKit signed direct-to-CDN uploads with responsive delivery, and a shared Zod schema package validating both API and client forms.',
        '447 unit tests and 110 end-to-end tests running in CI.',
      ],
      order: 0,
    },
    {
      _id: 'seed-boardly',
      image: 'images/boardly.svg',
      title: 'Boardly',
      category: 'Marketplace & Operations',
      subtitle: 'Billboard marketplace and operations platform',
      description:
        'A billboard marketplace with a public marketing site, inventory catalog and two role-specific dashboards, backed by layered App Router services handling reservation pricing, conflict detection and playlist scheduling for digital screens.',
      date: '2026',
      tech: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'shadcn/ui', 'Auth.js 5', 'MongoDB', 'Zod', 'React Hook Form', 'Vercel'],
      liveLink: null,
      codeLink: 'https://github.com/abdalrahmanhajjo/BillBoard-Hub',
      featured: true,
      status: 'Source available',
      stack: {
        frontend: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'shadcn/ui'],
        backend: ['Next.js App Router route handlers', 'Domain services', 'Repositories'],
        database: ['MongoDB', 'Mongoose'],
        auth: ['Auth.js 5', 'Role-based sessions'],
        deployment: ['Vercel', 'CI with lint, type-check and tests'],
      },
      role:
        'Full-stack — public site, both dashboards, the customized shadcn/ui component library, and the layered server side.',
      problem:
        'Billboard owners and advertisers were coordinating reservations by hand, with no shared view of what was booked, what was playing, or what a slot should cost.',
      challenge:
        'The booking domain logic: reservation pricing, conflict detection against existing bookings, and non-overlapping playlist scheduling for digital screens.',
      features: [
        'Public marketing site, inventory catalog and both role-specific dashboards on a customized shadcn/ui component library, keeping a large screen count visually consistent.',
        'Reservation, scheduling and creative-upload flows built with React Hook Form against shared Zod contracts, surfacing field-level validation directly in the interface.',
        'Server side built in layers — thin App Router route handlers over domain services and repositories on MongoDB and Mongoose — with shared Zod contracts validating across the boundary.',
        'Moderation and cancellation flows alongside pricing and conflict detection.',
        'Public now-playing and impression-ingestion endpoints feeding an admin analytics and playback-preview view.',
        'Documented SEO work across the public pages, shipped to Vercel with linting, type-checking and tests in CI.',
      ],
      order: 1,
    },
    {
      _id: 'seed-storeflow',
      image: 'images/storeflow.svg',
      title: 'StoreFlow',
      category: 'SaaS Platform',
      subtitle: 'Multi-tenant SaaS point-of-sale platform',
      description:
        'A multi-tenant point-of-sale platform for small and medium retailers, with per-store data isolation, four-role access control, loyalty points and subscription-tier feature gating.',
      date: '2025',
      tech: ['React', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT', 'Axios'],
      liveLink: null,
      codeLink: 'https://github.com/abdalrahmanhajjo/StoreFlow-Mern-Stack',
      featured: true,
      status: 'Source available',
      stack: {
        frontend: ['React', 'Tailwind CSS'],
        backend: ['Node.js', 'Express.js'],
        database: ['MongoDB', 'Mongoose'],
        auth: ['JWT with refresh-token rotation', 'Axios interceptors', 'Four-role access control'],
        deployment: [],
      },
      role:
        'One of three developers — owned the UI/UX design system and front-end architecture.',
      problem:
        'Small retailers needed a point-of-sale they could subscribe to rather than install, which meant one codebase serving many stores without their data ever meeting.',
      challenge:
        'Establishing a shared visual language and component patterns the rest of the team could build against, while the backend enforced per-store data isolation underneath.',
      features: [
        'Shared visual language and component patterns the rest of the team built against.',
        'Conversion-oriented SaaS landing page.',
        'POS and store-management interfaces covering checkout, loyalty points and subscription-tier feature gating.',
        'Backend enforcing per-store data isolation and four-role access control.',
      ],
      order: 2,
    },
    {
      _id: 'seed-5',
      image: 'images/ghafour-logo.jpg',
      title: 'Ghafour Ice Cream',
      category: 'E-Commerce',
      subtitle: 'Full-stack ice cream shop web app',
      description:
        'A full-stack e-commerce web application for an ice cream shop, featuring a product catalog, ordering system, and admin dashboard, built with a React frontend, Node.js/Express backend, and MongoDB database.',
      date: '2025',
      tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
      liveLink: 'https://ghafour1919.netlify.app',
      codeLink: 'https://github.com/abdalrahmanhajjo/ghafour_icecream_demo',
      featured: false,
      status: 'Live',
      stack: {
        frontend: ['React.js'],
        backend: ['Node.js', 'Express.js'],
        database: ['MongoDB'],
        auth: [],
        deployment: ['Netlify'],
      },
      role: '',
      problem: '',
      challenge: '',
      features: [],
      order: 4,
    },
    {
      _id: 'seed-2',
      image: 'images/2.jpg',
      title: 'SportBootsPro',
      category: 'E-Commerce',
      subtitle: "Lebanon's premier sportswear marketplace",
      description:
        'A comprehensive e-commerce platform featuring secure payments, inventory management, and user-friendly shopping experience.',
      date: 'June 2024',
      tech: ['Flask', 'MySQL', 'JavaScript', 'Stripe API', 'Bootstrap'],
      liveLink: 'https://sportbootspro.42web.io/',
      codeLink: 'https://github.com/abdalrahmanhajjo/SportBootsPro',
      featured: false,
      status: 'Live',
      stack: {
        frontend: ['JavaScript', 'Bootstrap'],
        backend: ['Flask'],
        database: ['MySQL'],
        auth: [],
        deployment: [],
      },
      role: '',
      problem: '',
      challenge: '',
      features: [],
      order: 5,
    },
    {
      _id: 'seed-3',
      image: 'images/3.jpg',
      title: 'Children Album',
      category: 'Web App',
      subtitle: 'Digital platform for childhood memories',
      description:
        'A heartwarming platform for families to preserve and organize childhood memories with photo management.',
      date: 'May 2024',
      tech: ['PHP', 'MySQL', 'Tailwind CSS', 'TCPDF', 'JavaScript'],
      liveLink: 'https://children-album.great-site.net/children-album/',
      codeLink: 'https://github.com/abdalrahmanhajjo/Children-Album',
      featured: false,
      status: 'Live',
      stack: {
        frontend: ['Tailwind CSS', 'JavaScript'],
        backend: ['PHP'],
        database: ['MySQL'],
        auth: [],
        deployment: [],
      },
      role: '',
      problem: '',
      challenge: '',
      features: [],
      order: 6,
    },
    {
      _id: 'seed-4',
      image: 'images/41.png',
      title: 'FitSync',
      category: 'Mobile App',
      subtitle: 'Fitness tracking application',
      description:
        'A fitness mobile application that helps users track workouts, set goals, and monitor progress.',
      date: 'April 2024',
      tech: ['Flutter', 'Dart', 'Firebase', 'UI Design'],
      liveLink: null,
      codeLink: 'https://github.com/abdalrahmanhajjo/Fitsync',
      featured: false,
      status: 'Source available',
      stack: {
        frontend: ['Flutter', 'Dart', 'UI Design'],
        backend: [],
        database: ['Firebase'],
        auth: [],
        deployment: [],
      },
      role: '',
      problem: '',
      challenge: '',
      features: [],
      order: 7,
    },
  ],
};

export default fallbackPortfolio;
