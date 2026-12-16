// Canonical seed content for the database.
//
// GENERATED MIRROR — this file is the server-side copy of the bundled client
// content in ../../src/data/fallback.js, which is itself derived from the CV
// (public/cv.pdf). The two must stay identical so a visitor sees the same site
// whether the API is up or asleep. Regenerate with: npm run sync-seed (root).
//
// Editing the live site later overwrites this in the database; this is only the
// starting point.

export const profileSeed = {
  "name": "Abdalrahman Hajjo",
  "role": "AI Full-Stack Engineer",
  "tagline": "I build production web applications and the AI features inside them — the interface, the API and the data layer behind the screens.",
  "location": "Tripoli, North Lebanon",
  "availability": "Open to full-time roles and freelance work",
  "remote": "Remote or hybrid",
  "email": "abdulrahman.a.hajjo@gmail.com",
  "phone": "+961 76 536 462",
  "resumeUrl": "/cv.pdf",
  "github": "https://github.com/abdalrahmanhajjo",
  "linkedin": "https://www.linkedin.com/in/abdalrahmanhajjo/",
  "stack": [
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "PostgreSQL",
    "Supabase",
    "MongoDB",
    "LLM APIs"
  ]
};

export const heroSeed = {
  "subtitle": "AI full-stack engineer building production web applications end to end — the interface, the AI features inside it, and the API and data layer behind it.",
  "image": "images/me-cutout.webp",
  "social": [
    {
      "label": "GitHub",
      "href": "https://github.com/abdalrahmanhajjo",
      "icon": "FaGithub"
    },
    {
      "label": "LinkedIn",
      "href": "https://www.linkedin.com/in/abdalrahmanhajjo/",
      "icon": "FaLinkedin"
    },
    {
      "label": "Email",
      "href": "mailto:abdulrahman.a.hajjo@gmail.com",
      "icon": "FaEnvelope"
    }
  ]
};

export const aboutSeed = {
  "title": "About Me",
  "cvLabel": "Download CV",
  "cvLink": "/cv.pdf",
  "paragraphs": [
    "An AI full-stack engineer based in Tripoli, Lebanon, specializing in production web applications and the AI features inside them — and equally comfortable owning the interface, the API and the data layer behind the screens.",
    "Three years building and shipping real products, from freelance client work to full-stack product development in an Agile team — including a live ledger platform with 1,500+ customer accounts, where an AI pipeline reads handwritten notebooks into validated records.",
    "I graduated in Computer Science from Beirut Arab University with a CGPA of 3.65 / 4.0, completed a full-stack development internship at The Digital Hub UNRWA, and I’m certified by Meta, Microsoft and WordPress. I speak Arabic natively and English at a professional level.",
    "Accuracy, testing and human oversight of AI are delivery requirements in how I work — alongside performance, accessibility and search visibility — not afterthoughts bolted on at the end."
  ]
};

export const experienceSeed = [
  {
    "role": "Full-Stack Web Development Intern",
    "org": "The Digital Hub UNRWA",
    "type": "Internship",
    "location": "Lebanon",
    "start": "May 2026",
    "end": "Nov 2026",
    "summary": "Built component-driven interfaces and the REST APIs behind them inside an Agile team, working to Clean Code and SOLID principles.",
    "highlights": [
      "Built component-driven interfaces in React, Next.js and TypeScript against Node.js/Express REST APIs.",
      "Implemented authentication and role-based authorization end to end, from protected routes to interface states.",
      "Modeled and queried MySQL and MongoDB data layers, and integrated third-party AI APIs into product features.",
      "Worked to Clean Code and SOLID in an Agile team, with code review, automated testing and CI/CD."
    ],
    "tech": [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MySQL",
      "MongoDB",
      "AI APIs",
      "Git",
      "CI/CD"
    ]
  },
  {
    "role": "Web Developer & Trainer",
    "org": "NUWAT Association",
    "type": "Part-time",
    "location": "Tripoli, Lebanon",
    "start": "Aug 2025",
    "end": "Oct 2025",
    "summary": "Maintained the organisation’s web presence and handed day-to-day content ownership back to the team.",
    "highlights": [
      "Optimized and maintained the organization’s WordPress sites, improving page load speed and user-experience scores by 60%.",
      "Trained non-technical staff to manage content, troubleshoot common issues and publish updates without developer support.",
      "Delivered technical fixes and process changes that streamlined the team’s day-to-day operations."
    ],
    "tech": [
      "WordPress",
      "PHP",
      "Web Performance",
      "Technical SEO"
    ]
  },
  {
    "role": "Freelance Web Developer",
    "org": "Self-employed",
    "type": "Freelance",
    "location": "Remote",
    "start": "June 2023",
    "end": "Present",
    "summary": "Client work end to end — scoping, design implementation, launch and handover.",
    "highlights": [
      "Translated Figma designs into pixel-accurate, responsive production builds across a range of client budgets and timelines.",
      "Delivered 10+ client websites end to end — scoping, design implementation, launch and handover — with consistently positive client feedback."
    ],
    "tech": [
      "React",
      "JavaScript",
      "Tailwind CSS",
      "Node.js",
      "WordPress",
      "Figma-to-Code"
    ]
  }
];

