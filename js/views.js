/* ============================================================
   HTML templates for every window. All content comes from HARI
   (js/data.js); this file only formats it.
   ============================================================ */
(function () {
  const H = window.HARI;

  const escapeHTML = (value) =>
    String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const icon = (file, alt, cls) =>
    `<img src="assets/icons/${escapeHTML(file)}" alt="${escapeHTML(alt || '')}"${
      cls ? ` class="${escapeHTML(cls)}"` : ''
    } loading="lazy" draggable="false">`;

  const ext = (url, label, cls) =>
    `<a class="${cls || 'btn'}" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

  const chip = (href, img, label, extra) => `
    <a class="chip" href="${escapeHTML(href)}"${extra || ''}>
      ${img ? icon(img, '', 'chip-icon') : ''}
      <span>${escapeHTML(label)}</span>
    </a>`;

  /* ── About ─────────────────────────────────────────────────── */
  function about() {
    const p = H.profile;

    const experience = H.experience
      .map(
        (job) => `
        <article class="timeline-item">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-head">
            <h3>${escapeHTML(job.role)}</h3>
            <span class="timeline-date">${escapeHTML(job.date)}</span>
          </div>
          <div class="timeline-org">${escapeHTML(job.org)}${
            job.place ? ` <span class="timeline-place">· ${escapeHTML(job.place)}</span>` : ''
          }</div>
          <ul>${job.bullets.map((b) => `<li>${escapeHTML(b)}</li>`).join('')}</ul>
        </article>`
      )
      .join('');

    const e = H.education;

    return `
      <div class="view about-view">
        <section class="about-hero">
          <img class="about-avatar" src="${p.avatar}" alt="${escapeHTML(p.displayName)}" draggable="false">
          <div class="about-id">
            <div class="about-eyebrow">${escapeHTML(p.handle)} · Ubuntu 24.04 LTS</div>
            <h1>${escapeHTML(p.fullName)}</h1>
            <div class="about-role">
              <span>${escapeHTML(p.role)}</span>
              <span class="status-pill"><span class="status-dot" aria-hidden="true"></span>${escapeHTML(
                p.status
              )}</span>
            </div>
            <p class="about-tagline">${escapeHTML(p.tagline)}</p>
            <div class="chips">
              ${chip(`mailto:${p.email}`, 'contact.png', 'Email')}
              ${chip(p.linkedin, 'linkedin.png', 'LinkedIn', ' target="_blank" rel="noopener noreferrer"')}
              ${chip(p.github, 'github-white.png', 'GitHub', ' target="_blank" rel="noopener noreferrer"')}
              <a class="chip chip-phone" href="${p.phoneHref}">
                <span class="chip-phone-label">Phone</span><span>${escapeHTML(p.phone)}</span>
              </a>
            </div>
          </div>
        </section>

        <section class="about-summary">
          <h2>Summary</h2>
          <p>${escapeHTML(p.summary)}</p>
        </section>

        <div class="about-columns">
          <section class="about-experience">
            <h2>Experience</h2>
            <div class="timeline">${experience}</div>
          </section>

          <section class="about-education">
            <h2>Education</h2>
            <div class="edu-card">
              <h3>${escapeHTML(e.degree)}</h3>
              <p class="edu-school">${escapeHTML(e.school)}</p>
              <div class="edu-meta">
                <span>${escapeHTML(e.date)}</span>
                <span class="edu-cgpa">CGPA <strong>${escapeHTML(e.cgpa)}</strong></span>
              </div>
              <div class="hackathon-badge"><span aria-hidden="true">★</span>${escapeHTML(e.badge)}</div>
            </div>
          </section>
        </div>

        <div class="quick-facts" aria-label="Quick facts">
          ${H.quickFacts
            .map(
              (fact) => `
              <div class="fact-card">
                <strong>${escapeHTML(fact.value)}</strong>
                <span>${escapeHTML(fact.label)}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>`;
  }

  /* ── Skills ────────────────────────────────────────────────── */
  function skills() {
    const tabs = H.skillCategories
      .map(
        (cat, i) => `
        <button class="skill-tab${i === 0 ? ' is-active' : ''}" type="button"
                role="tab" aria-selected="${i === 0 ? 'true' : 'false'}"
                data-skill-tab="${escapeHTML(cat.id)}" tabindex="${i === 0 ? '0' : '-1'}">
          <span>${escapeHTML(cat.label)}</span>
          <span class="skill-tab-count">${cat.skills.length}</span>
        </button>`
      )
      .join('');

    const panels = H.skillCategories
      .map(
        (cat, i) => `
        <section class="skills-panel${i === 0 ? ' is-active' : ''}" role="tabpanel"
                 data-skill-panel="${escapeHTML(cat.id)}" aria-label="${escapeHTML(cat.label)}">
          <div class="panel-head">
            <h2>${escapeHTML(cat.label)}</h2>
            <span>${cat.skills.length} tools</span>
          </div>
          <div class="skill-grid">
            ${cat.skills
              .map(
                (skill) => `
                <div class="skill-tile">
                  ${
                    skill.icon
                      ? icon(skill.icon, '', 'skill-icon')
                      : `<span class="monogram" aria-hidden="true">${escapeHTML(skill.monogram)}</span>`
                  }
                  <span class="skill-name">${escapeHTML(skill.name)}</span>
                </div>`
              )
              .join('')}
          </div>
        </section>`
      )
      .join('');

    return `
      <div class="view skills-view">
        <div class="terminal" aria-label="Terminal">
          <div class="term-bar" aria-hidden="true">
            <span class="term-dot red"></span><span class="term-dot amber"></span><span class="term-dot green"></span>
            <span class="term-title">hari@ubuntu: ~/skills</span>
          </div>
          <div class="term-body">
            <div class="term-line"><span class="prompt">hari@ubuntu:~$</span> <span class="cmd">neofetch --skills</span></div>
            <div class="term-out">OS: Ubuntu 24.04 LTS · Shell: bash · Editor: VS Code · Focus: full-stack + AI</div>
          </div>
        </div>

        <div class="core-stack">
          <span class="core-stack-label">Core stack</span>
          <span class="core-stack-list">${escapeHTML(H.coreStack)}</span>
        </div>

        <div class="skills-layout">
          <nav class="skills-nav" role="tablist" aria-label="Skill categories" aria-orientation="vertical">
            ${tabs}
          </nav>
          <div class="skills-panels">${panels}</div>
        </div>
      </div>`;
  }

  /* ── Projects ──────────────────────────────────────────────── */
  function projects() {
    const f = H.featuredProject;

    const filterPills = H.projectFilters
      .map(
        (filt, i) => `
        <button class="filter-pill${i === 0 ? ' is-active' : ''}" type="button"
                data-filter="${escapeHTML(filt.id)}" aria-pressed="${i === 0 ? 'true' : 'false'}">
          ${escapeHTML(filt.label)}
        </button>`
      )
      .join('');

    const featuredLinks = f.links
      .map(
        (link) =>
          `<a class="btn ${link.label === 'GitHub' ? 'btn-ghost' : 'btn-primary'}"
              href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(
            link.label
          )} <span aria-hidden="true">↗</span></a>`
      )
      .join('');

    const cards = H.projects
      .map(
        (proj) => `
        <article class="project-card" data-categories="${escapeHTML(proj.categories.join(' '))}">
          <div class="project-card-head">
            ${icon(proj.icon, '', 'project-icon')}
            <div class="project-card-title">
              <h3>${escapeHTML(proj.name)}</h3>
              <div class="project-meta">
                <span class="badge badge-${escapeHTML(proj.categories[0])}">${escapeHTML(proj.badge)}</span>
                <span class="project-year">${escapeHTML(proj.year)}</span>
              </div>
            </div>
          </div>
          <p>${escapeHTML(proj.description)}</p>
          <div class="tech-chips">${proj.tech
            .map((t) => `<span class="tech-chip">${escapeHTML(t)}</span>`)
            .join('')}</div>
          <div class="project-footer">
            ${
              proj.repo
                ? `<a class="project-link" href="${escapeHTML(proj.repo)}" target="_blank"
                     rel="noopener noreferrer">View on GitHub <span aria-hidden="true">↗</span></a>`
                : `<span class="project-private"><span class="private-dot" aria-hidden="true"></span>Private / production</span>`
            }
          </div>
        </article>`
      )
      .join('');

    return `
      <div class="view projects-view">
        <div class="project-toolbar">
          <div class="filters" role="group" aria-label="Filter projects">${filterPills}</div>
          <span class="filter-count" aria-live="polite">${H.projects.length + 1} projects</span>
        </div>

        <article class="project-featured" data-categories="${escapeHTML(f.categories.join(' '))}">
          <div class="project-featured-inner">
            <div class="featured-head">
              ${icon(f.icon, '', 'featured-icon')}
              <div class="featured-title-wrap">
                <div class="badges">
                  <span class="badge badge-open-source">${escapeHTML(f.badge)}</span>
                  <span class="badge">${escapeHTML(f.version)}</span>
                  <span class="badge">${escapeHTML(f.license)}</span>
                  <span class="badge badge-featured">Featured</span>
                </div>
                <h2>${escapeHTML(f.name)}</h2>
                <p class="project-tagline">${escapeHTML(f.tagline)}</p>
              </div>
            </div>
            <div class="featured-body">
              <ul class="feature-bullets">
                ${f.bullets.map((b) => `<li>${escapeHTML(b)}</li>`).join('')}
              </ul>
              <div class="tech-chips">${f.tech
                .map((t) => `<span class="tech-chip">${escapeHTML(t)}</span>`)
                .join('')}</div>
              <div class="project-links">${featuredLinks}</div>
            </div>
          </div>
        </article>

        <div class="project-grid">${cards}</div>
      </div>`;
  }

  /* ── Contact ───────────────────────────────────────────────── */
  function contact() {
    const p = H.profile;

    const row = (href, img, label, value, extra) => `
      <a class="contact-row" href="${escapeHTML(href)}"${extra || ''}>
        <span class="contact-icon">${
          img ? icon(img, '', 'contact-icon-img') : '<span class="contact-monogram">TEL</span>'
        }</span>
        <span class="contact-row-text">
          <span>${escapeHTML(label)}</span>
          <strong>${escapeHTML(value)}</strong>
        </span>
      </a>`;

    return `
      <div class="view contact-view">
        <div class="composer">
          <form class="contact-form" novalidate>
            <div class="composer-bar">
              <span class="composer-title"><strong>New Message</strong><span class="draft-dot" aria-hidden="true"></span></span>
              <span class="composer-hint">Direct message</span>
            </div>
            <div class="composer-fields">
              <div class="field-row">
                <span class="field-label">To</span>
                <input class="field-input" type="email" value="${escapeHTML(
                  p.email
                )}" readonly aria-label="To">
              </div>
              <div class="field-row">
                <span class="field-label">Subject</span>
                <input class="field-input" type="text" name="subject" value="Let's build something" aria-label="Subject">
              </div>
              <div class="field-row message-row">
                <span class="field-label">Message</span>
                <textarea class="field-input" name="message"
                          placeholder="Hi Hari, I'd love to talk about…" aria-label="Message"></textarea>
              </div>
            </div>
            <div class="composer-actions">
              <button class="btn btn-primary" type="submit">Send message</button>
              <button class="btn btn-ghost" type="button" data-action="copy-email">Copy email</button>
              <span class="composer-kbd"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> to send</span>
            </div>
          </form>

          <aside class="contact-side">
            <h2>Direct</h2>
            ${row(`mailto:${p.email}`, 'contact.png', 'Email', p.email)}
            ${row(p.phoneHref, null, 'Phone', p.phone)}
            ${row(p.linkedin, 'linkedin.png', 'LinkedIn', p.linkedinLabel, ' target="_blank" rel="noopener noreferrer"')}
            ${row(p.github, 'github-white.png', 'GitHub', p.handle, ' target="_blank" rel="noopener noreferrer"')}
            ${row(p.resumeFile, 'resume.png', 'Résumé', 'Download PDF', ` download="${p.resumeName}"`)}
            <div class="availability-card">
              <div class="avail-line"><span class="status-dot" aria-hidden="true"></span>Open to full-time roles &amp; freelance</div>
              <div class="avail-note">Replies within a day</div>
              <div class="avail-location">${escapeHTML(p.location)}</div>
            </div>
          </aside>
        </div>
      </div>`;
  }

  /* ── GitHub ────────────────────────────────────────────────── */
  function github() {
    const g = H.github;

    const stats = g.stats
      .map((s) =>
        s.label
          ? `<span><strong>${escapeHTML(s.value)}</strong> ${escapeHTML(s.label)}</span>`
          : `<span><strong>${escapeHTML(s.value)}</strong></span>`
      )
      .join('');

    const repos = g.repos
      .map(
        (repo) => `
        <a class="repo-row" href="${escapeHTML(repo.url)}" target="_blank" rel="noopener noreferrer">
          ${icon('github-white.png', '', 'repo-icon')}
          <span class="repo-main">
            <span class="repo-name">${escapeHTML(repo.name)}</span>
            <span class="repo-desc">${escapeHTML(repo.description)}</span>
            <span class="repo-meta">
              ${
                repo.language
                  ? `<span class="repo-lang"><span class="lang-dot" style="background:${escapeHTML(
                      repo.color
                    )}"></span>${escapeHTML(repo.language)}</span>`
                  : ''
              }
              ${repo.stars > 0 ? `<span class="repo-stars">★ ${repo.stars}</span>` : ''}
            </span>
          </span>
          <span class="repo-ext" aria-hidden="true">↗</span>
        </a>`
      )
      .join('');

    return `
      <div class="view github-view">
        <div class="gh-head">
          <img class="gh-avatar" src="${g.avatar}" alt="${escapeHTML(g.name)}" draggable="false">
          <div class="gh-id">
            <h1>${escapeHTML(g.name)}</h1>
            <div class="gh-handle">@${escapeHTML(g.handle)}</div>
            <p class="gh-bio">${escapeHTML(g.bio)}</p>
          </div>
          ${ext(g.repos[0].url.replace('/LLMBridge', ''), 'Open GitHub ↗', 'btn btn-primary gh-open')}
        </div>

        <div class="gh-stats">${stats}</div>

        <div class="repo-list">${repos}</div>

        <div class="gh-foot">
          <span>Want the full picture? The Projects window has the deep dives.</span>
          <button class="btn btn-ghost" type="button" data-open-app="projects">Open Projects</button>
        </div>
      </div>`;
  }

  /* ── Resume / document viewer ──────────────────────────────── */
  function resume() {
    const p = H.profile;
    const r = H.resume;

    return `
      <div class="view resume-view">
        <div class="doc-toolbar">
          <div class="doc-file">
            ${icon('resume.png', '', 'doc-file-icon')}
            <span>${escapeHTML(p.resumeName)}</span>
          </div>
          <div class="doc-actions">
            <span class="page-indicator">1 / 1</span>
            <button class="doc-btn doc-icon-btn" type="button" data-action="zoom-out" aria-label="Zoom out" title="Zoom out">−</button>
            <span class="zoom-level" data-zoom-level>100%</span>
            <button class="doc-btn doc-icon-btn" type="button" data-action="zoom-in" aria-label="Zoom in" title="Zoom in">+</button>
            <a class="doc-btn" href="${p.resumeFile}" download="${p.resumeName}">Download</a>
            <a class="doc-btn" href="${p.resumeFile}" target="_blank" rel="noopener noreferrer">Open PDF</a>
            <button class="doc-btn" type="button" data-action="print">Print</button>
          </div>
        </div>

        <div class="resume-scroll">
          <article class="resume-paper" id="resume-paper" aria-label="Résumé">
            <header class="paper-head">
              <h1 class="paper-name">${escapeHTML(p.fullName)}</h1>
              <div class="paper-role">${escapeHTML(p.role)}</div>
              <div class="paper-contact">
                <span>${escapeHTML(p.email)}</span><span class="sep">·</span>
                <span>${escapeHTML(p.phone)}</span><span class="sep">·</span>
                <span>linkedin.com/in/harivinayak</span><span class="sep">·</span>
                <span>github.com/BOT-HARI-01</span>
              </div>
            </header>

            <section class="paper-section">
              <h2>Summary</h2>
              <p>${escapeHTML(r.summary)}</p>
            </section>

            <section class="paper-section paper-skills">
              <h2>Skills</h2>
              ${r.skills
                .map(
                  (s) =>
                    `<p><strong>${escapeHTML(s.label)}:</strong> ${escapeHTML(s.value)}</p>`
                )
                .join('')}
            </section>

            <div class="paper-columns">
              <div class="paper-main">
                <section class="paper-section">
                  <h2>Projects</h2>
                  ${r.projects
                    .map(
                      (proj) => `
                      <article class="paper-entry">
                        <div class="paper-entry-head">
                          <h3>${escapeHTML(proj.name)}</h3>
                          <span class="when">${escapeHTML(proj.year)}</span>
                        </div>
                        <div class="paper-tech">${escapeHTML(proj.tech)}</div>
                        <ul>${proj.bullets.map((b) => `<li>${escapeHTML(b)}</li>`).join('')}</ul>
                      </article>`
                    )
                    .join('')}
                </section>
              </div>

              <aside class="paper-side">
                <section class="paper-section">
                  <h2>Experience</h2>
                  ${r.experience
                    .map(
                      (job) => `
                      <article class="paper-entry">
                        <div class="paper-entry-head">
                          <h3>${escapeHTML(job.role)}</h3>
                          <span class="when">${escapeHTML(job.date)}</span>
                        </div>
                        <div class="paper-tech">${escapeHTML(job.org)}${
                          job.place ? ` · ${escapeHTML(job.place)}` : ''
                        }</div>
                        <ul>${job.bullets.map((b) => `<li>${escapeHTML(b)}</li>`).join('')}</ul>
                      </article>`
                    )
                    .join('')}
                </section>

                <section class="paper-section">
                  <h2>Education</h2>
                  <article class="paper-entry">
                    <div class="paper-entry-head">
                      <h3>${escapeHTML(H.education.degree)}</h3>
                      <span class="when">${escapeHTML(H.education.date)}</span>
                    </div>
                    <div class="paper-tech">${escapeHTML(H.education.school)}</div>
                    <p class="paper-line">CGPA: ${escapeHTML(H.education.cgpa)} · ${escapeHTML(
      H.education.badge
    )}</p>
                  </article>
                </section>
              </aside>
            </div>
          </article>
        </div>
      </div>`;
  }

  const renderers = { about, skills, projects, contact, github, resume };

  window.HARI_VIEWS = {
    render(id) {
      const renderer = renderers[id];
      return renderer ? renderer() : '<div class="view"><p>Unknown application.</p></div>';
    },
    escapeHTML,
    icon
  };
})();
