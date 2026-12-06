# Hari Vinayak | Linux Desktop Portfolio

A static portfolio that behaves like **Hari's Ubuntu 24.04 / GNOME desktop**: a Yaru-dark
theme, a live top bar, a translucent dock, draggable windows and a full Activities overview
with live window previews and search.

Built with **vanilla HTML, CSS and JavaScript**, with no frameworks, no build step and no
external icon libraries (aside from the Ubuntu Google Font). All app, brand and skill icons
are the provided PNGs in `assets/icons/`.

## Run locally

```bash
cd hari-portfolio
python3 -m http.server 4173
# open http://localhost:4173
```

Any static file server works. Opening `index.html` via `file://` mostly works too, but a
server is recommended so the résumé PDF opens and downloads correctly.

## Deploy

The project is completely static. Drag the folder into Netlify, Vercel, Cloudflare Pages,
GitHub Pages, or any bucket/CDN. There is nothing to compile.

- **Netlify / Vercel:** publish directory = project root, no build command.
- **Cloudflare Pages:** framework preset = `None`, build command = empty, output = `/`.
- **GitHub Pages:** this repo publishes from the `gh-pages` branch of
  `BOT-HARI-01/BOT-HARI-01` → <https://bot-hari-01.github.io/BOT-HARI-01/>.
  In **Settings → Pages**, set Source = *Deploy from a branch*, Branch = `gh-pages`,
  folder = `/ (root)`. The `main` branch keeps the GitHub profile README.

Branches in this repo:

| Branch | What it holds |
| --- | --- |
| `main` | The GitHub profile README (untouched by the site). |
| `master` | Snapshot of the portfolio before the window-resize/dock-bounds work. |
| `gh-pages` | Current portfolio, served by GitHub Pages. |

## Controls

| Action | How |
| --- | --- |
| Open / focus / minimize an app | Click its dock icon |
| Open apps by keyboard | `Super+1` … `Super+6` |
| Activities overview | Click **Activities**, the **Apps** dock button, press `Super` / `Super+A`, or swipe up (3-finger touch or trackpad / `Ctrl`+wheel) |
| Close Activities | `Esc`, click the wallpaper, swipe down, or scroll down outside the search field |
| Close focused window | `Esc` |
| Move a window | Drag its header bar |
| Resize a window | Drag any edge or corner (windows stay clear of the dock) |
| Snap / tile a window | Drag it to an edge: top = maximize, sides = half screen, corners = quarter screen |
| Maximize / restore | Double-click the header bar or use the window control |
| Switch workspace dot | Click a dot in the overview (visual only) |
| Send a message | `Ctrl`/`Cmd`+`Enter` in the message box |
| Calendar | Click the clock |
| Quick settings | Click the chevron or a tray icon |

## Edit content

Everything shown in the windows comes from **`js/data.js`**:

- `profile`: name, role, links, summary, status and tagline.
- `dockApps`: dock order, window titles, subtitles, icons and default sizes.
- `experience`, `education`, `quickFacts`: About window.
- `skillCategories`, `coreStack`: Skills window.
- `featuredProject`, `projects`, `projectFilters`: Projects window.
- `github`: GitHub profile and repository list.
- `profile.resumeFile`, `profile.resumeName`: the real PDF path and filename used by the Résumé window's Download and Open PDF links.
- `resume`: the prepared copy of the résumé rendered inside the Résumé window.

Markup lives in `js/views.js` (one render function per app) and behavior in `js/app.js`
(window manager, dock, overview, gestures, clock, toasts). Theme tokens and all layout are
in `css/style.css`.

## Structure

```
index.html
css/style.css
js/data.js       content constants
js/views.js      HTML templates per window
js/app.js        window manager, dock, overview, gestures, clock, toasts
assets/icons/    provided PNG icons
assets/img/      wallpaper, avatar, favicon
assets/docs/     Hari_Vinayak_Geepalem_Resume.pdf
README.md
```

## Accessibility & responsiveness

- Semantic buttons, `aria-label`s, `aria-expanded`/`aria-selected` state, visible focus rings.
- `Escape` closes the focused window, popover or overview; the overview search supports
  `↑` / `↓` / `Enter` / `Esc`.
- `prefers-reduced-motion` disables window, overview and toast animations.
- At **≤860px** the dock moves to the bottom and every window becomes a near-fullscreen
  sheet; the desktop itself never scrolls, only the active window body.

## Notes

- The welcome toast appears once per browser (`localStorage` key `hari-welcome`).
- Copy-email uses the Clipboard API with a `execCommand` fallback.
- External links open in a new tab with `rel="noopener noreferrer"`.
- The Résumé window renders a prepared copy of the résumé; Download and Open PDF use the real
  `assets/docs/Hari_Vinayak_Geepalem_Resume.pdf`.