export const educationSeed = [
  {
    "degree": "BSc in Computer Science",
    "org": "Beirut Arab University",
    "location": "Tripoli, Lebanon",
    "start": "2022",
    "end": "May 2026",
    "summary": "Graduated May 2026 with a CGPA of 3.65 / 4.0.",
    "coursework": [
      "Data Structures",
      "Algorithms",
      "Database Systems",
      "Software Engineering",
      "OOP",
      "Operating Systems",
      "Computer Networks"
    ]
  }
];

export const skillsSeed = [
  {
    "title": "AI & LLMs",
    "categoryIcon": "FaRobot",
    "description": "LLM features in production, with validation and human review",
    "skills": [
      {
        "name": "Claude API",
        "icon": "SiClaude",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Gemini API",
        "icon": "SiGooglegemini",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Ollama (local models)",
        "icon": "SiOllama",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Vision pipelines",
        "icon": "FaEye",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Structured output",
        "icon": "FaCheckCircle",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Prompt engineering",
        "icon": "FaMagic",
        "evidence": "The Digital Hub UNRWA"
      },
      {
        "name": "Human-in-the-loop review",
        "icon": "FaUserCheck",
        "evidence": "Hajjo Home"
      }
    ]
  },
  {
    "title": "Front-End",
    "categoryIcon": "FaReact",
    "description": "Component architecture, state, and responsive layout",
    "skills": [
      {
        "name": "React",
        "icon": "FaReact",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Next.js (App Router)",
        "icon": "SiNextdotjs",
        "evidence": "Boardly"
      },
      {
        "name": "Vue 3",
        "icon": "SiVuedotjs",
        "evidence": "Sparkly"
      },
      {
        "name": "TypeScript",
        "icon": "SiTypescript",
        "evidence": "Sparkly"
      },
      {
        "name": "JavaScript (ES6+)",
        "icon": "SiJavascript",
        "evidence": "Visit Tripoli"
      },
      {
        "name": "Tailwind CSS",
        "icon": "SiTailwindcss",
        "evidence": "Sparkly"
      },
      {
        "name": "shadcn/ui",
        "icon": "SiShadcnui",
        "evidence": "Boardly"
      },
      {
        "name": "Vite",
        "icon": "SiVite",
        "evidence": "Visit Tripoli"
      },
      {
        "name": "HTML5 & CSS3",
        "icon": "FaHtml5",
        "evidence": "Every project"
      }
    ]
  },
  {
    "title": "UI & Design",
    "categoryIcon": "FaPalette",
    "description": "Design systems, accessibility, performance, and SEO",
    "skills": [
      {
        "name": "Design systems",
        "icon": "FaPalette",
        "evidence": "StoreFlow"
      },
      {
        "name": "Component libraries",
        "icon": "FaPenNib",
        "evidence": "Boardly"
      },
      {
        "name": "Figma-to-code",
        "icon": "FaFigma",
        "evidence": "Freelance work"
      },
      {
        "name": "Accessibility",
        "icon": "FaCheckCircle",
        "evidence": "Sparkly"
      },
      {
        "name": "Motion & micro-interactions",
        "icon": "SiFramer",
        "evidence": "This portfolio"
      },
      {
        "name": "Web performance",
        "icon": "FaChartLine",
        "evidence": "NUWAT Association"
      },
      {
        "name": "Technical SEO",
        "icon": "FaGlobe",
        "evidence": "Boardly"
      }
    ]
  },
  {
    "title": "State & Forms",
    "categoryIcon": "SiRedux",
    "description": "Client state, data fetching, validation, and error states",
    "skills": [
      {
        "name": "Zustand",
        "icon": "SiRedux",
        "evidence": null
      },
      {
        "name": "Pinia",
        "icon": "SiVuedotjs",
        "evidence": "Sparkly"
      },
      {
        "name": "TanStack Query",
        "icon": "FaExchangeAlt",
        "evidence": null
      },
      {
        "name": "React Hook Form",
        "icon": "FaReact",
        "evidence": "Boardly"
      },
      {
        "name": "Zod validation",
        "icon": "SiZod",
        "evidence": "Sparkly"
      },
      {
        "name": "URL-driven state",
        "icon": "FaLink",
        "evidence": "Sparkly"
      },
      {
        "name": "Loading & error state design",
        "icon": "FaBug",
        "evidence": "Sparkly"
      }
    ]
  },
  {
    "title": "Back-End",
    "categoryIcon": "FaNodeJs",
    "description": "Servers, REST design, and layered application logic",
    "skills": [
      {
        "name": "Node.js",
        "icon": "FaNodeJs",
        "evidence": "Ghafour Ice Cream"
      },
      {
        "name": "Express.js",
        "icon": "SiExpress",
        "evidence": "Visit Tripoli"
      },
      {
        "name": "NestJS",
        "icon": "SiNestjs",
        "evidence": "Sparkly"
      },
      {
        "name": "REST API design",
        "icon": "FaExchangeAlt",
        "evidence": "Visit Tripoli"
      },
      {
        "name": "Layered architecture",
        "icon": "FaServer",
        "evidence": "Boardly"
      },
      {
        "name": "Python (FastAPI, Django, Flask)",
        "icon": "FaPython",
        "evidence": "Hajjo Home"
      },
      {
        "name": "PHP",
        "icon": "FaPhp",
        "evidence": "Children Album"
      }
    ]
  },
  {
    "title": "Databases",
    "categoryIcon": "SiMongodb",
    "description": "Schema design, queries, and data modelling",
    "skills": [
      {
        "name": "MongoDB",
        "icon": "SiMongodb",
        "evidence": "Sparkly"
      },
      {
        "name": "Mongoose",
        "icon": "SiMongodb",
        "evidence": "Boardly"
      },
      {
        "name": "PostgreSQL",
        "icon": "SiPostgresql",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Supabase",
        "icon": "SiSupabase",
        "evidence": "Hajjo Home"
      },
      {
        "name": "MySQL",
        "icon": "SiMysql",
        "evidence": "The Digital Hub UNRWA"
      },
      {
        "name": "SQLite",
        "icon": "SiSqlite",
        "evidence": null
      }
    ]
  },
  {
    "title": "Auth & Security",
    "categoryIcon": "FaLock",
    "description": "Sessions, tokens, roles, and hardening",
    "skills": [
      {
        "name": "JWT",
        "icon": "SiJsonwebtokens",
        "evidence": "Visit Tripoli"
      },
      {
        "name": "Refresh-token rotation",
        "icon": "FaLock",
        "evidence": "StoreFlow"
      },
      {
        "name": "httpOnly cookies",
        "icon": "FaShieldAlt",
        "evidence": "Sparkly"
      },
      {
        "name": "Auth.js",
        "icon": "SiAuth0",
        "evidence": "Boardly"
      },
      {
        "name": "Role-based access control",
        "icon": "FaUserTie",
        "evidence": "The Digital Hub UNRWA"
      },
      {
        "name": "Rate limiting, CORS, Helmet",
        "icon": "FaShieldAlt",
        "evidence": "Visit Tripoli"
      }
    ]
  },
  {
    "title": "Integrations",
    "categoryIcon": "FaExchangeAlt",
    "description": "Payments, messaging, media, and third-party APIs",
    "skills": [
      {
        "name": "Stripe Checkout & webhooks",
        "icon": "SiStripe",
        "evidence": "Sparkly"
      },
      {
        "name": "Webhook verification & idempotency",
        "icon": "FaShieldAlt",
        "evidence": "Sparkly"
      },
      {
        "name": "WhatsApp reminders",
        "icon": "FaWhatsapp",
        "evidence": "Hajjo Home"
      },
      {
        "name": "ImageKit CDN",
        "icon": "FaCloud",
        "evidence": "Boardly"
      },
      {
        "name": "Supabase",
        "icon": "SiSupabase",
        "evidence": "Visit Tripoli"
      }
    ]
  },
  {
    "title": "Testing, CI/CD & Tools",
    "categoryIcon": "FaTools",
    "description": "Automated tests, pipelines, and delivery",
    "skills": [
      {
        "name": "Vitest",
        "icon": "SiVitest",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Playwright (E2E)",
        "icon": "FaBug",
        "evidence": "Hajjo Home"
      },
      {
        "name": "Jest",
        "icon": "SiJest",
        "evidence": null
      },
      {
        "name": "GitHub Actions",
        "icon": "SiGithubactions",
        "evidence": "Sparkly"
      },
      {
        "name": "Docker",
        "icon": "SiDocker",
        "evidence": "Sparkly"
      },
      {
        "name": "Git & GitHub",
        "icon": "FaGitAlt",
        "evidence": "Every project"
      },
      {
        "name": "Vercel",
        "icon": "SiVercel",
        "evidence": "Boardly"
      },
      {
        "name": "Render",
        "icon": "SiRender",
        "evidence": null
      },
      {
        "name": "WordPress",
        "icon": "FaWordpress",
        "evidence": "NUWAT Association"
      }
    ]
  },
  {
    "title": "Practices",
    "categoryIcon": "FaProjectDiagram",
    "description": "How the work is organized and kept maintainable",
    "skills": [
      {
        "name": "Agile & Scrum",
        "icon": "FaUsers",
        "evidence": "The Digital Hub UNRWA"
      },
      {
        "name": "Clean Code & SOLID",
        "icon": "FaCode",
        "evidence": "The Digital Hub UNRWA"
      }
    ]
  }
];

