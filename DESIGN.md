# Hari's Linux-Desktop Portfolio - Design & Build Spec

A single-page portfolio that looks and behaves like **Hari's actual Ubuntu/GNOME desktop**
(matching the reference screenshots: dark Yaru theme, left dock, top bar, purple/pink
wallpaper, draggable windows, and a GNOME Activities overview driven by a 3-finger gesture).

Static site. **Vanilla HTML + CSS + JS only.** No frameworks, no build step, no external
JS/CSS libraries, no icon fonts.

Project root: `/home/botbox/Code/hari-portfolio`

---

## 1. Non-negotiable rules

1. **Icons are the real ones, shipped as PNG.** Every app / brand / skill / project icon
   lives in `assets/icons/*.png` and is referenced with `<img>`. Do NOT use Lucide, Heroicons,
   Font Awesome, Bootstrap icons, emoji as icons, or draw replacements. Do NOT convert icons
   to inline SVG. The only inline SVG allowed is the tiny GNOME system-tray glyphs
   (wifi / volume / battery / power / chevron) and window-control glyphs
   (minimize / maximize / close), which have no PNG equivalents.
2. **Do not invent facts.** Name, links, dates, metrics, project text and repo data come
   from this document / the resume. No fake companies, testimonials, percentages or stats.
3. **Everything must feel like a real desktop**, not a landing page with a wallpaper:
   real top bar, real dock with running dots, real windows with titlebars, focus/z-order,
   drag, minimize/maximize/close, and the Activities overview.
4. **No vertical page scroll on desktop.** The viewport is the desktop. Each window scrolls
   its own content.
5. **Responsive:** below 860px the dock moves to the bottom (horizontal) and windows open
   near-fullscreen as sheets. Everything must still work on a phone.
6. **Accessibility:** semantic buttons, `aria-label`s, visible focus rings, `Escape` closes
   the focused window or overview, `prefers-reduced-motion` disables animations.
7. Use the provided assets only (do not re-download or replace them).

---

## 2. Theme tokens (match the screenshots + Ubuntu Yaru dark)

```css
--wallpaper: url('../assets/img/wallpaper.jpg');

--ink:        #f4f0f8;   /* primary text */
--muted:      #b7aec6;   /* secondary text */
--faint:      #8d849c;
--accent:     #e95420;   /* Ubuntu orange */
--accent-2:   #e06ba8;   /* wallpaper pink, for gradients/details */
--blue:       #3584e4;   /* GNOME selection blue */

--bar-bg:     rgba(20,17,26,.72);
--dock-bg:    rgba(30,26,38,.58);
--win-bg:     #24222b;
--win-bg-2:   #2b2833;
--headerbar:  #34313c;
--headerbar-inactive: #2b2833;
--stroke:     rgba(255,255,255,.10);
--stroke-2:   rgba(255,255,255,.18);

--radius-window: 14px;
--radius-card:   12px;
--shadow-window: 0 24px 70px rgba(0,0,0,.60), 0 4px 16px rgba(0,0,0,.35);

font-family: 'Ubuntu', 'Ubuntu Sans', 'Cantarell', system-ui, sans-serif; /* load Ubuntu from Google Fonts with system fallback */
```

- Body font size 14px, line-height 1.55. Window content 13.5–14px.
- Monospace: `'Ubuntu Mono', ui-monospace, monospace`.
- Selection: accent orange at 35% + white text. Scrollbars: thin, translucent.
- Use subtle 1px inner highlight on windows/dock (`inset 0 1px 0 rgba(255,255,255,.06)`).

---

## 3. Page structure

```
<body>
  <div id="desktop">
    <div id="wallpaper"></div>            <!-- cover, fixed, slight vignette -->
    <header id="topbar">…</header>        <!-- fixed 32px, above windows -->
    <nav id="dock" aria-label="Applications">…</nav>
    <main id="windows"></main>            <!-- windows are appended here -->
    <div id="overview" hidden>…</div>     <!-- Activities overlay -->
    <div id="toasts" aria-live="polite"></div>
  </div>
</body>
```

### 3.1 Top bar (GNOME)

- Height 32px, fixed top, `--bar-bg` + `backdrop-filter: blur(14px)`, text `--ink`, 13px.
- **Left:** `Activities` button (opens/closes overview; active state = overview open).
- **Center:** live clock. Default format exactly like his screenshot: `Dec 5 22:46`
  (month short + day + 24h HH:MM), updating every second; tooltip/full date on click
  (clicking clock toggles a small "calendar" popover with month grid - nice-to-have).
