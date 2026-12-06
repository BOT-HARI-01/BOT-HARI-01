/* ============================================================
   Hari's desktop portfolio — content constants.
   Every fact here comes from DESIGN.md / the resume.
   ============================================================ */
window.HARI = (() => {
  const email = 'harivinayak01@gmail.com';
  const profile = {
    fullName: 'Geepalem Hari Vinayak',
    displayName: 'Hari Vinayak',
    role: 'Full-Stack Developer',
    handle: 'BOT-HARI-01',
    email,
    phone: '+91 85208 95467',
    phoneHref: 'tel:+918520895467',
    github: 'https://github.com/BOT-HARI-01',
    linkedin: 'https://linkedin.com/in/harivinayak',
    linkedinLabel: '/in/harivinayak',
    location: 'India',
    status: 'Open to opportunities',
    tagline:
      'Building full-stack web products, voice kiosks and browser/desktop AI tools.',
    summary:
      'Computer Science graduate building and shipping full-stack web products. Internship in frontend development; since then led development of a production LMS, a voice kiosk for police FIR filing, and an offline-first field app with a Node/TypeScript backend. Comfortable across the stack and with LLM integration.',
    avatar: 'assets/img/avatar.png',
    resumeFile: 'assets/docs/Hari_Vinayak_Geepalem_Resume.pdf',
    resumeName: 'Hari_Vinayak_Geepalem_Resume.pdf'
  };

  const dockApps = [
    {
      id: 'about',
      label: 'About',
      title: 'About — Hari Vinayak',
      subtitle: 'hari@ubuntu',
      icon: 'about.png',
      width: 760,
      height: 680,
      shortcut: 'Super+1',
      keywords: 'about profile bio resume contact experience education hari vinayak'
    },
    {
      id: 'skills',
      label: 'Skills',
      title: 'Skills — hari@ubuntu',
      subtitle: '~/skills',
      icon: 'skills.png',
      width: 860,
      height: 560,
      shortcut: 'Super+2',
      keywords: 'skills stack typescript javascript react nextjs node python postgres docker ai'
    },
    {
      id: 'projects',
      label: 'Projects',
      title: 'Projects — ~/workspace',
      subtitle: '8 projects · 2 production systems',
      icon: 'projects.png',
      width: 940,
      height: 720,
      shortcut: 'Super+3',
      keywords: 'projects llmbridge hclms aifir nstr girgit dualstt whatsapp crime code workspace'
    },
    {
      id: 'contact',
      label: 'Contact',
      title: 'Contact — New Message',
      subtitle: email,
      icon: 'contact.png',
      width: 720,
      height: 600,
      shortcut: 'Super+4',
      keywords: 'contact email message hire mail phone linkedin'
    },
    {
      id: 'github',
      label: 'GitHub',
      title: 'GitHub — BOT-HARI-01',
      subtitle: 'github.com/BOT-HARI-01',
      icon: 'github-white.png',
      width: 820,
      height: 680,
      shortcut: 'Super+5',
      keywords: 'github repos repositories code bot hari open source'
    },
    {
      id: 'resume',
      label: 'Résumé',
      title: 'Document Viewer',
      subtitle: 'Hari_Vinayak_Geepalem_Resume.pdf',
      icon: 'resume.png',
      width: 780,
      height: 720,
      shortcut: 'Super+6',
      keywords: 'resume cv document pdf download print'
    }
  ];

  const experience = [
    {
      role: 'Full-Stack Developer Intern',
      org: 'INCUXAI',
      date: 'May 2026 – Present',
      place: '',
      bullets: [
        'Review all projects and technical development while coding as an active developer.',
        'Build and maintain features in TypeScript, React and Node.js.',
        'Contribute to shipping a voice FIR kiosk used daily by 100+ people at a police office.'
      ]
    },
    {
      role: 'Frontend Developer Intern',
      org: 'ZAUTOMATE',
      date: 'May – Nov 2025',
      place: 'Remote',
      bullets: [
        'Built two web-application modules in React.js integrating REST APIs.',
        'Translated UI/UX designs into responsive, accessible interfaces with Tailwind CSS.'
      ]
    }
  ];

  const education = {
    degree: 'B.Tech, Computer Science',
    school: 'Vasireddy Venkatadri Institute of Technology',
    date: '2022 – 2026',
    cgpa: '8.0',
    badge: 'Runner-up, AP Government Police Hackathon 2025'
  };

  const quickFacts = [
    { value: '8.0', label: 'CGPA' },
    { value: '2026', label: 'Graduate' },
    { value: '4', label: 'Shipped products' }
  ];

  const skillCategories = [
    {
      id: 'frontend',
      label: 'Frontend',
      skills: [
        { name: 'TypeScript', icon: 'typescript.png' },
        { name: 'JavaScript', icon: 'javascript.png' },
        { name: 'React', icon: 'react.png' },
        { name: 'Next.js', icon: 'nextjs.png' },
        { name: 'Tailwind CSS', icon: 'tailwind.png' },
        { name: 'HTML5', icon: 'html5.png' },
        { name: 'CSS3', icon: 'css3.png' }
      ]
    },
    {
      id: 'backend',
      label: 'Backend',
      skills: [
        { name: 'Node.js', icon: 'nodejs.png' },
        { name: 'Express', icon: 'express.png' },
        { name: 'Python', icon: 'python.png' },
        { name: 'FastAPI', icon: 'fastapi.png' },
        { name: 'Prisma', icon: 'prisma.png' },
        { name: 'PostgreSQL', icon: 'postgresql.png' },
        { name: 'PostGIS', icon: 'postgis.png' },
        { name: 'SQLite', icon: 'sqlite.png' }
      ]
    },
    {
      id: 'infra',
      label: 'Infra & DevOps',
      skills: [
        { name: 'Docker', icon: 'docker.png' },
        { name: 'Git', icon: 'git.png' },
        { name: 'GitHub Actions', icon: 'githubactions.png' },
        { name: 'Linux', icon: 'linux.png' }
      ]
    },
    {
      id: 'ai',
      label: 'AI & LLMs',
      skills: [
        { name: 'OpenAI / LLM APIs', icon: 'openai.png' },
        { name: 'MCP tooling', icon: 'vscode.png' },
        { name: 'Tool-calling agents', monogram: 'TC' },
        { name: 'Sarvam AI (STT/LLM/TTS)', monogram: 'SA' }
      ]
    },
    {
      id: 'mobile',
      label: 'Mobile & Tools',
      skills: [
        { name: 'Kotlin', icon: 'kotlin.png' },
        { name: 'C++', icon: 'cpp.png' },
        { name: 'VS Code', icon: 'vscode.png' },
        { name: 'Chrome', icon: 'chrome.png' },
        { name: 'Firefox', icon: 'firefox.png' },
        { name: 'WhatsApp', icon: 'whatsapp.png' },
        { name: 'MongoDB', icon: 'mongodb.png' }
      ]
    }
  ];

  const featuredProject = {
    id: 'llmbridge',
    name: 'LLMBridge',
    badge: 'Open Source',
    version: 'v0.4.0',
    license: 'MIT',
    icon: 'llmbridge.png',
    categories: ['open-source', 'ai'],
    tagline:
      'Turn your VS Code workspace into a remote MCP server — browser AI tools can safely read and edit your local code.',
    bullets: [
      'MCP server inside VS Code on 127.0.0.1; optional ngrok / Cloudflare tunnels.',
      '48 MCP tools across 11 domains: files, code navigation, safe editing, git, terminal, processes, diagnostics & tests, HTTP, context, workspace, debugger.',
      'Local-first: workspace-root confinement, sensitive-file approval, checkpointed undo, token auth, constant-time comparison.',
      'Published on the VS Code Marketplace; marketing site at llmbridge.pages.dev.'
    ],
    tech: ['TypeScript', 'Node.js', 'MCP', 'VS Code API'],
    links: [
      { label: 'Live site', url: 'https://llmbridge.pages.dev' },
      { label: 'GitHub', url: 'https://github.com/BOT-HARI-01/LLMBridge' },
      {
        label: 'Marketplace',
        url: 'https://marketplace.visualstudio.com/items?itemName=BOT-HARI-01.llmbridge'
      }
    ]
  };

  const projects = [
    {
      id: 'hclms',
      name: 'HCLMS — Multi-College LMS',
      badge: 'Production',
      categories: ['production'],
      year: '2026',
      icon: 'nextjs.png',
      description:
        'Production LMS serving 5 college divisions, 10 roles and ~500 students: 138 pages, 134 API routes, 31-model Prisma schema. Natural-language→SQL tool with scope validation; CodeMirror 6 + Judge0 coding tests for 200 concurrent examinees; HMAC auth + fail-closed RBAC; S3/Supabase storage.',
      tech: ['Next.js 16', 'React 19', 'TypeScript', 'Prisma', 'PostgreSQL', 'Judge0'],
      repo: null
    },
    {
      id: 'aifir',
      name: 'Aifir — Voice FIR Kiosk',
      badge: 'Production',
      categories: ['production'],
      year: '2026',
      icon: 'react.png',
      description:
        'Voice kiosk for FIR filing (speech-to-text → LLM report → TTS) deployed across police stations for daily use by 100+ people. Modular React flows (FIR, kiosk, dashboard).',
      tech: ['React', 'Firebase', 'Sarvam AI'],
      repo: null
    },
    {
      id: 'nstr',
      name: 'NSTR Patrol — Offline-First GIS',
      badge: 'Production',
      categories: ['production'],
      year: '2026',
      icon: 'postgis.png',
      description:
        'Node/Express/TypeScript + PostGIS backend (~15 route groups, GIST migrations, Docker Compose) with a native Kotlin/Compose Android app: offline MBTiles, SQLite sync, GNSS anti-tamper time, sensor telemetry, multi-photo incident reporting.',
      tech: ['Node.js', 'Express 5', 'TypeScript', 'PostGIS', 'Kotlin', 'MapLibre'],
      repo: null
    },
    {
      id: 'girgit',
      name: 'GirGit — Invisible AI Overlay',
      badge: 'Open Source',
      categories: ['open-source'],
      year: '2025',
      icon: 'vscode.png',
      description:
        'Privacy-first, keyboard-driven desktop overlay for ChatGPT & Gemini that stays invisible to screen sharing and recording. Electron + C++ native add-on with local OCR and system audio, no telemetry.',
      tech: ['Electron', 'JavaScript', 'C++'],
      repo: 'https://github.com/BOT-HARI-01/GirGit'
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp Chat Analyzer',
      badge: 'AI',
      categories: ['ai'],
      year: '2025',
      icon: 'whatsapp.png',
      description:
        'AP Police Hackathon Runner-up 2025. GenAI tool extracting tasks from police group chats into officer dashboards, with real-time ingestion, semantic retrieval and a context-aware Q&A bot over duty queries.',
      tech: ['Python', 'FastAPI', 'LLM', 'GenAI'],
      repo: 'https://github.com/BOT-HARI-01/WhatsApp-chat-analysis'
    },
    {
      id: 'dualstt',
      name: 'DualSTT',
      badge: 'Open Source',
      categories: ['open-source'],
      year: '2026',
      icon: 'cpp.png',
      description:
        'C++ daemon that captures mic + system audio, mixes them in real time and streams transcripts over WebSockets.',
      tech: ['C++', 'WebSockets', 'Audio'],
      repo: 'https://github.com/BOT-HARI-01/DualSTT'
    },
    {
      id: 'crime',
      name: 'Crime Rate Prediction (India)',
      badge: 'For Fun',
      categories: ['for-fun'],
      year: '2025',
      icon: 'python.png',
      description:
        'Predicting crime rates across Indian states with SVR, GeoJSON visualisation and a Jupyter/ML workflow.',
      tech: ['Python', 'scikit-learn', 'Jupyter', 'GeoJSON'],
      repo: 'https://github.com/BOT-HARI-01/crime-rate-prediction-india'
    }
  ];

  const projectFilters = [
    { id: 'all', label: 'All' },
    { id: 'open-source', label: 'Open Source' },
    { id: 'production', label: 'Production' },
    { id: 'ai', label: 'AI' },
    { id: 'for-fun', label: 'For Fun' }
  ];

  const github = {
    avatar: 'assets/img/avatar.png',
    name: 'Hari Vinayak',
    handle: 'BOT-HARI-01',
    bio: 'Full-stack developer. Next.js, React, Node, Python. Voice kiosks, browser bridges, desktop tools.',
    stats: [
      { value: '9', label: 'public repos' },
      { value: '3', label: 'followers' },
      { value: 'Joined 2023', label: '' }
    ],
    repos: [
      {
        name: 'LLMBridge',
        language: 'TypeScript',
        color: '#3178c6',
        stars: 2,
        description:
          'Turn your browser into a programmable API — local scripts talk to ChatGPT/Gemini over Chrome Native Messaging.',
        url: 'https://github.com/BOT-HARI-01/LLMBridge'
      },
      {
        name: 'GirGit',
        language: 'JavaScript',
        color: '#f1e05a',
        stars: 1,
        description:
          'Privacy-first, keyboard-driven desktop overlay for ChatGPT & Gemini that stays invisible to screen sharing until direct UI interaction.',
        url: 'https://github.com/BOT-HARI-01/GirGit'
      },
      {
        name: 'GirGit_OG',
        language: '',
        color: '',
        stars: 2,
        description:
          'Desktop AI assistant (Electron + C++) that stays invisible on screen-share — local OCR, system audio, no telemetry.',
        url: 'https://github.com/BOT-HARI-01/GirGit_OG'
      },
      {
        name: 'crime-rate-prediction-india',
        language: 'Jupyter Notebook',
        color: '#da5b0b',
        stars: 0,
        description: 'Predicting crime rates across Indian states with SVR.',
        url: 'https://github.com/BOT-HARI-01/crime-rate-prediction-india'
      },
      {
        name: 'DualSTT',
        language: 'C++',
        color: '#f34b7d',
        stars: 0,
        description:
          'C++ daemon: capture mic + system audio, mix in real-time, stream transcripts over WebSockets.',
        url: 'https://github.com/BOT-HARI-01/DualSTT'
      },
      {
        name: 'NO-AI-CODE',
        language: 'C++',
        color: '#f34b7d',
        stars: 0,
        description: 'C++ written entirely by hand. No copilot, no autocomplete, no LLM.',
        url: 'https://github.com/BOT-HARI-01/NO-AI-CODE'
      },
      {
        name: 'WhatsApp-chat-analysis',
        language: 'JavaScript',
        color: '#f1e05a',
        stars: 0,
        description: 'Archived — chat analysis experiments.',
        url: 'https://github.com/BOT-HARI-01/WhatsApp-chat-analysis'
      },
      {
        name: 'lna_web',
        language: 'JavaScript',
        color: '#f1e05a',
        stars: 0,
        description: 'Web app — lna-web-three.vercel.app.',
        url: 'https://github.com/BOT-HARI-01/lna_web'
      },
      {
        name: 'BOT-HARI-01',
        language: '',
        color: '',
        stars: 0,
        description: 'Profile repository.',
        url: 'https://github.com/BOT-HARI-01/BOT-HARI-01'
      }
    ]
  };

  const resume = {
    summary:
      'Computer Science graduate building and shipping full-stack web products. Internship in frontend development; since then led development of a production LMS, a voice kiosk for police FIR filing, and an offline-first field app with a Node/TypeScript backend. Comfortable across the stack and with LLM integration.',
    skills: [
      {
        label: 'Languages',
        value: 'TypeScript, JavaScript, Python, SQL'
      },
      {
        label: 'Frontend',
        value: 'React 19, Next.js 14–16, Tailwind CSS 4'
      },
      {
        label: 'Backend',
        value: 'Node.js, Express 5, Prisma ORM, PostgreSQL, REST APIs'
      },
      {
        label: 'Infra',
        value: 'Docker, GitHub Actions, CI/CD, Git'
      },
      {
        label: 'AI',
        value: 'Tool-calling agents, MCP servers'
      }
    ],
    projects: [
      {
        name: 'HCLMS: Multi-College Learning Management System (production)',
        year: '2026',
        tech: 'Next.js 16 · React 19 · TypeScript · Prisma · PostgreSQL · Judge0',
        bullets: [
          'Built a production LMS serving 5 college divisions, 10 user roles and ~500 students: 138 pages, 134 API routes, 31-model Prisma schema.',
          'Engineered an AI data query tool (natural-language to SQL) with a validator that injects college-scope and blocks mutations.',
          'Implemented online coding tests with CodeMirror 6 and Judge0, handling 200 concurrent examinees across 5 languages, hidden tests, leaderboards.',
          'Shipped custom auth (HMAC-signed cookies, bcrypt-12, fail-closed RBAC), S3 + Supabase storage, CSV import/export.'
        ]
      },
      {
        name: 'Aifir: Voice FIR Kiosk (AP Police, daily use)',
        year: '2026',
        tech: 'React · Firebase · Sarvam AI (STT, LLM, TTS)',
        bullets: [
          'Built a voice kiosk for FIR filing: speech-to-text, LLM report generation, text-to-speech.',
          'Designed a React frontend with modular flows (FIR, kiosk, dashboard) + Firebase and Sarvam AI.',
          'Deployed across police stations for daily use.'
        ]
      },
      {
        name: 'NSTR Patrol: Offline-First GIS Field Platform',
        year: '2026',
        tech: 'Node.js · Express 5 · TypeScript · PostGIS · Kotlin · Jetpack Compose · MapLibre GL',
        bullets: [
          'Built a Node/Express/TypeScript + PostGIS backend with ~15 route groups, GIST migrations and Docker Compose.',
          'Developed a native Android app (Kotlin, Jetpack Compose, MapLibre GL, Room) with offline MBTiles maps and SQLite sync.',
          'Implemented GNSS anti-tamper time, sensor telemetry and movement classification, multi-photo incident reporting (CameraX).'
        ]
      },
      {
        name: 'WhatsApp Chat Analyzer: AP Police Hackathon Runner-Up 2025',
        year: '2025',
        tech: 'Python · FastAPI · LLM · GenAI',
        bullets: [
          'Engineered a GenAI tool extracting tasks from police group chats into officer dashboards with a context-aware Q&A bot.',
          'Implemented real-time log ingestion, semantic retrieval, duty queries over chat history.'
        ]
      },
      {
        name: 'Stealth Window: AI Desktop Companion',
        year: '2024',
        tech: 'Electron · C++ · Native Add-on · LLM',
        bullets: [
          'Engineered an Electron + C++ native add-on reading on-screen text in real time and retrieving explanations via LLM.',
          'Designed a stealth-mode UI running unobtrusively without clutter.'
        ]
      }
    ],
    experience
  };

  return {
    profile,
    dockApps,
    experience,
    education,
    quickFacts,
    skillCategories,
    coreStack:
      'TypeScript · React · Next.js · Node · Python · PostgreSQL · Docker',
    featuredProject,
    projects,
    projectFilters,
    github,
    resume
  };
})();