export const statsSeed = [
  {
    "id": "projectsCount",
    "icon": "FiLayers",
    "source": "projects",
    "label": "Projects on this page"
  },
  {
    "id": "certificationsCount",
    "icon": "FiAward",
    "source": "certifications",
    "label": "Certifications earned"
  },
  {
    "id": "skillsCount",
    "icon": "FiZap",
    "source": "skills",
    "label": "Technologies in the stack"
  },
  {
    "id": "experienceCount",
    "icon": "FiClock",
    "source": "yearsExperience",
    "label": "Years building for the web"
  },
  {
    "id": "clientsCount",
    "icon": "FiUsers",
    "target": 10,
    "suffix": "+",
    "label": "Client sites delivered"
  }
];

export const certificationsSeed = [
  {
    "title": "Meta Front-End Developer",
    "org": "Meta · Jul – Aug 2025",
    "items": [
      {
        "name": "Introduction to Front-End Development",
        "link": "https://coursera.org/verify/RAAEAFPMVHIB"
      },
      {
        "name": "Programming with JavaScript",
        "link": "https://coursera.org/verify/EK15N702H23"
      },
      {
        "name": "HTML and CSS in Depth",
        "link": "https://coursera.org/verify/Y5VU7GUNR8L3"
      },
      {
        "name": "Version Control",
        "link": "https://coursera.org/verify/MWQY8Q2GSGKB"
      }
    ]
  },
  {
    "title": "Microsoft 365 Fundamentals",
    "org": "Microsoft · Aug 2025",
    "items": [
      {
        "name": "Microsoft 365 Fundamentals (Specialization)",
        "link": "https://coursera.org/verify/specialization/ZUFE1PARK2IQ"
      },
      {
        "name": "Work Smarter with Microsoft Word",
        "link": "https://coursera.org/verify/GMESU21RV1KX"
      },
      {
        "name": "Work Smarter with Microsoft Excel",
        "link": "https://coursera.org/verify/B4UTBTO886ML"
      },
      {
        "name": "Work Smarter with Microsoft PowerPoint",
        "link": "https://coursera.org/verify/KGHI5KKTQYZV"
      }
    ]
  },
  {
    "title": "WordPress & Digital Literacy",
    "org": "WordPress · Jul 2025",
    "items": [
      {
        "name": "Build a Full Website using WordPress",
        "link": "https://coursera.org/verify/X7DW97GS835M"
      },
      {
        "name": "Build a Free Website with WordPress",
        "link": "https://coursera.org/verify/6BM1PW7YPW7J"
      },
      {
        "name": "IC3 Digital Literacy Certification",
        "link": null
      }
    ]
  }
];