- **Right:** tray cluster: wifi, volume, battery (86%), power, chevron. 16px inline SVG
  glyphs, 70% white, hover 100%. Small hover tooltips.
- Top bar must stay above windows and overview (z-index order: dock 60, topbar 70,
  overview 50 but its chrome above windows, toasts 90).

### 3.2 Dock (left, Ubuntu style)

- Vertically centered on the left, 12px from edge.
- Width ~64px, padding 10px 8px, gap 4px, radius 20px, `--dock-bg`, `blur(20px)`
  saturate(1.2), 1px `--stroke`, shadow.
- Items (in order), 46px icons, 6px padding, radius 12px:
  1. About - `assets/icons/about.png` - label `About`
  2. Skills - `assets/icons/skills.png` - label `Skills`
  3. Projects - `assets/icons/projects.png` - label `Projects`
  4. Contact - `assets/icons/contact.png` - label `Contact`
  5. GitHub - `assets/icons/github-white.png` - label `GitHub`
  6. Resume - `assets/icons/resume.png` - label `Résumé`
  - divider (1px, 40% width, `--stroke`)
  7. Apps - `assets/icons/apps.png` - label `Show Applications` - toggles overview
- Hover: icon scales to 1.12, tooltip appears to the right (`<span class="tip">`) with
  app name + shortcut hint (`Super+1` … `Super+6`).
- **Running indicator:** a 3px rounded dot to the left of the icon for every open window
  (GNOME style). Active window dot is orange, others muted.
- Clicking a dock item: if its window is closed → open (animated); if open but unfocused →
  focus/raise; if focused → minimize. Apps button toggles overview.
- Keyboard: `Super+1…6` opens the matching app; `Super` or `Super+A` toggles overview.

### 3.3 Windows

Create a generic window component. Each window:

- Wrapper `.window` absolutely positioned inside `#windows`, min size 360×260, default sizes:
  About 760×600, Skills 860×600, Projects 940×640, Contact 720×560, GitHub 820×620,
  Resume 780×660.
- Cascade positions: start near center with +28px offsets per new window so they don't
  stack perfectly. Keep fully inside the desktop area (top 44px … bottom 24px) and clamp on
  drag/resize.
