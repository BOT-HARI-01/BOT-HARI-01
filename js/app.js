/* ============================================================
   Hari's desktop - window manager, dock, overview, gestures.
   Vanilla JS, no dependencies.
   ============================================================ */
(function () {
  'use strict';

  const H = window.HARI;
  const V = window.HARI_VIEWS;
  const esc = V.escapeHTML;

  const desktop = document.getElementById('desktop');
  const windowsRoot = document.getElementById('windows');
  const dock = document.getElementById('dock');
  const overview = document.getElementById('overview');
  const overviewContent = document.getElementById('overview-content');
  const searchInput = document.getElementById('overview-search');
  const searchResults = document.getElementById('overview-results');
  const activitiesBtn = document.getElementById('activities-btn');
  const appsBtn = document.getElementById('apps-btn');
  const clockEl = document.getElementById('clock');
  const clockBtn = document.getElementById('clock-btn');
  const calendarPopover = document.getElementById('calendar-popover');
  const calTitle = document.getElementById('cal-title');
  const calGrid = document.getElementById('cal-grid');
  const quickBtn = document.getElementById('quick-settings-btn');
  const quickSettings = document.getElementById('quick-settings');
  const toastsEl = document.getElementById('toasts');
  const workspaceStrip = document.getElementById('workspace-strip');
  const hintEl = document.getElementById('desktop-hint');
  const snapPreview = document.getElementById('snap-preview');

  const isMobile = () => window.matchMedia('(max-width: 860px)').matches;
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));

  const appById = new Map(H.dockApps.map((app) => [app.id, app]));

  const state = {
    windows: new Map(),
    zIndex: 20,
    activeId: null,
    cascade: 0,
    overviewOpen: false,
    overviewTimer: null,
    searchItems: [],
    searchSelected: -1,
    calendarDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    wasMobile: isMobile()
  };

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_LONG = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ==========================================================
     Geometry
     ========================================================== */

  // The usable desktop: below the top bar, to the right of the dock, and clear
  // of the bottom edge (or above the bottom dock on mobile). Windows never
  // leave this area, so they can't slide under the dock.
  function workArea() {
    const mobile = isMobile();
    if (mobile) {
      const dockTop = dock ? dock.getBoundingClientRect().top : window.innerHeight - 64;
      const top = 40;
      const bottom = Math.max(top + 200, dockTop - 8);
      return {
        left: 8,
        top,
        right: window.innerWidth - 8,
        bottom,
        width: Math.max(240, window.innerWidth - 16),
        height: Math.max(200, bottom - top)
      };
    }
    const dockRight = dock ? dock.getBoundingClientRect().right : 76;
    const left = Math.max(12, Math.round(dockRight) + 16);
    const top = 44;
    const right = window.innerWidth - 12;
    const bottom = window.innerHeight - 12;
    return {
      left,
      top,
      right,
      bottom,
      width: Math.max(300, right - left),
      height: Math.max(220, bottom - top)
    };
  }

  function desktopArea() {
    return workArea();
  }

  function sheetRect() {
    const area = workArea();
    return { left: area.left, top: area.top, width: area.width, height: area.height };
  }

  function desktopMaxRect() {
    const area = workArea();
    return { left: area.left, top: area.top, width: area.width, height: area.height };
  }

  function mobileMaxRect() {
    return sheetRect();
  }

  function clampRect(rect) {
    const mobile = isMobile();
    const area = workArea();
    const maxWidth = Math.max(240, area.right - area.left);
    const maxHeight = Math.max(200, area.bottom - area.top);
    const minWidth = Math.min(mobile ? 280 : 360, maxWidth);
    const minHeight = Math.min(mobile ? 320 : 260, maxHeight);
    const width = clamp(rect.width, minWidth, maxWidth);
    const height = clamp(rect.height, minHeight, maxHeight);
    const left = clamp(rect.left, area.left, Math.max(area.left, area.right - width));
    const top = clamp(rect.top, area.top, Math.max(area.top, area.bottom - height));
    return { left, top, width, height };
  }

  /* Snap targets: dragging a window to a screen edge tiles it like GNOME.
     Top = maximize, left/right = half screen, corners = quarter screen. */
  function snapTargetFor(x, y) {
    const area = workArea();
    const edge = 14;
    const nearTop = y <= area.top + edge;
    const nearBottom = y >= area.bottom - edge;
    const nearLeft = x <= area.left + edge;
    const nearRight = x >= area.right - edge;
    if (nearTop) {
      if (nearLeft) return 'tl';
      if (nearRight) return 'tr';
      return 'top';
    }
    if (nearBottom) {
      if (nearLeft) return 'bl';
      if (nearRight) return 'br';
    }
    if (nearLeft) return 'left';
    if (nearRight) return 'right';
    return null;
  }

  function snapRectFor(target) {
    const area = workArea();
    const midX = area.left + Math.round(area.width / 2);
    const midY = area.top + Math.round(area.height / 2);
    if (target === 'top') {
      return { left: area.left, top: area.top, width: area.width, height: area.height };
    }
    if (target === 'left') {
      return { left: area.left, top: area.top, width: midX - area.left, height: area.height };
    }
    if (target === 'right') {
      return { left: midX, top: area.top, width: area.right - midX, height: area.height };
    }
    if (target === 'tl') {
      return {
        left: area.left,
        top: area.top,
        width: midX - area.left,
        height: midY - area.top
      };
    }
    if (target === 'tr') {
      return {
        left: midX,
        top: area.top,
        width: area.right - midX,
        height: midY - area.top
      };
    }
    if (target === 'bl') {
      return {
        left: area.left,
        top: midY,
        width: midX - area.left,
        height: area.bottom - midY
      };
    }
    if (target === 'br') {
      return {
        left: midX,
        top: midY,
        width: area.right - midX,
        height: area.bottom - midY
      };
    }
    return { left: area.left, top: area.top, width: area.width, height: area.height };
  }

  function showSnapPreview(target) {
    if (!snapPreview) return;
    const rect = snapRectFor(target);
    snapPreview.style.left = `${rect.left}px`;
    snapPreview.style.top = `${rect.top}px`;
    snapPreview.style.width = `${rect.width}px`;
    snapPreview.style.height = `${rect.height}px`;
    snapPreview.classList.add('visible');
    snapPreview.classList.toggle('tiled', target !== 'top');
  }

  function hideSnapPreview() {
    if (!snapPreview) return;
    snapPreview.classList.remove('visible', 'tiled');
  }

  function applySnap(entry, target, fromRect) {
    const el = entry.el;
    el.classList.remove('dragging');
    el.style.transform = '';
    if (target === 'top') {
      entry.prevRect = { ...fromRect };
      entry.maximized = true;
      el.classList.add('maximized');
      applyRect(entry, desktopMaxRect(), true);
      setMaxButton(entry, true);
    } else {
      const rect = snapRectFor(target);
      entry.maximized = false;
      el.classList.remove('maximized');
      applyRect(entry, rect, true);
      entry.desktopRect = { ...rect };
      setMaxButton(entry, false);
    }
    if (state.overviewOpen) setTimeout(renderOverviewContent, 210);
  }

  function centeredRect(app, offset) {
    const area = desktopArea();
    const width = Math.min(app.width, area.width);
    const height = Math.min(app.height, area.height);
    const shift = offset || 0;
    return clampRect({
      left: area.left + (area.width - width) / 2 + shift,
      top: area.top + (area.height - height) / 2 + shift,
      width,
      height
    });
  }

  function currentRect(entry) {
    return {
      left: entry.el.offsetLeft,
      top: entry.el.offsetTop,
      width: entry.el.offsetWidth,
      height: entry.el.offsetHeight
    };
  }

  function applyRect(entry, rect, animate) {
    const el = entry.el;
    if (animate && !reducedMotion()) {
      el.classList.add('geometry-anim');
      clearTimeout(entry.geometryTimer);
      entry.geometryTimer = setTimeout(() => el.classList.remove('geometry-anim'), 240);
    }
    el.style.left = `${Math.round(rect.left)}px`;
    el.style.top = `${Math.round(rect.top)}px`;
    el.style.width = `${Math.round(rect.width)}px`;
    el.style.height = `${Math.round(rect.height)}px`;
    entry.rect = { ...rect };
    requestAnimationFrame(() => updateScrollInfo(entry));
  }

  function updateScrollInfo(entry) {
    if (!entry || !entry.el) return;
    const body = entry.el.querySelector('.window-body');
    if (!body) return;
    const scrollable = body.scrollHeight > body.clientHeight + 2;
    const atEnd =
      !scrollable || body.scrollTop + body.clientHeight >= body.scrollHeight - 2;
    entry.el.classList.toggle('has-scroll', scrollable);
    entry.el.classList.toggle('scroll-end', atEnd);
    if (entry.resumeUpdate) entry.resumeUpdate();
  }

  /* ==========================================================
     Dock state
     ========================================================== */

  function updateDock() {
    dock.querySelectorAll('.dock-item[data-app]').forEach((item) => {
      const entry = state.windows.get(item.dataset.app);
      item.classList.toggle('has-open', Boolean(entry));
      item.classList.toggle(
        'is-active',
        Boolean(entry) && !entry.minimized && state.activeId === item.dataset.app
      );
    });
    activitiesBtn.classList.toggle('active', state.overviewOpen);
    activitiesBtn.setAttribute('aria-expanded', String(state.overviewOpen));
    appsBtn.setAttribute('aria-expanded', String(state.overviewOpen));
  }

  function dockIconCenter(id) {
    const item = dock.querySelector(`.dock-item[data-app="${id}"]`);
    if (!item) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const r = item.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /* ==========================================================
     Window manager
     ========================================================== */

  function windowTitleMarkup(app) {
    return `
      <div class="window-title">
        <img class="window-app-icon" src="assets/icons/${esc(app.icon)}" alt="" draggable="false">
        <span class="window-title-text">
          <span class="window-title-main">${esc(app.title)}</span>
          <span class="window-subtitle">${esc(app.subtitle)}</span>
        </span>
      </div>`;
  }

  function controlsMarkup() {
    return `
      <div class="window-controls" role="group" aria-label="Window controls">
        <button class="win-btn" type="button" data-action="minimize" aria-label="Minimize" title="Minimize">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 10.5h8"/></svg>
        </button>
        <button class="win-btn win-max" type="button" data-action="maximize" aria-label="Maximize" title="Maximize">
          <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.2"/></svg>
        </button>
        <button class="win-btn win-close" type="button" data-action="close" aria-label="Close" title="Close">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 5l6 6M11 5l-6 6"/></svg>
        </button>
      </div>`;
  }

  function resizeHandlesMarkup() {
    return ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
      .map((dir) => `<span class="resize-handle ${dir}" data-resize="${dir}" aria-hidden="true"></span>`)
      .join('');
  }

  function openWindow(id, options) {
    if (!appById.has(id)) return;
    const existing = state.windows.get(id);
    if (existing) {
      if (existing.closing) return;
      if (state.overviewOpen) closeOverview();
      if (existing.minimized) restoreWindow(existing);
      focusWindow(id);
      return;
    }

    if (state.overviewOpen) closeOverview();

    const app = appById.get(id);
    const el = document.createElement('section');
    el.className = 'window';
    el.dataset.app = id;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', app.title);
    el.setAttribute('tabindex', '-1');
    el.innerHTML = `
      <header class="window-header">
        ${windowTitleMarkup(app)}
        ${controlsMarkup()}
      </header>
      <div class="window-body">${V.render(id)}</div>
      ${resizeHandlesMarkup()}`;

    let rect;
    if (isMobile()) {
      rect = sheetRect();
    } else {
      rect = centeredRect(app, state.cascade % 4 === 0 ? 0 : (state.cascade % 4) * 26);
      state.cascade += 1;
    }

    const entry = {
      app,
      el,
      minimized: false,
      maximized: false,
      closing: false,
      prevRect: null,
      desktopRect: isMobile() ? null : { ...rect },
      rect: { ...rect },
      zoom: 1
    };

    applyRect(entry, rect, false);
    el.style.zIndex = String(state.zIndex + 1);
    state.windows.set(id, entry);
    windowsRoot.appendChild(el);

    bindWindow(entry);
    bindContent(entry);
    focusWindow(id);
    animateOpening(entry);
    updateDock();

    if (options && options.focus === false) el.blur();
  }

  function focusWindow(id) {
    const entry = state.windows.get(id);
    if (!entry || entry.closing) return;
    if (entry.minimized) restoreWindow(entry);
    state.activeId = id;
    state.windows.forEach((win, key) => win.el.classList.toggle('active', key === id));
    entry.el.style.zIndex = String(++state.zIndex);
    if (document.activeElement !== entry.el) entry.el.focus({ preventScroll: true });
    updateDock();
  }

  function topWindowEntry() {
    let top = null;
    state.windows.forEach((entry) => {
      if (entry.minimized || entry.closing) return;
      if (!top) {
        top = entry;
        return;
      }
      const z = Number(entry.el.style.zIndex) || 0;
      const tz = Number(top.el.style.zIndex) || 0;
      if (z > tz) top = entry;
    });
    return top;
  }

  function focusTopWindow() {
    if (state.overviewOpen) return;
    const top = topWindowEntry();
    if (top) focusWindow(top.app.id);
    else {
      state.activeId = null;
      state.windows.forEach((entry) => entry.el.classList.remove('active'));
      updateDock();
    }
  }

  function animateOpening(entry) {
    if (reducedMotion()) return;
    const el = entry.el;
    const item = dock.querySelector(`.dock-item[data-app="${entry.app.id}"]`);
    if (item) {
      const wr = el.getBoundingClientRect();
      const dr = item.getBoundingClientRect();
      if (wr.width && wr.height) {
        const ox = ((dr.left + dr.width / 2 - wr.left) / wr.width) * 100;
        const oy = ((dr.top + dr.height / 2 - wr.top) / wr.height) * 100;
        el.style.transformOrigin = `${clamp(ox, -20, 120)}% ${clamp(oy, -20, 120)}%`;
      }
    }
    el.classList.add('opening');
    const done = () => {
      el.classList.remove('opening');
      el.style.transformOrigin = '';
    };
    el.addEventListener('animationend', done, { once: true });
    setTimeout(done, 280);
  }

  function bindWindow(entry) {
    const el = entry.el;

    el.addEventListener(
      'pointerdown',
      () => {
        if (!entry.closing && !entry.minimized && state.activeId !== entry.app.id) {
          focusWindow(entry.app.id);
        }
      },
      true
    );

    const header = el.querySelector('.window-header');
    const controls = el.querySelector('.window-controls');

    controls.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      event.stopPropagation();
      const action = button.dataset.action;
      if (action === 'minimize') minimizeWindow(entry);
      else if (action === 'maximize') toggleMaximize(entry);
      else if (action === 'close') closeWindow(entry);
    });

    header.addEventListener('dblclick', (event) => {
      if (event.target.closest('.window-controls')) return;
      if (entry.closing || entry.minimized) return;
      toggleMaximize(entry);
    });

    header.addEventListener('pointerdown', (event) => startDrag(entry, event));

    el.querySelectorAll('[data-resize]').forEach((handle) => {
      handle.addEventListener('pointerdown', (event) => startResize(entry, event, handle.dataset.resize));
    });
  }

  function startDrag(entry, event) {
    if (event.button !== 0 || isMobile() || entry.maximized || entry.minimized || entry.closing) return;
    if (event.target.closest('.window-controls')) return;

    const el = entry.el;
    const rect = currentRect(entry);
    const area = workArea();
    const startX = event.clientX;
    const startY = event.clientY;
    let started = false;
    let snapTarget = null;
    let nx = rect.left;
    let ny = rect.top;
    let frame = null;

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!started) {
        if (Math.abs(dx) + Math.abs(dy) < 3) return;
        started = true;
        el.classList.add('dragging');
        el.style.transform = 'translate(0px, 0px)';
      }
      nx = clamp(rect.left + dx, area.left, Math.max(area.left, area.right - rect.width));
      ny = clamp(rect.top + dy, area.top, Math.max(area.top, area.bottom - rect.height));

      snapTarget = snapTargetFor(ev.clientX, ev.clientY);
      if (snapTarget) showSnapPreview(snapTarget);
      else hideSnapPreview();

      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        el.style.transform = `translate(${nx - rect.left}px, ${ny - rect.top}px)`;
      });
    };

    const finishDrag = (cancelled) => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onCancel);
      if (frame) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      hideSnapPreview();
      if (!started) {
        el.classList.remove('dragging');
        el.style.transform = '';
        return;
      }
      if (snapTarget && !cancelled) {
        applySnap(entry, snapTarget, rect);
        return;
      }
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
      el.style.transform = '';
      entry.rect = { left: nx, top: ny, width: rect.width, height: rect.height };
      entry.desktopRect = { ...entry.rect };
      requestAnimationFrame(() => el.classList.remove('dragging'));
      if (state.overviewOpen) renderOverviewContent();
    };

    const onUp = () => finishDrag(false);
    const onCancel = () => finishDrag(true);

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  }

  function startResize(entry, event, dir) {
    if (event.button !== 0 || isMobile() || entry.maximized || entry.minimized || entry.closing) return;
    event.preventDefault();
    event.stopPropagation();

    const el = entry.el;
    const rect = currentRect(entry);
    const area = workArea();
    const startX = event.clientX;
    const startY = event.clientY;
    const minWidth = Math.min(360, area.right - area.left);
    const minHeight = Math.min(260, area.bottom - area.top);
    let next = { ...rect };

    el.classList.add('resizing');
    document.body.style.userSelect = 'none';

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      let { left, top, width, height } = rect;

      if (dir.includes('e')) {
        width = clamp(rect.width + dx, minWidth, area.right - rect.left);
      }
      if (dir.includes('s')) {
        height = clamp(rect.height + dy, minHeight, area.bottom - rect.top);
      }
      if (dir.includes('w')) {
        const right = rect.left + rect.width;
        left = clamp(rect.left + dx, area.left, right - minWidth);
        width = right - left;
      }
      if (dir.includes('n')) {
        const bottom = rect.top + rect.height;
        top = clamp(rect.top + dy, area.top, bottom - minHeight);
        height = bottom - top;
      }

      next = { left, top, width, height };
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      el.style.width = `${width}px`;
      el.style.height = `${height}px`;
    };

    const finishResize = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', finishResize);
      document.removeEventListener('pointercancel', finishResize);
      el.classList.remove('resizing');
      document.body.style.userSelect = '';
      next = {
        left: Math.round(next.left),
        top: Math.round(next.top),
        width: Math.round(next.width),
        height: Math.round(next.height)
      };
      el.style.left = `${next.left}px`;
      el.style.top = `${next.top}px`;
      el.style.width = `${next.width}px`;
      el.style.height = `${next.height}px`;
      entry.rect = { ...next };
      entry.desktopRect = { ...next };
      if (typeof updateScrollInfo === 'function') updateScrollInfo(entry);
      if (state.overviewOpen) renderOverviewContent();
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', finishResize);
    document.addEventListener('pointercancel', finishResize);
  }

  function minimizeWindow(entry) {
    if (entry.minimized || entry.closing) return;
    const el = entry.el;
    const rect = el.getBoundingClientRect();
    const target = dockIconCenter(entry.app.id);
    el.style.setProperty('--min-x', `${target.x - (rect.left + rect.width / 2)}px`);
    el.style.setProperty('--min-y', `${target.y - (rect.top + rect.height / 2)}px`);

    entry.minimized = true;
    if (state.activeId === entry.app.id) state.activeId = null;
    el.classList.remove('active', 'opening', 'restoring');
    el.classList.add('minimizing');
    updateDock();

    const finish = () => {
      if (!entry.minimized) return;
      el.style.display = 'none';
      el.classList.remove('minimizing');
      el.style.transform = '';
      el.style.opacity = '';
    };

    if (reducedMotion()) finish();
    else setTimeout(finish, 245);

    if (!state.overviewOpen) {
      setTimeout(() => {
        if (!state.activeId) focusTopWindow();
      }, reducedMotion() ? 0 : 60);
    }
  }

  function restoreWindow(entry) {
    if (!entry.minimized || entry.closing) return;
    const el = entry.el;
    const rect = entry.rect || { left: 0, top: 0, width: 400, height: 300 };
    const target = dockIconCenter(entry.app.id);
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    el.style.setProperty('--min-x', `${target.x - cx}px`);
    el.style.setProperty('--min-y', `${target.y - cy}px`);
    el.style.display = '';
    entry.minimized = false;
    el.classList.remove('minimizing', 'closing');

    if (!reducedMotion()) {
      el.classList.add('restoring');
      setTimeout(() => el.classList.remove('restoring'), 260);
    }
    focusWindow(entry.app.id);
  }

  function closeWindow(entry) {
    if (entry.closing) return;
    entry.closing = true;
    const el = entry.el;
    el.classList.add('closing');

    const finish = () => {
      el.remove();
      if (entry.resizeObserver) entry.resizeObserver.disconnect();
      if (state.windows.get(entry.app.id) === entry) state.windows.delete(entry.app.id);
      if (state.activeId === entry.app.id) state.activeId = null;
      updateDock();
      if (state.overviewOpen) renderOverviewContent();
      if (!state.overviewOpen) focusTopWindow();
    };

    if (reducedMotion()) finish();
    else setTimeout(finish, 160);
  }

  function toggleMaximize(entry) {
    if (entry.minimized || entry.closing) return;
    const el = entry.el;

    if (!entry.maximized) {
      entry.prevRect = currentRect(entry);
      entry.maximized = true;
      el.classList.add('maximized');
      applyRect(entry, isMobile() ? mobileMaxRect() : desktopMaxRect(), true);
      setMaxButton(entry, true);
    } else {
      entry.maximized = false;
      el.classList.remove('maximized');
      const restore = entry.prevRect || centeredRect(entry.app, 0);
      const rect = isMobile() ? sheetRect() : clampRect(restore);
      applyRect(entry, rect, true);
      entry.desktopRect = isMobile() ? null : { ...rect };
      setMaxButton(entry, false);
    }
    if (state.overviewOpen) setTimeout(renderOverviewContent, 210);
  }

  function setMaxButton(entry, maximized) {
    const button = entry.el.querySelector('[data-action="maximize"]');
    if (!button) return;
    button.setAttribute('aria-label', maximized ? 'Restore' : 'Maximize');
    button.setAttribute('title', maximized ? 'Restore' : 'Maximize');
    button.innerHTML = maximized
      ? '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="5.5" width="7" height="7" rx="1"/><path d="M5.5 3.5h7v7"/></svg>'
      : '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.2"/></svg>';
  }

  /* ==========================================================
     App-specific bindings
     ========================================================== */

  function bindContent(entry) {
    const body = entry.el.querySelector('.window-body');
    const id = entry.app.id;
    if (!body) return;

    if (id === 'skills') bindSkills(body);
    else if (id === 'projects') bindProjects(body, entry);
    else if (id === 'contact') bindContact(body);
    else if (id === 'resume') bindResume(entry, body);

    body.addEventListener('scroll', () => updateScrollInfo(entry), { passive: true });
    requestAnimationFrame(() => updateScrollInfo(entry));
    if ('ResizeObserver' in window) {
      entry.resizeObserver = new ResizeObserver(() => updateScrollInfo(entry));
      entry.resizeObserver.observe(body);
      if (body.firstElementChild) entry.resizeObserver.observe(body.firstElementChild);
    }
  }

  function bindSkills(body) {
    const tabs = Array.from(body.querySelectorAll('[data-skill-tab]'));
    const panels = Array.from(body.querySelectorAll('[data-skill-panel]'));
    if (!tabs.length) return;

    const activate = (tab) => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.skillPanel === tab.dataset.skillTab);
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const last = tabs.length - 1;
        let next = index;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = last;
        activate(tabs[next]);
        tabs[next].focus();
      });
    });
  }

  function bindProjects(body, entry) {
    const pills = Array.from(body.querySelectorAll('.filter-pill'));
    const cards = Array.from(body.querySelectorAll('.project-featured, .project-card'));
    const count = body.querySelector('.filter-count');
    if (!pills.length) return;

    const applyFilter = (filter) => {
      let visible = 0;
      cards.forEach((card) => {
        const categories = (card.dataset.categories || '').split(/\s+/);
        const show = filter === 'all' || categories.includes(filter);
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (count) count.textContent = `${visible} project${visible === 1 ? '' : 's'}`;
      requestAnimationFrame(() => updateScrollInfo(entry));
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', String(active));
        });
        applyFilter(pill.dataset.filter);
      });
    });
  }

  function bindContact(body) {
    const form = body.querySelector('.contact-form');
    if (!form) return;
    const textarea = form.querySelector('textarea');

    const send = () => {
      const subjectField = form.elements.subject;
      const messageField = form.elements.message;
      const subject = (subjectField && subjectField.value.trim()) || "Let's build something";
      const message = (messageField && messageField.value) || '';
      const href =
        `mailto:${H.profile.email}?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(message)}`;
      form.dataset.mailto = href;

      showToast({
        icon: 'contact.png',
        title: 'Opening your mail app',
        body: `If nothing happens, email ${H.profile.email}.`
      });

      const link = document.createElement('a');
      link.href = href;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => link.remove(), 0);
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      send();
    });

    if (textarea) {
      textarea.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
          event.preventDefault();
          form.requestSubmit();
        }
      });
    }

    const copyButton = body.querySelector('[data-action="copy-email"]');
    if (copyButton) copyButton.addEventListener('click', copyEmail);
  }

  function bindResume(entry, body) {
    const paper = body.querySelector('.resume-paper');
    const level = body.querySelector('[data-zoom-level]');
    if (!paper) return;

    const applyZoom = () => {
      paper.style.setProperty('--paper-zoom', entry.zoom.toFixed(2));
      if (level) level.textContent = `${Math.round(entry.zoom * 100)}%`;
      if (entry.resumeUpdate) requestAnimationFrame(entry.resumeUpdate);
    };
    applyZoom();

    body.querySelectorAll('[data-action="zoom-in"], [data-action="zoom-out"]').forEach((button) => {
      button.addEventListener('click', () => {
        const step = button.dataset.action === 'zoom-in' ? 0.1 : -0.1;
        entry.zoom = clamp(Math.round((entry.zoom + step) * 10) / 10, 0.7, 1.4);
        applyZoom();
      });
    });

    const printButton = body.querySelector('[data-action="print"]');
    if (printButton) printButton.addEventListener('click', () => window.print());

    const scroll = body.querySelector('.resume-scroll');
    if (scroll) {
      entry.resumeUpdate = () => {
        const more =
          scroll.scrollHeight > scroll.clientHeight + 2 &&
          scroll.scrollTop + scroll.clientHeight < scroll.scrollHeight - 2;
        entry.el.classList.toggle('resume-more', more);
      };
      scroll.addEventListener('scroll', entry.resumeUpdate, { passive: true });
      requestAnimationFrame(entry.resumeUpdate);
    }
  }

  async function copyEmail() {
    let copied = false;
    try {
      await navigator.clipboard.writeText(H.profile.email);
      copied = true;
    } catch (error) {
      try {
        const field = document.createElement('textarea');
        field.value = H.profile.email;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.left = '-9999px';
        document.body.appendChild(field);
        field.select();
        copied = document.execCommand('copy');
        field.remove();
      } catch (fallbackError) {
        copied = false;
      }
    }
    showToast({
      icon: 'contact.png',
      title: 'Copied',
      body: `${H.profile.email} is on your clipboard.`
    });
    return copied;
  }

  /* ==========================================================
     Dock + shortcuts
     ========================================================== */

  function handleDockApp(id) {
    const entry = state.windows.get(id);
    if (state.overviewOpen) closeOverview();
    if (!entry) {
      openWindow(id);
      return;
    }
    if (entry.closing) return;
    if (entry.minimized) {
      restoreWindow(entry);
      return;
    }
    if (state.activeId === id) minimizeWindow(entry);
    else focusWindow(id);
  }

  dock.addEventListener('click', (event) => {
    dismissHint();
    if (event.target.closest('#apps-btn')) {
      toggleOverview();
      return;
    }
    const item = event.target.closest('.dock-item[data-app]');
    if (item) handleDockApp(item.dataset.app);
  });

  let metaPressed = false;
  let metaCombination = false;

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!calendarPopover.hidden) {
        closeCalendar();
        return;
      }
      if (!quickSettings.hidden) {
        closeQuickSettings();
        return;
      }
      if (state.overviewOpen) {
        if (searchInput.value) {
          event.preventDefault();
          clearSearch();
          searchInput.focus({ preventScroll: true });
        } else {
          closeOverview();
        }
        return;
      }
      if (state.activeId) {
        const entry = state.windows.get(state.activeId);
        if (entry && !entry.minimized && !entry.closing) closeWindow(entry);
      }
      return;
    }

    if (event.key === 'Meta') {
      metaPressed = true;
      metaCombination = false;
    }

    if (!event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key.toLowerCase() === 'a') {
      event.preventDefault();
      metaCombination = true;
      toggleOverview();
      return;
    }

    if (/^[1-6]$/.test(event.key)) {
      event.preventDefault();
      metaCombination = true;
      const app = H.dockApps[Number(event.key) - 1];
      if (app) {
        if (state.overviewOpen) closeOverview();
        openWindow(app.id);
      }
    }
  });

  document.addEventListener('keyup', (event) => {
    if (event.key !== 'Meta') return;
    if (metaPressed && !metaCombination) toggleOverview();
    metaPressed = false;
    metaCombination = false;
  });

  /* ==========================================================
     Activities overview
     ========================================================== */

  function openOverview() {
    if (state.overviewOpen) return;
    clearTimeout(state.overviewTimer);
    state.overviewOpen = true;
    overview.hidden = false;
    overview.classList.remove('closing', 'open');
    document.body.classList.add('overview-active');
    windowsRoot.inert = true;
    dismissHint();
    closeCalendar();
    closeQuickSettings();
    clearSearch();
    renderOverviewContent();
    updateDock();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (state.overviewOpen) overview.classList.add('open');
      });
    });

    if (!isMobile()) {
      setTimeout(() => {
        if (state.overviewOpen) searchInput.focus({ preventScroll: true });
      }, 90);
    }
  }

  function closeOverview() {
    if (!state.overviewOpen) return;
    state.overviewOpen = false;
    overview.classList.remove('open');
    overview.classList.add('closing');
    document.body.classList.remove('overview-active');
    windowsRoot.inert = false;
    searchInput.blur();
    updateDock();

    const finish = () => {
      if (state.overviewOpen) return;
      overview.hidden = true;
      overview.classList.remove('closing');
      overviewContent.innerHTML = '';
    };

    clearTimeout(state.overviewTimer);
    if (reducedMotion()) finish();
    else state.overviewTimer = setTimeout(finish, 220);
  }

  function toggleOverview() {
    if (state.overviewOpen) closeOverview();
    else openOverview();
  }

  activitiesBtn.addEventListener('click', toggleOverview);

  overview.addEventListener('click', (event) => {
    if (
      event.target.closest(
        '.overview-thumb, .overview-search-wrap, .overview-footer, .overview-app-btn, .overview-empty'
      )
    ) {
      return;
    }
    closeOverview();
  });

  function renderWorkspaces() {
    if (!workspaceStrip) return;
    workspaceStrip.innerHTML = '';
    for (let i = 1; i <= 4; i += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `workspace-dot${i === 1 ? ' active' : ''}`;
      button.dataset.workspace = String(i);
      button.setAttribute('aria-label', `Workspace ${i}`);
      button.setAttribute('aria-pressed', String(i === 1));
      button.addEventListener('click', () => {
        workspaceStrip.querySelectorAll('.workspace-dot').forEach((dot) => {
          const active = dot === button;
          dot.classList.toggle('active', active);
          dot.setAttribute('aria-pressed', String(active));
        });
      });
      workspaceStrip.appendChild(button);
    }
  }

  function renderOverviewContent() {
    if (!overviewContent) return;
    overviewContent.innerHTML = '';
    const entries = Array.from(state.windows.values());

    if (!entries.length) {
      const wrap = document.createElement('div');
      wrap.className = 'overview-empty';
      wrap.innerHTML = `
        <p>No windows open. Pick an app from the dock</p>
        <div class="overview-app-grid">
          ${H.dockApps
            .map(
              (app) => `
              <button class="overview-app-btn" type="button" data-app-grid="${esc(app.id)}">
                <img src="assets/icons/${esc(app.icon)}" alt="" draggable="false">
                <span>${esc(app.label)}</span>
              </button>`
            )
            .join('')}
        </div>`;
      wrap.querySelectorAll('[data-app-grid]').forEach((button) => {
        button.addEventListener('click', () => {
          const id = button.dataset.appGrid;
          closeOverview();
          setTimeout(() => openWindow(id), reducedMotion() ? 0 : 120);
        });
      });
      overviewContent.appendChild(wrap);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'overview-windows';

    entries.forEach((entry) => {
      const card = document.createElement('div');
      card.className = 'overview-thumb';
      card.dataset.app = entry.app.id;

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'thumb-close';
      close.setAttribute('aria-label', `Close ${entry.app.title}`);
      close.textContent = '×';

      const preview = document.createElement('button');
      preview.type = 'button';
      preview.className = 'thumb-preview';
      preview.setAttribute('aria-label', `Show ${entry.app.title}`);

      const canvas = document.createElement('span');
      canvas.className = 'thumb-canvas';

      const clone = entry.el.cloneNode(true);
      clone.removeAttribute('style');
      clone.classList.remove(
        'active', 'maximized', 'minimizing', 'opening', 'restoring', 'closing', 'dragging',
        'geometry-anim', 'has-scroll', 'scroll-end'
      );
      clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      clone.querySelectorAll('a, button, input, textarea, select, [tabindex]').forEach((node) => {
        node.setAttribute('tabindex', '-1');
        if (node.tagName === 'BUTTON') node.type = 'button';
      });
      clone.setAttribute('aria-hidden', 'true');

      const rect = entry.rect || currentRect(entry);
      clone.style.width = `${rect.width}px`;
      clone.style.height = `${rect.height}px`;
      clone.style.display = 'flex';

      canvas.appendChild(clone);
      preview.appendChild(canvas);

      const title = document.createElement('span');
      title.className = 'thumb-title';
      title.textContent = entry.app.title;

      card.append(close, preview, title);
      grid.appendChild(card);

      preview.addEventListener('click', () => {
        closeOverview();
        focusWindow(entry.app.id);
      });

      close.addEventListener('click', (event) => {
        event.stopPropagation();
        closeWindow(entry);
      });
    });

    overviewContent.appendChild(grid);

    // Scale each live clone down into its preview card.
    grid.querySelectorAll('.thumb-preview').forEach((preview) => {
      const canvas = preview.querySelector('.thumb-canvas');
      const clone = canvas && canvas.querySelector('.window');
      if (!canvas || !clone) return;
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      const w = parseFloat(clone.style.width) || 1;
      const h = parseFloat(clone.style.height) || 1;
      if (!cw || !ch) return;
      const scale = Math.min(cw / w, ch / h);
      const x = (cw - w * scale) / 2;
      const y = (ch - h * scale) / 2;
      clone.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    });
  }

  function searchScore(app, entry, query) {
    const label = app.label.toLowerCase();
    const title = app.title.toLowerCase();
    const subtitle = (app.subtitle || '').toLowerCase();
    const keywords = (app.keywords || '').toLowerCase();
    if (label === query) return 100;
    if (label.startsWith(query)) return 92;
    if (label.includes(query)) return 80;
    if (title.startsWith(query)) return 70;
    if (title.includes(query)) return 62;
    if (subtitle.includes(query)) return 50;
    if (keywords.includes(query)) return entry ? 36 : 30;
    if ((entry ? 'window' : 'application').includes(query)) return 18;
    return 0;
  }

  function renderSearchResults() {
    const query = searchInput.value.trim().toLowerCase();
    state.searchItems = [];

    if (!query) {
      searchResults.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
      state.searchSelected = -1;
      return;
    }

    const ranked = [];
    H.dockApps.forEach((app, order) => {
      const entry = state.windows.get(app.id);
      const score = searchScore(app, entry, query);
      if (!score) return;
      ranked.push({
        score,
        order,
        type: entry ? 'window' : 'app',
        id: app.id,
        label: entry ? app.title : app.label,
        icon: app.icon,
        meta: entry ? 'Window' : 'Application'
      });
    });
    ranked.sort((a, b) => b.score - a.score || a.order - b.order);
    state.searchItems = ranked.map(({ score, order, ...item }) => item);

    if (!state.searchItems.length) {
      state.searchSelected = -1;
      searchResults.innerHTML = '<div class="search-empty">No matching apps or windows</div>';
      searchResults.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
      return;
    }

    state.searchSelected = 0;
    searchResults.innerHTML = state.searchItems
      .map(
        (item, index) => `
        <button class="search-result${index === 0 ? ' selected' : ''}" type="button"
                role="option" aria-selected="${index === 0 ? 'true' : 'false'}"
                data-result-index="${index}">
          <img src="assets/icons/${esc(item.icon)}" alt="" draggable="false">
          <span class="search-result-text">
            <span class="search-result-name">${esc(item.label)}</span>
            <span class="search-result-meta">${esc(item.meta)}</span>
          </span>
        </button>`
      )
      .join('');
    searchResults.hidden = false;
    searchInput.setAttribute('aria-expanded', 'true');
  }

  function moveSearchSelection(direction) {
    if (!state.searchItems.length) return;
    const count = state.searchItems.length;
    state.searchSelected = (state.searchSelected + direction + count) % count;
    searchResults.querySelectorAll('.search-result').forEach((row, index) => {
      const selected = index === state.searchSelected;
      row.classList.toggle('selected', selected);
      row.setAttribute('aria-selected', String(selected));
      if (selected) row.scrollIntoView({ block: 'nearest' });
    });
  }

  function activateSearchResult(index) {
    const item = state.searchItems[index];
    if (!item) return;
    const id = item.id;
    closeOverview();
    if (item.type === 'window') focusWindow(id);
    else setTimeout(() => openWindow(id), reducedMotion() ? 0 : 80);
  }

  function clearSearch() {
    searchInput.value = '';
    state.searchItems = [];
    state.searchSelected = -1;
    searchResults.innerHTML = '';
    searchResults.hidden = true;
    searchInput.setAttribute('aria-expanded', 'false');
  }

  searchInput.addEventListener('input', renderSearchResults);

  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveSearchSelection(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveSearchSelection(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      activateSearchResult(state.searchSelected >= 0 ? state.searchSelected : 0);
    } else if (event.key === 'Escape') {
      if (searchInput.value) {
        event.preventDefault();
        event.stopPropagation();
        clearSearch();
      }
      // Global Escape handler deals with the empty case.
    }
  });

  searchResults.addEventListener('click', (event) => {
    const button = event.target.closest('[data-result-index]');
    if (!button) return;
    activateSearchResult(Number(button.dataset.resultIndex));
  });

  searchResults.addEventListener('mousemove', (event) => {
    const button = event.target.closest('[data-result-index]');
    if (!button) return;
    const index = Number(button.dataset.resultIndex);
    if (index === state.searchSelected) return;
    state.searchSelected = index;
    searchResults.querySelectorAll('.search-result').forEach((row, i) => {
      const selected = i === index;
      row.classList.toggle('selected', selected);
      row.setAttribute('aria-selected', String(selected));
    });
  });

  /* ==========================================================
     Gestures
     ========================================================== */

  let wheelAccumulator = 0;
  let wheelTimer = null;
  let wheelArmed = true;
  let overviewWheelAccumulator = 0;
  let overviewWheelTimer = null;

  document.addEventListener(
    'wheel',
    (event) => {
      if (state.overviewOpen) {
        // Leave the search field and its results list to scroll normally.
        if (!overview.contains(event.target)) return;
        if (event.target.closest('.overview-search-wrap')) return;
        if (event.deltaY <= 0) return;
        overviewWheelAccumulator += event.deltaY;
        clearTimeout(overviewWheelTimer);
        overviewWheelTimer = setTimeout(() => {
          overviewWheelAccumulator = 0;
        }, 320);
        if (overviewWheelAccumulator > 60) {
          event.preventDefault();
          overviewWheelAccumulator = 0;
          closeOverview();
        }
        return;
      }

      if (event.target.closest('#overview, .popover')) return;
      const inWindow = event.target.closest('.window');
      const modifier = event.ctrlKey || event.metaKey;
      if (inWindow && !modifier) return;
      if (modifier) event.preventDefault();
      if (state.overviewOpen) return;

      wheelAccumulator += event.deltaY;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelAccumulator = 0;
        wheelArmed = true;
      }, 500);

      if (wheelArmed && Math.abs(wheelAccumulator) > 90) {
        wheelArmed = false;
        wheelAccumulator = 0;
        toggleOverview();
      }
    },
    { passive: false }
  );

  let touchStartY = null;
  let touchLastY = null;
  let touchThreeFinger = false;

  const touchAverageY = (touches) => {
    const list = Array.from(touches);
    return list.reduce((sum, touch) => sum + touch.clientY, 0) / (list.length || 1);
  };

  document.addEventListener(
    'touchstart',
    (event) => {
      touchThreeFinger = event.touches.length === 3;
      if (touchThreeFinger) {
        touchStartY = touchAverageY(event.touches);
        touchLastY = touchStartY;
      } else {
        touchStartY = null;
        touchLastY = null;
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (event) => {
      if (!touchThreeFinger || event.touches.length !== 3) return;
      touchLastY = touchAverageY(event.touches);
    },
    { passive: true }
  );

  document.addEventListener(
    'touchend',
    () => {
      if (!touchThreeFinger || touchStartY === null || touchLastY === null) {
        touchThreeFinger = false;
        touchStartY = null;
        touchLastY = null;
        return;
      }
      const delta = touchStartY - touchLastY;
      touchThreeFinger = false;
      touchStartY = null;
      touchLastY = null;
      if (delta > 60) openOverview();
      else if (delta < -60) closeOverview();
    },
    { passive: true }
  );

  /* ==========================================================
     Clock, calendar, quick settings
     ========================================================== */

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function updateClock() {
    const now = new Date();
    const label = `${MONTHS_SHORT[now.getMonth()]} ${now.getDate()} ${pad2(now.getHours())}:${pad2(
      now.getMinutes()
    )}`;
    clockEl.textContent = label;
    clockBtn.setAttribute(
      'aria-label',
      `${DAYS_LONG[now.getDay()]}, ${MONTHS_LONG[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()} at ${pad2(
        now.getHours()
      )}:${pad2(now.getMinutes())}. Open calendar`
    );
    clockBtn.title = `${DAYS_LONG[now.getDay()]}, ${MONTHS_LONG[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  }

  function renderCalendar() {
    const date = state.calendarDate;
    calTitle.textContent = `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
    const first = new Date(date.getFullYear(), date.getMonth(), 1);
    const offset = first.getDay();
    const today = new Date();
    let html = '';

    for (let i = 0; i < 42; i += 1) {
      const dayDate = new Date(date.getFullYear(), date.getMonth(), i - offset + 1);
      const other = dayDate.getMonth() !== date.getMonth();
      const isToday =
        dayDate.getDate() === today.getDate() &&
        dayDate.getMonth() === today.getMonth() &&
        dayDate.getFullYear() === today.getFullYear();
      html += `<div class="cal-day${other ? ' other' : ''}${isToday ? ' today' : ''}" role="gridcell"
                    aria-label="${MONTHS_LONG[dayDate.getMonth()]} ${dayDate.getDate()}, ${dayDate.getFullYear()}">${dayDate.getDate()}</div>`;
    }
    calGrid.innerHTML = html;
  }

  function openCalendar() {
    closeQuickSettings();
    state.calendarDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    renderCalendar();
    calendarPopover.hidden = false;
    clockBtn.setAttribute('aria-expanded', 'true');
  }

  function closeCalendar() {
    if (calendarPopover.hidden) return;
    calendarPopover.hidden = true;
    clockBtn.setAttribute('aria-expanded', 'false');
  }

  clockBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    if (calendarPopover.hidden) openCalendar();
    else closeCalendar();
  });

  calendarPopover.addEventListener('click', (event) => {
    const button = event.target.closest('[data-cal]');
    if (!button) return;
    const delta = button.dataset.cal === 'next' ? 1 : -1;
    state.calendarDate = new Date(
      state.calendarDate.getFullYear(),
      state.calendarDate.getMonth() + delta,
      1
    );
    renderCalendar();
  });

  function openQuickSettings() {
    closeCalendar();
    quickSettings.hidden = false;
    quickBtn.setAttribute('aria-expanded', 'true');
  }

  function closeQuickSettings() {
    if (quickSettings.hidden) return;
    quickSettings.hidden = true;
    quickBtn.setAttribute('aria-expanded', 'false');
  }

  function toggleQuickSettings() {
    if (quickSettings.hidden) openQuickSettings();
    else closeQuickSettings();
  }

  quickBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleQuickSettings();
  });

  document.querySelectorAll('.topbar-right .tray-item:not(.chevron)').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      openQuickSettings();
    });
  });

  quickSettings.querySelectorAll('[data-qs-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const on = button.classList.toggle('on');
      button.setAttribute('aria-pressed', String(on));
    });
  });

  document.addEventListener('pointerdown', (event) => {
    if (
      !calendarPopover.hidden &&
      !event.target.closest('#calendar-popover') &&
      !event.target.closest('#clock-btn')
    ) {
      closeCalendar();
    }
    if (
      !quickSettings.hidden &&
      !event.target.closest('#quick-settings') &&
      !event.target.closest('.tray-item')
    ) {
      closeQuickSettings();
    }
  });

  /* ==========================================================
     Toasts
     ========================================================== */

  function showToast(options) {
    const opts = options || {};
    while (toastsEl.children.length >= 4) toastsEl.firstElementChild.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';

    const img = document.createElement('img');
    img.className = 'toast-icon';
    img.src = `assets/icons/${opts.icon || 'apps.png'}`;
    img.alt = '';
    img.draggable = false;

    const content = document.createElement('div');
    content.className = 'toast-content';
    const title = document.createElement('div');
    title.className = 'toast-title';
    title.textContent = opts.title || '';
    const text = document.createElement('div');
    text.className = 'toast-text';
    text.textContent = opts.body || '';
    content.append(title, text);

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast-close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';

    toast.append(img, content, close);
    toastsEl.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));

    let timer = null;
    let remaining = opts.timeout || 5000;
    let started = 0;
    let dismissed = false;

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      clearTimeout(timer);
      toast.classList.add('leaving');
      setTimeout(() => toast.remove(), 230);
      if (typeof opts.onDismiss === 'function') opts.onDismiss();
    };

    const start = () => {
      started = Date.now();
      clearTimeout(timer);
      timer = setTimeout(dismiss, remaining);
    };

    const pause = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(0, remaining - (Date.now() - started));
    };

    const resume = () => {
      if (!timer) start();
    };

    toast.addEventListener('mouseenter', pause);
    toast.addEventListener('mouseleave', resume);
    close.addEventListener('click', dismiss);
    start();
    return toast;
  }

  const HINT_MS = 8000;
  let hintTimer = null;
  let hintDismissed = false;

  function dismissHint() {
    hintDismissed = true;
    if (!hintEl || hintEl.hidden) return;
    clearTimeout(hintTimer);
    hintEl.classList.remove('show');
    hintEl.classList.add('leaving');
    setTimeout(() => {
      hintEl.hidden = true;
      hintEl.classList.remove('leaving');
    }, 240);
  }

  function maybeShowHint() {
    if (!hintEl || hintDismissed || reducedMotion() || isMobile() || state.overviewOpen) return;
    hintEl.hidden = false;
    requestAnimationFrame(() => hintEl.classList.add('show'));
    hintTimer = setTimeout(dismissHint, HINT_MS);
  }

  function maybeShowWelcome() {
    let seen = false;
    try {
      seen = localStorage.getItem('hari-welcome') === '1';
    } catch (error) {
      seen = false;
    }
    if (seen) {
      maybeShowHint();
      return;
    }
    showToast({
      icon: 'apps.png',
      title: "Welcome to Hari's desktop",
      body: 'Open an app from the dock, or swipe up with three fingers to see Activities.',
      onDismiss: () => setTimeout(maybeShowHint, 400)
    });
    try {
      localStorage.setItem('hari-welcome', '1');
    } catch (error) {
      /* storage unavailable - still show the welcome once per load */
    }
  }

  /* ==========================================================
     Global buttons, resize, boot
     ========================================================== */

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-app]');
    if (!trigger) return;
    event.preventDefault();
    const id = trigger.dataset.openApp;
    if (state.overviewOpen) closeOverview();
    openWindow(id);
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const mobile = isMobile();
      state.windows.forEach((entry) => {
        if (mobile && state.wasMobile === false && !entry.maximized) {
          entry.desktopRect = currentRect(entry);
        }
        let rect;
        if (mobile) {
          rect = entry.maximized ? mobileMaxRect() : sheetRect();
        } else if (entry.maximized) {
          rect = desktopMaxRect();
        } else {
          const saved = entry.desktopRect || (state.wasMobile ? centeredRect(entry.app, 0) : entry.rect);
          rect = clampRect(saved);
        }
        applyRect(entry, rect, false);
      });
      if (state.overviewOpen) renderOverviewContent();
      state.wasMobile = mobile;
    }, 100);
  });

  updateClock();
  renderCalendar();
  renderWorkspaces();
  updateDock();
  setInterval(updateClock, 1000);
  setTimeout(maybeShowWelcome, 400);

  // Expose a tiny read-only API for cross-window / debugging actions.
  window.HARI_DESKTOP = {
    openApp: (id) => openWindow(id),
    closeApp: (id) => {
      const entry = state.windows.get(id);
      if (entry) closeWindow(entry);
    },
    toggleOverview,
    get openWindows() {
      return Array.from(state.windows.keys());
    }
  };
})();