export const contactSeed = {
  "shout": "Let's talk",
  "subtitle": "Have a project in mind, or a role to fill? Email is the fastest way to reach me — I reply within a day.",
  "methods": [
    {
      "icon": "FaEnvelope",
      "label": "Email",
      "value": "abdulrahman.a.hajjo@gmail.com",
      "href": "mailto:abdulrahman.a.hajjo@gmail.com"
    },
    {
      "icon": "FaPhone",
      "label": "Phone",
      "value": "+961 76 536 462",
      "href": "tel:+96176536462"
    },
    {
      "icon": "FaMapMarkerAlt",
      "label": "Location",
      "value": "Tripoli, North Lebanon",
      "href": null
    }
  ],
  "social": [
    {
      "icon": "FaGithub",
      "label": "GitHub",
      "value": "github.com/abdalrahmanhajjo",
      "href": "https://github.com/abdalrahmanhajjo"
    },
    {
      "icon": "FaLinkedinIn",
      "label": "LinkedIn",
      "value": "linkedin.com/in/abdalrahmanhajjo",
      "href": "https://www.linkedin.com/in/abdalrahmanhajjo/"
    }
  ]
};

// Site-wide bits of copy that used to be hard-coded in the JSX (the brand/logo
// text and the section headers).
export const siteSeed = {
  "brand": "Abdalrahman Hajjo",
  "workTitle": "Featured work",
  "credsTitle": "Certifications",
  "experienceTitle": "Experience",
  "educationTitle": "Education",
  "skillsTitle": "Technical Expertise",
  "skillsSubtitle": "Grouped the way a reviewer reads a stack. Where a skill has been used in something on this page — a project or a role — that is named beside it."
};