- Titlebar (headerbar) 42px:
  - Left: app icon 18px + title (bold 13.5px) + optional subtitle in `--muted`
    (e.g. `hari@ubuntu: ~/projects`).
  - Right: window controls (close / minimize / maximize) as 3 small circular glyph buttons
    with GNOME-like hover backgrounds (close hover = #e01b24 red).
  - Drag anywhere on the headerbar (pointer events, not just title text). Double-click
    toggles maximize. Cursor `default` (like GNOME).
- Active window: headerbar `--headerbar`, full opacity, stronger shadow, orange focus line?
  No - GNOME uses subtle difference. Active headerbar lighter, inactive slightly transparent.
  Clicking anywhere in a window raises it (z-index counter).
- Minimize: animate scale/translate toward the dock icon, then `display:none`; dock dot stays.
- Maximize: fill desktop area between top bar and bottom (12px margins), rounded 0 or 10px.
  Restore returns to previous geometry.
- Close: 140ms fade/scale out, remove from DOM, remove dock dot.
- Open animation: 180ms `scale(.96)→1` + fade, transform-origin at the dock icon is a bonus.
- Content scrolls: `.window-body { overflow:auto; }` with custom scrollbar.
- Windows must be created from JS (`js/app.js`) using a render function per app; content
  markup can live in `js/views.js` or template strings. No framework.
- Multiple windows can be open at once. No duplicate windows of the same app.

### 3.4 Activities overview (3-finger gesture)

This is the signature interaction - replicate the GNOME overview in screenshot 1.

- Trigger:
  - **3-finger swipe up** on touch devices: track `touchstart` with exactly 3 touches,
    accumulate vertical delta; on `touchend`, if swipe up > 60px → open, swipe down → close.
  - **Trackpad:** accumulate `wheel` deltas (any wheel with `|deltaY|`), a gesture of
    > 90px within 500ms toggles overview. (Plain mouse scroll over the desktop also works;
    while a window is focused, only `Ctrl+wheel`/`Meta+wheel` triggers it so content
    scrolling is unaffected.)
  - **Keyboard:** `Super` or `Super+A`; clicking `Activities` or the Apps dock button.
  - **Escape / click empty wallpaper** closes it.
- Visual: wallpaper stays, dim + blur slightly (`backdrop-filter: blur(10px)` on an overlay,
  wallpaper visible beneath). Show:
  - Centered search field at top (~600px wide, pill, dark translucent, search glyph):
    `Type to search` - filters apps/windows; results list below; `Enter` opens the first
    result; `↓/↑` moves selection; `Escape` clears then closes.
  - Open-window thumbnails arranged in a responsive grid, centered. Each thumbnail is a live
    scaled clone of the window (use `transform: scale()` on a cloned node with
    `pointer-events:none`, or screenshot-less live preview) with a title label above/below
    and a close (×) button on hover. Clicking focuses the real window and closes overview.
  - If no windows are open: show a friendly empty state ("No windows open - pick an app from
    the dock") plus an app grid of the 6 apps.
  - Bottom: workspace strip - a pill with 4 small dots/workspaces; workspace 1 active
    (orange). Clicking another workspace just selects it visually (single workspace content).
- Animate in ~200ms (fade + slight scale of thumbnails). Respect reduced motion.
- Add a first-visit toast (see toasts) that teaches the gesture.

### 3.5 Toasts / notifications

- Top-center stack under the top bar, 360px max, dark `#2a2731` card, radius 14px,
  1px stroke, shadow, app icon + bold title + one-line body + close ×.
- Auto-dismiss after 5s, hover pauses.
- On first load (once, localStorage `hari-welcome`): icon `apps.png`,
  title `Welcome to Hari's desktop`, body `Open an app from the dock - or swipe up with
  three fingers to see Activities.`
- On email copy: title `Copied`, body `harivinayak01@gmail.com is on your clipboard.`
- On Send (contact): title `Opening your mail app`, body `If nothing happens, email
  harivinayak01@gmail.com.`

---

## 4. Window content (exact content)

### 4.1 About - title `About - Hari Vinayak`, subtitle `hari@ubuntu`

Layout: hero + summary + two-column (Experience | Education) + quick facts.

Hero:
- Avatar: `assets/img/avatar.png`, 104px, rounded 24px, subtle border.
- Name: **Geepalem Hari Vinayak** (headline) · display name "Hari Vinayak".
- Role: **Full-Stack Developer** (accent).
- Status pill: green dot + `Open to opportunities`.
- Short line: `Building full-stack web products, voice kiosks and browser/desktop AI tools.`
- Contact chips (real icons): Email (`contact.png`), LinkedIn (`linkedin.png`),
  GitHub (`github-white.png`), Phone (inline text, no icon needed) - chips open links.
  Use `mailto:harivinayak01@gmail.com`, `https://linkedin.com/in/harivinayak`,
  `https://github.com/BOT-HARI-01`, `tel:+918520895467`.

Summary (resume text, lightly edited for flow):
> Computer Science graduate building and shipping full-stack web products. Internship in
> frontend development; since then led development of a production LMS, a voice kiosk for
> police FIR filing, and an offline-first field app with a Node/TypeScript backend.
> Comfortable across the stack and with LLM integration.

Experience timeline:
1. **Full-Stack Developer Intern** · INCUXAI · `May 2026 – Present`
   - Review all projects and technical development while coding as an active developer.
   - Build and maintain features in TypeScript, React and Node.js.
   - Contribute to shipping a voice FIR kiosk used daily by 100+ people at a police office.
2. **Frontend Developer Intern** · ZAUTOMATE · `May – Nov 2025` · Remote
   - Built two web-application modules in React.js integrating REST APIs.
   - Translated UI/UX designs into responsive, accessible interfaces with Tailwind CSS.

Education:
- **B.Tech, Computer Science** - Vasireddy Venkatadri Institute of Technology -
  `2022 – 2026` - CGPA **8.0**
- Badge: **Runner-up, AP Government Police Hackathon 2025**

Quick facts row: `B.Tech CSE` · `CGPA 8.0` · `4+ years building` (avoid invented numbers -
use only `CGPA 8.0`, `2026 graduate`, `India`). Use three small stat cards:
`8.0 CGPA`, `2026 Graduate`, `4 shipped products`.

### 4.2 Skills - title `Skills - hari@ubuntu`, subtitle `~/skills`

Top: terminal strip with three dots and a one-liner:
```
hari@ubuntu:~$ neofetch --skills
OS: Ubuntu 24.04 LTS · Shell: bash · Editor: VS Code · Focus: full-stack + AI
```
Then category blocks (sidebar tabs on desktop, stacked on mobile). Each skill tile:
PNG icon 28px + name, dark translucent tile, hover lift. Category → skills:

- **Frontend:** TypeScript `typescript.png`, JavaScript `javascript.png`, React `react.png`,
  Next.js `nextjs.png`, Tailwind CSS `tailwind.png`, HTML5 `html5.png`, CSS3 `css3.png`
- **Backend:** Node.js `nodejs.png`, Express `express.png`, Python `python.png`,
  FastAPI `fastapi.png`, Prisma `prisma.png`, PostgreSQL `postgresql.png`,
  PostGIS `postgis.png`, SQLite `sqlite.png`
- **Infra:** Docker `docker.png`, Git `git.png`, GitHub Actions `githubactions.png`,
  Linux `linux.png`
- **AI:** OpenAI / LLM APIs `openai.png`, MCP servers `githubactions.png`? - use
  `openai.png` for LLM APIs, `vscode.png` for MCP tooling, and a text tile for
  "Tool-calling agents" and "Sarvam AI (STT/LLM/TTS)" (no logo available - use a small
  monogram tile with letters `SA`/`TC` styled consistently, not an imported icon).
- **Mobile / Tools:** Kotlin `kotlin.png`, C++ `cpp.png`, VS Code `vscode.png`,
  Chrome `chrome.png`, Firefox `firefox.png`, WhatsApp `whatsapp.png`, MongoDB `mongodb.png`

Sidebar categories: Frontend, Backend, Infra & DevOps, AI & LLMs, Mobile & Tools.
Add a "core stack" callout: `TypeScript · React · Next.js · Node · Python · PostgreSQL · Docker`.
Do NOT show proficiency bars or percentages.

### 4.3 Projects - title `Projects - ~/workspace`, subtitle `8 projects · 2 production systems`

Filter pills: `All`, `Open Source`, `Production`, `AI`, `For Fun` (single-select).

**Featured card - LLMBridge** (must be first, visually larger, gradient border/orange glow):
- Icon `assets/icons/llmbridge.png` (64px, rounded 14px).
- Title **LLMBridge** · badge `Open Source` · `v0.4.0` · `MIT`.
- Tagline: *Turn your VS Code workspace into a remote MCP server - browser AI tools can
  safely read and edit your local code.*
- Bullets:
  - MCP server inside VS Code on `127.0.0.1`; optional ngrok / Cloudflare tunnels.
  - **48 MCP tools** across 11 domains: files, code navigation, safe editing, git,
    terminal, processes, diagnostics & tests, HTTP, context, workspace, debugger.
  - Local-first: workspace-root confinement, sensitive-file approval, checkpointed undo,
    token auth, constant-time comparison.
  - Published on the VS Code Marketplace; marketing site at llmbridge.pages.dev.
- Tech chips: TypeScript, Node.js, MCP, VS Code API.
- Buttons: `Live site` → https://llmbridge.pages.dev · `GitHub` →
  https://github.com/BOT-HARI-01/LLMBridge · `Marketplace` →
  https://marketplace.visualstudio.com/items?itemName=BOT-HARI-01.llmbridge

**Grid cards** (icon = first relevant tech PNG from assets, on a colored monogram tile if
no logo fits; year · tags · 1–2 line description · GitHub link at bottom):

1. **HCLMS - Multi-College LMS** · `Production` · 2026 · icon `nextjs.png`
   Production LMS serving 5 college divisions, 10 roles and ~500 students: 138 pages,
   134 API routes, 31-model Prisma schema. Natural-language→SQL tool with scope validation;
   CodeMirror 6 + Judge0 coding tests for 200 concurrent examinees; HMAC auth + fail-closed
   RBAC; S3/Supabase storage.
   Chips: Next.js 16, React 19, TypeScript, Prisma, PostgreSQL, Judge0.
2. **Aifir - Voice FIR Kiosk** · `Production` · 2026 · icon `react.png`
   Voice kiosk for FIR filing (speech-to-text → LLM report → TTS) deployed across police
   stations for daily use by 100+ people. Modular React flows (FIR, kiosk, dashboard).
   Chips: React, Firebase, Sarvam AI.
3. **NSTR Patrol - Offline-First GIS** · `Production` · 2026 · icon `postgis.png`
   Node/Express/TypeScript + PostGIS backend (~15 route groups, GIST migrations, Docker
   Compose) with a native Kotlin/Compose Android app: offline MBTiles, SQLite sync, GNSS
   anti-tamper time, sensor telemetry, multi-photo incident reporting.
   Chips: Node.js, Express 5, TypeScript, PostGIS, Kotlin, MapLibre.
4. **GirGit - Invisible AI Overlay** · `Open Source` · 2025 · icon `vscode.png`
   Privacy-first, keyboard-driven desktop overlay for ChatGPT & Gemini that stays invisible
   to screen sharing and recording. Electron + C++ native add-on with local OCR and system
   audio, no telemetry.
   Chips: Electron, JavaScript, C++.
5. **WhatsApp Chat Analyzer** · `AI` · 2025 · icon `whatsapp.png`
   AP Police Hackathon **Runner-up 2025**. GenAI tool extracting tasks from police group
   chats into officer dashboards, with real-time ingestion, semantic retrieval and a
   context-aware Q&A bot over duty queries.
   Chips: Python, FastAPI, LLM, GenAI.
6. **DualSTT** · `Open Source` · 2026 · icon `cpp.png`
   C++ daemon that captures mic + system audio, mixes them in real time and streams
   transcripts over WebSockets.
   Chips: C++, WebSockets, Audio.
7. **Crime Rate Prediction (India)** · `For Fun` · 2025 · icon `python.png`
   Predicting crime rates across Indian states with SVR, GeoJSON visualisation and a
   Jupyter/ML workflow.
   Chips: Python, scikit-learn, Jupyter, GeoJSON.

Each card footer: `View on GitHub ↗` → its repo (HCLMS/Aifir/NSTR have no public repo -
disable the link on those and show `Private / production` instead; honest, no dead links).
Repo links:
- GirGit → https://github.com/BOT-HARI-01/GirGit
- WhatsApp → https://github.com/BOT-HARI-01/WhatsApp-chat-analysis
- DualSTT → https://github.com/BOT-HARI-01/DualSTT
- Crime → https://github.com/BOT-HARI-01/crime-rate-prediction-india
- LLMBridge → above.

### 4.4 Contact - title `Contact - New Message`, subtitle `harivinayak01@gmail.com`

Split layout, styled like a mail composer:
- Left (form): `To` read-only `harivinayak01@gmail.com`; `Subject` input (default
  `Let's build something`); `Message` textarea (placeholder
  `Hi Hari - I'd love to talk about…`); primary button **Send message** (orange) builds a
  `mailto:harivinayak01@gmail.com?subject=…&body=…` and opens it; secondary **Copy email**
  copies the address and fires the toast.
- Right (direct): rows with real icons and values:
  - Email → `harivinayak01@gmail.com` (`contact.png`, mailto)
  - Phone → `+91 85208 95467` (tel link, no icon or inline phone glyph)
  - LinkedIn → `/in/harivinayak` (`linkedin.png`)
  - GitHub → `BOT-HARI-01` (`github-white.png`)
  - Resume → `Download PDF` (`resume.png`, download attribute)
- Availability card: green dot `Open to full-time roles & freelance` · `Replies within a day`
  (only if not invented; phrase as preference). Location: `India` (from resume context).
- Keyboard: `Ctrl/Cmd+Enter` in textarea sends.

### 4.5 GitHub - title `GitHub - BOT-HARI-01`, subtitle `github.com/BOT-HARI-01`

Header: avatar 64px, **Hari Vinayak** `@BOT-HARI-01`, bio
`Full-stack developer. Next.js, React, Node, Python. Voice kiosks, browser bridges, desktop tools.`
Stats: `9 public repos` · `3 followers` · `Joined 2023`. Button `Open GitHub ↗`.

Repo list (static data, sorted newest first). Row: glyph (`github-white.png`), name,
description, language dot + language, `★ n` when > 0, external-link arrow. Whole row is a
link. Data:
- **LLMBridge** - TypeScript - ★2 - *Turn your browser into a programmable API - local scripts talk to ChatGPT/Gemini over Chrome Native Messaging.*
- **GirGit** - JavaScript - ★1 - *Privacy-first, keyboard-driven desktop overlay for ChatGPT & Gemini that stays invisible to screen sharing until direct UI interaction.*
- **GirGit_OG** - ★2 - *Desktop AI assistant (Electron + C++) that stays invisible on screen-share - local OCR, system audio, no telemetry.*
- **crime-rate-prediction-india** - Jupyter Notebook - *Predicting crime rates across Indian states with SVR.*
- **DualSTT** - C++ - *C++ daemon: capture mic + system audio, mix in real-time, stream transcripts over WebSockets.*
- **NO-AI-CODE** - C++ - *C++ written entirely by hand. No copilot, no autocomplete, no LLM.*
- **WhatsApp-chat-analysis** - JavaScript - *Archived - chat analysis experiments.*
- **lna_web** - JavaScript - *Web app - lna-web-three.vercel.app.*
- **BOT-HARI-01** - *Profile repository.*

Footer note: `Want the full picture? The Projects window has the deep dives.` with a button
that opens the Projects window (via a custom event / exported global API).

### 4.6 Resume - title `Document Viewer`, subtitle `Hari_Vinayak_Geepalem_Resume.pdf`

Simulate a PDF/document viewer with a light "paper" inside the dark window:
- Toolbar: filename, page `1 / 1`, zoom −/+, `Download`, `Open PDF` (opens the real file in a
  new tab), `Print`.
- Paper: `#f7f4ef`, dark ink `#1f1c24`, A4-ish proportions, 10.5–11px scaled typography,
  two columns like the real resume:
  - Header: **Geepalem Hari Vinayak**, `Full-Stack Developer`, contact line (email · phone ·
    linkedin · github).
  - SUMMARY, SKILLS (grouped lines), PROJECTS (5 entries: HCLMS, Aifir, NSTR Patrol,
    WhatsApp Chat Analyzer, Stealth Window - with the exact bullets/metrics from the resume),
    EXPERIENCE (INCUXAI, ZAUTOMATE), EDUCATION (VVIT, 2022–2026, CGPA 8.0, hackathon).
- The paper may scroll inside the window; keep it readable, no clipped text.
- Real file for download/open: `assets/docs/Hari_Vinayak_Geepalem_Resume.pdf`.

---

## 5. Files

```
hari-portfolio/
  index.html
  css/style.css
  js/data.js        # content constants (profile, skills, projects, repos)
  js/views.js       # HTML template functions per window
  js/app.js         # window manager, dock, overview, gesture, clock, toasts
  assets/
    icons/*.png     # provided - do not replace
    img/wallpaper.jpg, avatar.png, avatar.jpg, favicon.png
    docs/Hari_Vinayak_Geepalem_Resume.pdf
  README.md         # what it is, how to run, how to deploy, how to edit content
```

- `index.html`: preloads wallpaper, sets title `Hari Vinayak - Full-Stack Developer`,
  meta description, favicon, Google Fonts Ubuntu (400/500/700) + Ubuntu Mono, then loads
  the three JS files at the end (`defer`).
- No `innerHTML` with untrusted data; all data is local constants.
- Use event delegation for dock and windows; keep z-index counter in JS.
- Avoid layout thrash on drag (use `transform: translate()` while dragging, commit
  `left/top` on pointerup, or position via `left/top` with `requestAnimationFrame`).

## 6. Interaction checklist (must all work)

- [ ] Top bar clock ticks in real time, format `Dec 5 22:46`.
- [ ] Each of the 6 dock icons opens its window; second click minimizes; running dots update.
- [ ] Windows: drag (headerbar), raise on click, active/inactive styling, minimize,
      maximize/restore (double-click too), close, cascade placement, clamped on screen.
- [ ] Overview: opens via 3-finger swipe (touch), wheel/trackpad gesture, Super, Activities,
      Apps dock button; shows live window thumbnails; click thumbnail focuses; search filters;
      Esc/click-outside closes; workspace dots render.
- [ ] Contact form builds a working mailto; copy-email shows toast.
- [ ] All external links open in a new tab with `rel="noopener"`.
- [ ] Resume download/open points at the real PDF.
- [ ] Mobile layout (≤860px): bottom dock, sheets, no horizontal overflow.
- [ ] No console errors. Reduced motion respected. Keyboard focus visible.

## 7. Preview / verification (step 5)

Serve with `python3 -m http.server 4173` from the project root and verify with Playwright
(Chromium is cached; `npx playwright` v1.65 works). Capture screenshots of:
1. Desktop with no windows,
2. About window,
3. Projects window (scrolled to show cards),
4. Contact window,
5. GitHub window,
6. Resume window,
7. Activities overview with 2–3 windows open,
8. Mobile viewport 390×844.
Fix anything broken before reporting done.