export const footerSeed = {
  "quickLinks": [
    {
      "label": "Home",
      "href": "#home"
    },
    {
      "label": "About",
      "href": "#about"
    },
    {
      "label": "Projects",
      "href": "#work"
    },
    {
      "label": "Skills",
      "href": "#skills"
    },
    {
      "label": "Experience",
      "href": "#experience"
    },
    {
      "label": "Education",
      "href": "#education"
    },
    {
      "label": "Certifications",
      "href": "#credentials"
    },
    {
      "label": "Contact",
      "href": "#contact"
    }
  ],
  "social": [
    {
      "icon": "FaGithub",
      "href": "https://github.com/abdalrahmanhajjo",
      "label": "GitHub"
    },
    {
      "icon": "FaLinkedinIn",
      "href": "https://www.linkedin.com/in/abdalrahmanhajjo/",
      "label": "LinkedIn"
    },
    {
      "icon": "FaEnvelope",
      "href": "mailto:abdulrahman.a.hajjo@gmail.com",
      "label": "Email"
    }
  ]
};

// Seeded projects. The `_id` field is dropped here — Mongo assigns its own.
export const projectsSeed = [
  {
    "image": "images/hajjo-home.webp",
    "title": "Hajjo Home",
    "category": "AI & Fintech",
    "subtitle": "AI ledger and installment platform",
    "description": "A ledger and installment platform running a live shop with 1,500+ customer accounts, with an AI pipeline that turns photos of handwritten notebooks into validated records.",
    "date": "2026",
    "tech": [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS 4",
      "Supabase",
      "PostgreSQL",
      "Python",
      "Gemini API",
      "Claude API",
      "Vitest",
      "Playwright"
    ],
    "liveLink": "https://hajjohome.vercel.app",
    "codeLink": null,
    "featured": true,
    "status": "Live",
    "stack": {
      "frontend": [
        "React 19",
        "TypeScript",
        "Vite",
        "Tailwind CSS 4"
      ],
      "backend": [
        "Supabase",
        "Python",
        "Gemini, Claude & Ollama APIs"
      ],
      "database": [
        "PostgreSQL",
        "Supabase"
      ],
      "auth": [],
      "deployment": [
        "Vercel"
      ]
    },
    "role": "",
    "problem": "A shop’s customer balances and installments lived in handwritten notebooks — slow to search, easy to get wrong, and impossible to send reminders from.",
    "challenge": "Trusting AI-read figures with real money — solved with an automatic balance-chain validation and auto-repair, so only the rows that fail go to human review.",
    "features": [
      "AI pipeline that reads handwritten notebook photos into JSON using Gemini, Claude or Ollama.",
      "Every row checked by an automatic balance-chain validation with auto-repair, so only rows that fail go to human review.",
      "React 19 + Supabase app for a live shop, with atomic money saves and WhatsApp reminders."
    ],
    "order": 0
  },
  {
    "image": "images/visit-tripoli.webp",
    "title": "Visit Tripoli",
    "category": "Web & Mobile",
    "subtitle": "Tourism web and mobile platform for Tripoli, Lebanon",
    "description": "A tourism platform with a Flutter mobile app and a React web client sharing one data model and one production-hardened Node.js API on PostgreSQL/Supabase.",
    "date": "2025",
    "tech": [
      "Flutter",
      "Dart",
      "React.js",
      "Vite",
      "React Router",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "Supabase",
      "JWT"
    ],
    "liveLink": "https://visit-tripoli.com",
    "codeLink": "https://github.com/abdalrahmanhajjo",
    "featured": true,
    "status": "Live",
    "stack": {
      "frontend": [
        "Flutter",
        "Dart",
        "React.js",
        "Vite",
        "React Router"
      ],
      "backend": [
        "Node.js",
        "Express.js"
      ],
      "database": [
        "PostgreSQL",
        "Supabase"
      ],
      "auth": [
        "JWT",
        "bcrypt"
      ],
      "deployment": []
    },
    "role": "Designed and built the React web client and the Node.js/Express API behind both clients.",
    "problem": "Tripoli’s places, tours and events were scattered across social posts and word of mouth, with nothing a visitor could plan a trip from.",
    "challenge": "Keeping the web client visually identical to the companion Flutter app — solved with a reusable CSS theme-variable system mirroring the app’s design tokens.",
    "features": [
      "React web client built with Vite and React Router, using a reusable CSS theme-variable system so it matched the Flutter app’s visual language exactly.",
      "Places, tours, events, categories, trips, authentication, profiles and detail pages delivered from a single shared data model.",
      "Node.js/Express API on PostgreSQL/Supabase, prepared for production with environment validation, Helmet, CORS, rate limiting, health probes and connection pooling."
    ],
    "order": 1
  },
  {
    "image": "images/boardly.webp",
    "title": "Boardly",
    "category": "Marketplace & Operations",
    "subtitle": "Billboard marketplace and operations platform",
    "description": "A billboard marketplace with a public marketing site, inventory catalog and two role-specific dashboards, backed by layered App Router services handling reservation pricing, conflict detection and playlist scheduling for digital screens.",
    "date": "2026",
    "tech": [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "shadcn/ui",
      "Auth.js 5",
      "MongoDB",
      "Zod",
      "React Hook Form",
      "Vercel"
    ],
    "liveLink": "https://billboard-hub.vercel.app",
    "codeLink": "https://github.com/abdalrahmanhajjo/BillBoard-Hub",
    "featured": true,
    "status": "Live",
    "stack": {
      "frontend": [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS 4",
        "shadcn/ui"
      ],
      "backend": [
        "Next.js App Router route handlers",
        "Domain services",
        "Repositories"
      ],
      "database": [
        "MongoDB",
        "Mongoose"
      ],
      "auth": [
        "Auth.js 5",
        "Role-based sessions"
      ],
      "deployment": [
        "Vercel",
        "CI with lint, type-check and tests"
      ]
    },
    "role": "Full-stack — public site, both dashboards, the customized shadcn/ui component library, and the layered server side.",
    "problem": "Billboard owners and advertisers were coordinating reservations by hand, with no shared view of what was booked, what was playing, or what a slot should cost.",
    "challenge": "The booking domain logic: reservation pricing, conflict detection against existing bookings, and non-overlapping playlist scheduling for digital screens.",
    "features": [
      "Public marketing site, inventory catalog and both role-specific dashboards on a customized shadcn/ui component library, keeping a large screen count visually consistent.",
      "Reservation, scheduling and creative-upload flows built with React Hook Form against shared Zod contracts, surfacing field-level validation directly in the interface.",
      "Server side built in layers — thin App Router route handlers over domain services and repositories on MongoDB and Mongoose — with shared Zod contracts validating across the boundary.",
      "Moderation and cancellation flows alongside pricing and conflict detection.",
      "Public now-playing and impression-ingestion endpoints feeding an admin analytics and playback-preview view.",
      "Documented SEO work across the public pages, shipped to Vercel with linting, type-checking and tests in CI."
    ],
    "order": 2
  },
  {
    "image": "images/sparkly.webp",
    "title": "Sparkly",
    "category": "Full-Stack Platform",
    "subtitle": "Full-stack online course platform",
    "description": "An online course platform built end to end: a Vue 3 storefront, student dashboard and admin curriculum editor over a modular NestJS API, with Stripe Checkout granting paid access from a signature-verified webhook.",
    "date": "2026",
    "tech": [
      "Vue 3",
      "TypeScript",
      "Tailwind CSS v4",
      "Pinia",
      "NestJS",
      "MongoDB",
      "Zod",
      "Stripe",
      "Vitest",
      "Playwright",
      "Docker"
    ],
    "liveLink": null,
    "codeLink": "https://github.com/abdalrahmanhajjo/Sparkly",
    "featured": true,
    "status": "Source available",
    "stack": {
      "frontend": [
        "Vue 3",
        "TypeScript",
        "Tailwind CSS v4",
        "Pinia",
        "Vite"
      ],
      "backend": [
        "NestJS"
      ],
      "database": [
        "MongoDB",
        "Mongoose"
      ],
      "auth": [
        "JWT",
        "Rotating hashed httpOnly refresh cookies"
      ],
      "deployment": [
        "Docker",
        "GitHub Actions CI"
      ]
    },
    "role": "Sole developer — product design implementation, front-end architecture, NestJS API, payments and test suite.",
    "problem": "Selling courses online needs more than a catalogue: enrolment has to be granted reliably at the moment money moves, and the admin has to be able to restructure a curriculum without a developer.",
    "challenge": "Granting paid access from a signature-verified, idempotent Stripe webhook rather than the success page — so a closed tab, a retry or a replayed event never produces a wrong enrolment.",
    "features": [
      "Landing page, catalog, curriculum accordion, sticky purchase panel, student dashboard and a full admin panel with a curriculum editor.",
      "Front end structured around reusable UI primitives, feature components, Pinia stores and shared composables for data fetching and page metadata, keeping view files thin.",
      "URL-driven catalog with explicit loading, empty and error states — skeletons, a reconnect banner, views that refetch when the API returns — plus a skip-to-content link and per-page SEO metadata.",
      "NestJS API covering auth, users, courses, mentors, enrolments, payments, uploads, blog and contact modules over MongoDB and Mongoose, guarded by JWT with explicit public opt-outs.",
      "ImageKit signed direct-to-CDN uploads with responsive delivery, and a shared Zod schema package validating both API and client forms.",
      "447 unit tests and 110 end-to-end tests running in CI."
    ],
    "order": 3
  },
  {
    "image": "images/storeflow.webp",
    "title": "StoreFlow",
    "category": "SaaS Platform",
    "subtitle": "Multi-tenant SaaS point-of-sale platform",
    "description": "A multi-tenant point-of-sale platform for small and medium retailers, with per-store data isolation, four-role access control, loyalty points and subscription-tier feature gating.",
    "date": "2025",
    "tech": [
      "React",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Mongoose",
      "JWT",
      "Axios"
    ],
    "liveLink": null,
    "codeLink": "https://github.com/abdalrahmanhajjo/StoreFlow-Mern-Stack",
    "featured": true,
    "status": "Source available",
    "stack": {
      "frontend": [
        "React",
        "Tailwind CSS"
      ],
      "backend": [
        "Node.js",
        "Express.js"
      ],
      "database": [
        "MongoDB",
        "Mongoose"
      ],
      "auth": [
        "JWT with refresh-token rotation",
        "Axios interceptors",
        "Four-role access control"
      ],
      "deployment": []
    },
    "role": "One of three developers — owned the UI/UX design system and front-end architecture.",
    "problem": "Small retailers needed a point-of-sale they could subscribe to rather than install, which meant one codebase serving many stores without their data ever meeting.",
    "challenge": "Establishing a shared visual language and component patterns the rest of the team could build against, while the backend enforced per-store data isolation underneath.",
    "features": [
      "Shared visual language and component patterns the rest of the team built against.",
      "Conversion-oriented SaaS landing page.",
      "POS and store-management interfaces covering checkout, loyalty points and subscription-tier feature gating.",
      "Backend enforcing per-store data isolation and four-role access control."
    ],
    "order": 4
  },
  {
    "image": "images/ghafour.webp",
    "title": "Ghafour Ice Cream",
    "category": "E-Commerce",
    "subtitle": "Full-stack ice cream shop web app",
    "description": "A full-stack e-commerce web application for an ice cream shop, featuring a product catalog, ordering system, and admin dashboard, built with a React frontend, Node.js/Express backend, and MongoDB database.",
    "date": "2025",
    "tech": [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "REST APIs"
    ],
    "liveLink": "https://ghafour1919.netlify.app",
    "codeLink": "https://github.com/abdalrahmanhajjo/ghafour_icecream_demo",
    "featured": false,
    "status": "Live",
    "stack": {
      "frontend": [
        "React.js"
      ],
      "backend": [
        "Node.js",
        "Express.js"
      ],
      "database": [
        "MongoDB"
      ],
      "auth": [],
      "deployment": [
        "Netlify"
      ]
    },
    "role": "",
    "problem": "",
    "challenge": "",
    "features": [],
    "order": 5
  },
  {
    "image": "images/sportbootspro.webp",
    "title": "SportBootsPro",
    "category": "E-Commerce",
    "subtitle": "Lebanon's premier sportswear marketplace",
    "description": "A comprehensive e-commerce platform featuring secure payments, inventory management, and user-friendly shopping experience.",
    "date": "June 2024",
    "tech": [
      "Flask",
      "MySQL",
      "JavaScript",
      "Stripe API",
      "Bootstrap"
    ],
    "liveLink": "https://sportbootspro.42web.io/",
    "codeLink": "https://github.com/abdalrahmanhajjo/SportBootsPro",
    "featured": false,
    "status": "Live",
    "stack": {
      "frontend": [
        "JavaScript",
        "Bootstrap"
      ],
      "backend": [
        "Flask"
      ],
      "database": [
        "MySQL"
      ],
      "auth": [],
      "deployment": []
    },
    "role": "",
    "problem": "",
    "challenge": "",
    "features": [],
    "order": 6
  },
  {
    "image": "images/3.jpg",
    "title": "Children Album",
    "category": "Web App",
    "subtitle": "Digital platform for childhood memories",
    "description": "A heartwarming platform for families to preserve and organize childhood memories with photo management.",
    "date": "May 2024",
    "tech": [
      "PHP",
      "MySQL",
      "Tailwind CSS",
      "TCPDF",
      "JavaScript"
    ],
    "liveLink": "https://children-album.great-site.net/children-album/",
    "codeLink": "https://github.com/abdalrahmanhajjo/Children-Album",
    "featured": false,
    "status": "Live",
    "stack": {
      "frontend": [
        "Tailwind CSS",
        "JavaScript"
      ],
      "backend": [
        "PHP"
      ],
      "database": [
        "MySQL"
      ],
      "auth": [],
      "deployment": []
    },
    "role": "",
    "problem": "",
    "challenge": "",
    "features": [],
    "order": 7
  },
  {
    "image": "images/41.png",
    "title": "FitSync",
    "category": "Mobile App",
    "subtitle": "Fitness tracking application",
    "description": "A fitness mobile application that helps users track workouts, set goals, and monitor progress.",
    "date": "April 2024",
    "tech": [
      "Flutter",
      "Dart",
      "Firebase",
      "UI Design"
    ],
    "liveLink": null,
    "codeLink": "https://github.com/abdalrahmanhajjo/Fitsync",
    "featured": false,
    "status": "Source available",
    "stack": {
      "frontend": [
        "Flutter",
        "Dart",
        "UI Design"
      ],
      "backend": [],
      "database": [
        "Firebase"
      ],
      "auth": [],
      "deployment": []
    },
    "role": "",
    "problem": "",
    "challenge": "",
    "features": [],
    "order": 8
  }
];
