import {
  AGENTS,
  CV_DOCUMENTS,
  PROJECTS,
  ROLES,
  SITE_META,
  type AgentKey,
  type ProjectCategory,
  type RoleKey,
} from '../data/portfolio';

const THEME_STORAGE_KEY = 'jm_portfolio_theme';
const THEME_COLORS = {
  dark: '#090a0c',
  light: '#fafafb',
} as const;

let currentRole: RoleKey = 'fullstack';
let currentCvRole: RoleKey = 'fullstack';
let currentCvMode: 'summary' | 'pdf' = 'summary';
let currentAgent: AgentKey = 'orchestrator';
let currentCategory: ProjectCategory = 'all';
let toastTimer: number | null = null;
let pipelineTimers: number[] = [];
let lastFocused: HTMLElement | null = null;

function qs<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T | null {
  return root.querySelector<T>(selector);
}

function qsa<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ── Toast notification ── */
function showToast(message: string): void {
  const toast = qs<HTMLElement>('#toast');
  const label = qs<HTMLElement>('#toast-text');
  if (!toast || !label) return;

  label.textContent = message;
  toast.classList.add('is-visible');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2400);
}

/* ── Clipboard copy (safe async + graceful fallback) ── */
async function copyText(text: string, message: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
      return;
    } catch {
      // fall through to manual message
    }
  }
  showToast(`Copia manual: ${text}`);
}

/* ── Theme management (OS-aware + live theme-color sync) ── */
function applyTheme(theme: 'dark' | 'light', persist = true): void {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  const toggle = qs<HTMLButtonElement>('#theme-toggle');
  if (toggle) {
    toggle.setAttribute(
      'aria-label',
      theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
    );
    toggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
  }

  qsa<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', THEME_COLORS[theme]);
  });

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }
}

function initTheme(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    saved = null;
  }

  if (saved === 'light' || saved === 'dark') {
    applyTheme(saved, false);
  } else {
    const osLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(osLight ? 'light' : 'dark', false);
  }

  qs<HTMLButtonElement>('#theme-toggle')?.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    applyTheme(next, true);
    showToast(next === 'light' ? 'Modo claro' : 'Modo oscuro');
  });
}

/* ── Header scroll state (IntersectionObserver sentinel, zero scroll handler) ── */
function initHeaderScroll(): void {
  const header = qs<HTMLElement>('.site-header');
  const sentinel = qs<HTMLElement>('.scroll-sentinel');
  if (!header || !sentinel) return;

  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting),
    { threshold: 0 }
  );
  observer.observe(sentinel);
}

/* ── Clip-path segmented pill (zero duplicate text, zero subpixel blur) ── */
function syncSegmentedOverlay(control: HTMLElement): void {
  const pill = qs<HTMLElement>('.seg-pill', control);
  const activeBtn = qs<HTMLButtonElement>('.seg-btn[aria-selected="true"]', control);
  if (!pill || !activeBtn) return;

  const left = Math.max(0, activeBtn.offsetLeft - pill.offsetLeft);
  const right = Math.max(0, pill.offsetWidth - (left + activeBtn.offsetWidth));
  pill.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
}

function setSegmentedActive(control: HTMLElement, value: string, scrollIntoView = false): void {
  qsa<HTMLButtonElement>('.seg-btn', control).forEach((btn) => {
    const active = btn.dataset.value === value;
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.tabIndex = active ? 0 : -1;
    if (active && scrollIntoView) {
      btn.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        inline: 'nearest',
        block: 'nearest',
      });
    }
  });
  syncSegmentedOverlay(control);
}

function wireSegmentedKeyboard(control: HTMLElement, onSelect: (value: string) => void): void {
  control.addEventListener('keydown', (e: KeyboardEvent) => {
    const buttons = qsa<HTMLButtonElement>('.seg-btn', control);
    const idx = buttons.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    if (idx === -1) return;

    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % buttons.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + buttons.length) % buttons.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = buttons.length - 1;

    if (next !== -1) {
      e.preventDefault();
      buttons[next].focus();
      const val = buttons[next].dataset.value;
      if (val) onSelect(val);
    }
  });
}

/* ── Crossfade helper for card & sheet image switchers ── */
function swapPicture(
  sourceEl: HTMLSourceElement | null,
  imgEl: HTMLImageElement | null,
  webp: string,
  fallback: string,
  alt: string,
  width: number,
  height: number
): void {
  if (!imgEl) return;

  const apply = (): void => {
    if (sourceEl) sourceEl.srcset = webp;
    imgEl.src = fallback;
    imgEl.alt = alt;
    imgEl.width = width;
    imgEl.height = height;
    imgEl.dataset.fallback = fallback;
    imgEl.classList.remove('is-swapping');
  };

  if (prefersReducedMotion()) {
    apply();
    return;
  }

  imgEl.classList.add('is-swapping');
  window.setTimeout(apply, 130);
}

/* ── Specialty role switcher (updates accent color, pill and optional workbench) ── */
function switchRole(roleKey: RoleKey, syncAgent = true, instant = false): void {
  const profile = ROLES[roleKey];
  if (!profile) return;
  currentRole = roleKey;

  document.documentElement.setAttribute('data-role', roleKey);
  const control = qs<HTMLElement>('#role-control');
  if (control) setSegmentedActive(control, roleKey, !instant);

  if (syncAgent) switchAgent(profile.defaultAgent);
}

/* ── Safe syntax highlighter (DOM nodes only, zero innerHTML XSS) ── */
function appendValueToken(container: HTMLElement, text: string): void {
  const tokenRe = /("(?:[^"\\]|\\.)*"|\b\d+(?:\.\d+)?\b|\b(?:true|false|null)\b)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > last) container.append(text.slice(last, match.index));
    const span = document.createElement('span');
    span.style.color = match[0].startsWith('"') ? 'var(--syn-str)' : 'var(--syn-num)';
    span.textContent = match[0];
    container.append(span);
    last = match.index + match[0].length;
  }
  if (last < text.length) container.append(text.slice(last));
}

function renderCode(container: HTMLElement, raw: string): void {
  container.textContent = '';
  const lines = raw.split('\n');
  lines.forEach((line, idx) => {
    const jsonKey = line.match(/^(\s*)"([^"]+)"(\s*:\s*)(.*)$/);
    const yamlKey = line.match(/^(\s*)([a-zA-Z0-9_-]+)(:\s*)(.*)$/);

    if (jsonKey) {
      const [, indent, key, colon, rest] = jsonKey;
      const span = document.createElement('span');
      span.style.color = 'var(--syn-key)';
      span.textContent = `"${key}"`;
      container.append(indent, span, colon);
      appendValueToken(container, rest);
    } else if (yamlKey) {
      const [, indent, key, colon, rest] = yamlKey;
      const span = document.createElement('span');
      span.style.color = 'var(--syn-key)';
      span.textContent = key;
      container.append(indent, span, colon);
      if (rest) appendValueToken(container, rest);
    } else {
      appendValueToken(container, line);
    }
    if (idx < lines.length - 1) container.append('\n');
  });
}

/* ── Real n8n & Homeserver Workbench ── */
function clearPipelineTimers(): void {
  pipelineTimers.forEach((id) => window.clearTimeout(id));
  pipelineTimers = [];
}

function switchAgent(agentKey: AgentKey): void {
  const spec = AGENTS[agentKey];
  if (!spec) return;
  currentAgent = agentKey;
  clearPipelineTimers();

  const control = qs<HTMLElement>('#agent-control');
  if (control) setSegmentedActive(control, agentKey, true);

  const titleEl = qs<HTMLElement>('#agent-title');
  const sumEl = qs<HTMLElement>('#agent-summary');
  const fileEl = qs<HTMLElement>('#agent-filename');
  const codeEl = qs<HTMLElement>('#agent-code');
  const statsEl = qs<HTMLElement>('#agent-stats');
  const nodesEl = qs<HTMLElement>('#pipeline-nodes');

  if (titleEl) titleEl.textContent = spec.title;
  if (sumEl) sumEl.textContent = spec.summary;
  if (fileEl) fileEl.textContent = spec.filename;
  if (codeEl) renderCode(codeEl, spec.payload);

  if (statsEl) {
    statsEl.textContent = '';
    spec.stats.forEach((stat) => {
      const box = document.createElement('div');
      const label = document.createElement('span');
      label.className = 'w-stat-label';
      label.textContent = stat.label;
      const val = document.createElement('span');
      val.className = 'w-stat-value tabular';
      val.textContent = stat.value;
      box.append(label, val);
      statsEl.append(box);
    });
  }

  if (nodesEl) {
    nodesEl.textContent = '';
    spec.nodes.forEach((node, idx) => {
      const card = document.createElement('div');
      card.className = 'pipeline-node';
      card.dataset.step = String(idx);

      const stage = document.createElement('span');
      stage.className = 'pipeline-stage';
      stage.textContent = node.stage;
      const title = document.createElement('div');
      title.className = 'pipeline-title';
      title.textContent = node.title;
      const sub = document.createElement('div');
      sub.className = 'pipeline-sub';
      sub.textContent = node.sub;

      card.append(stage, title, sub);
      nodesEl.append(card);

      if (idx < spec.nodes.length - 1) {
        const arrow = document.createElement('div');
        arrow.className = 'pipeline-arrow';
        arrow.dataset.arrow = String(idx);
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML =
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
        nodesEl.append(arrow);
      }
    });
  }
}

function simulatePipeline(): void {
  const spec = AGENTS[currentAgent];
  if (!spec) return;
  clearPipelineTimers();

  const stepMs = prefersReducedMotion() ? 120 : 220;
  spec.nodes.forEach((_, idx) => {
    pipelineTimers.push(
      window.setTimeout(() => {
        const node = qs<HTMLElement>(`.pipeline-node[data-step="${idx}"]`);
        const arrow = qs<HTMLElement>(`.pipeline-arrow[data-arrow="${idx}"]`);
        node?.classList.add('is-active');
        arrow?.classList.add('is-active');
        pipelineTimers.push(
          window.setTimeout(() => {
            node?.classList.remove('is-active');
            arrow?.classList.remove('is-active');
          }, 480)
        );
      }, idx * stepMs)
    );
  });

  pipelineTimers.push(
    window.setTimeout(() => {
      showToast(`Recorrido completado (${spec.latency})`);
    }, spec.nodes.length * stepMs + 80)
  );
}

/* ── Inline project card image switcher (Marketify / CoreCredential) ── */
function switchCardImage(projectId: number, imageIndex: number): void {
  const project = PROJECTS.find((p) => p.id === projectId);
  const image = project?.images[imageIndex];
  if (!project || !image) return;

  const control = qs<HTMLElement>(`[data-card-view-control="${projectId}"]`);
  if (control) setSegmentedActive(control, String(imageIndex), false);

  const source = qs<HTMLSourceElement>(`[data-card-webp="${projectId}"]`);
  const img = qs<HTMLImageElement>(`[data-card-img="${projectId}"]`);
  const wrap = img?.closest<HTMLElement>('.story-media-wrap');
  wrap?.classList.toggle('story-media-wrap--light', image.surface === 'light');

  swapPicture(source, img, image.webp, image.fallback, image.alt, image.width, image.height);
}

/* ── Project filtering ── */
function filterProjects(category: ProjectCategory): void {
  currentCategory = category;
  const control = qs<HTMLElement>('#project-filter-control');
  const grid = qs<HTMLElement>('#editorial-grid');
  if (control) setSegmentedActive(control, category, true);
  if (grid) grid.classList.toggle('is-filtered', category !== 'all');

  qsa<HTMLElement>('[data-project-card]').forEach((card) => {
    card.hidden = category !== 'all' && card.dataset.category !== category;
  });
}

/* ── Fluid Case-Study Sheet (1:1 drag-to-dismiss with Apple rubber-banding + projection) ── */
function openSheet(scrim: HTMLElement): void {
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  scrim.classList.remove('is-instant');
  scrim.classList.add('is-open');
  scrim.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  window.setTimeout(() => {
    qs<HTMLElement>('[data-close-sheet]', scrim)?.focus({ preventScroll: true });
  }, 80);
}

function closeSheet(scrim: HTMLElement, instant = false): void {
  const panel = qs<HTMLElement>('.sheet-panel', scrim);
  if (panel) {
    panel.style.transform = '';
    panel.classList.remove('is-dragging');
  }
  if (lastFocused && document.contains(lastFocused)) {
    lastFocused.focus({ preventScroll: true });
    lastFocused = null;
  } else if (document.activeElement instanceof HTMLElement && scrim.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  scrim.classList.toggle('is-instant', instant);
  scrim.classList.remove('is-open');
  scrim.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function rubberband(overshoot: number, dimension: number, constant = 0.28): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

function attachDragToDismiss(scrim: HTMLElement): void {
  const handle = qs<HTMLElement>('.sheet-drag-zone', scrim);
  const panel = qs<HTMLElement>('.sheet-panel', scrim);
  if (!handle || !panel) return;

  let pointerId: number | null = null;
  let startY = 0;
  let delta = 0;
  let samples: Array<{ y: number; t: number }> = [];

  handle.addEventListener('pointerdown', (e: PointerEvent) => {
    if (pointerId !== null || window.innerWidth >= 768) return;
    pointerId = e.pointerId;
    startY = e.clientY;
    delta = 0;
    samples = [{ y: e.clientY, t: performance.now() }];
    handle.setPointerCapture(e.pointerId);
    panel.classList.add('is-dragging');
  });

  handle.addEventListener('pointermove', (e: PointerEvent) => {
    if (pointerId !== e.pointerId) return;
    const raw = e.clientY - startY;
    delta = raw < 0 ? rubberband(raw, panel.offsetHeight || 500) : raw;
    panel.style.transform = `translateY(${delta}px)`;

    samples.push({ y: e.clientY, t: performance.now() });
    if (samples.length > 6) samples.shift();
  });

  const end = (e: PointerEvent): void => {
    if (pointerId !== e.pointerId) return;
    pointerId = null;
    panel.classList.remove('is-dragging');

    let velocity = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = last.t - first.t;
      if (dt > 0) velocity = (last.y - first.y) / dt;
    }
    const projected = delta + velocity * 120;

    if (delta >= 100 || (velocity > 0.35 && delta > 24) || projected > 240) {
      panel.style.transform = '';
      closeSheet(scrim, false);
    } else {
      panel.style.transform = '';
    }
  };

  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
}

function setSheetImage(imageIdx: number, images: (typeof PROJECTS)[number]['images']): void {
  const image = images[imageIdx];
  if (!image) return;
  const mediaWrap = qs<HTMLElement>('#sheet-media');
  const source = qs<HTMLSourceElement>('#sheet-img-webp');
  const img = qs<HTMLImageElement>('#sheet-img');
  mediaWrap?.classList.toggle('sheet-media--light', image.surface === 'light');
  swapPicture(source, img, image.webp, image.fallback, image.alt, image.width, image.height);
}

function openProjectDetail(projectId: number): void {
  const project = PROJECTS.find((p) => p.id === projectId);
  const scrim = qs<HTMLElement>('#project-sheet');
  if (!project || !scrim) return;

  const kicker = qs<HTMLElement>('#sheet-kicker');
  const title = qs<HTMLElement>('#sheet-title');
  const prob = qs<HTMLElement>('#sheet-problem');
  const sol = qs<HTMLElement>('#sheet-solution');
  const out = qs<HTMLElement>('#sheet-outcome');
  const stack = qs<HTMLElement>('#sheet-stack');
  const galleryTabs = qs<HTMLElement>('#sheet-gallery-tabs');
  const actions = qs<HTMLElement>('#sheet-actions');

  if (kicker) kicker.textContent = `${project.categoryLabel} · ${project.year}`;
  if (title) title.textContent = project.title;
  if (prob) prob.textContent = project.problem;
  if (sol) sol.textContent = project.solution;
  if (out) out.textContent = project.outcome;
  if (stack) stack.textContent = project.technologies.join(' · ');

  setSheetImage(0, project.images);

  if (galleryTabs) {
    galleryTabs.textContent = '';
    if (project.images.length > 1) {
      galleryTabs.hidden = false;
      project.images.forEach((img, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = idx === 0 ? 'btn-primary btn-compact' : 'btn-secondary btn-compact';
        btn.textContent = img.label;
        btn.addEventListener('click', () => {
          setSheetImage(idx, project.images);
          qsa<HTMLButtonElement>('button', galleryTabs).forEach((b, bIdx) => {
            b.className = bIdx === idx ? 'btn-primary btn-compact' : 'btn-secondary btn-compact';
          });
        });
        galleryTabs.append(btn);
      });
    } else {
      galleryTabs.hidden = true;
    }
  }

  if (actions) {
    actions.textContent = '';
    project.repos.forEach((repo, idx) => {
      const a = document.createElement('a');
      a.href = repo.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = idx === 0 ? 'btn-primary' : 'btn-secondary';
      a.textContent = `${repo.label} ↗`;
      actions.append(a);
    });
  }

  openSheet(scrim);
}

/* ── Optimized CV Viewer (instant HTML summary + lazy PDF iframe) ── */
function renderCvSummary(container: HTMLElement, roleKey: RoleKey): void {
  const doc = CV_DOCUMENTS[roleKey];
  if (!doc) return;
  container.textContent = '';

  const head = document.createElement('div');
  head.className = 'cv-doc-head';
  const roleTitle = document.createElement('div');
  roleTitle.className = 'cv-doc-role';
  roleTitle.textContent = doc.headline;
  const meta = document.createElement('div');
  meta.className = 'cv-doc-meta';
  meta.textContent = doc.locationLine;
  const summary = document.createElement('p');
  summary.className = 'cv-doc-summary';
  summary.textContent = doc.summary;
  head.append(roleTitle, meta, summary);
  container.append(head);

  const expBlock = document.createElement('div');
  expBlock.className = 'cv-block';
  const expTitle = document.createElement('h3');
  expTitle.className = 'cv-block-title';
  expTitle.textContent = 'Experiencia';
  expBlock.append(expTitle);

  doc.experience.forEach((item) => {
    const entry = document.createElement('article');
    entry.className = 'cv-exp-item';
    const top = document.createElement('div');
    top.className = 'cv-exp-top';
    const r = document.createElement('strong');
    r.className = 'cv-exp-role';
    r.textContent = item.role;
    const p = document.createElement('span');
    p.className = 'cv-exp-period tabular';
    p.textContent = item.period;
    top.append(r, p);
    const comp = document.createElement('span');
    comp.className = 'cv-exp-company';
    comp.textContent = item.company;
    const ul = document.createElement('ul');
    ul.className = 'cv-list';
    item.highlights.forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      ul.append(li);
    });
    entry.append(top, comp, ul);
    expBlock.append(entry);
  });
  container.append(expBlock);

  const skillsBlock = document.createElement('div');
  skillsBlock.className = 'cv-block';
  const skillsTitle = document.createElement('h3');
  skillsTitle.className = 'cv-block-title';
  skillsTitle.textContent = 'Habilidades técnicas';
  const skillsGrid = document.createElement('div');
  skillsGrid.className = 'cv-skills-grid';
  doc.skills.forEach((g) => {
    const cell = document.createElement('div');
    const lbl = document.createElement('span');
    lbl.className = 'cv-skill-group';
    lbl.textContent = g.group;
    const val = document.createElement('span');
    val.className = 'cv-skill-items';
    val.textContent = g.items;
    cell.append(lbl, val);
    skillsGrid.append(cell);
  });
  skillsBlock.append(skillsTitle, skillsGrid);
  container.append(skillsBlock);

  const eduBlock = document.createElement('div');
  eduBlock.className = 'cv-block';
  const eduTitle = document.createElement('h3');
  eduTitle.className = 'cv-block-title';
  eduTitle.textContent = 'Formación';
  const eduList = document.createElement('ul');
  eduList.className = 'cv-list';
  doc.education.forEach((e) => {
    const li = document.createElement('li');
    li.textContent = e;
    eduList.append(li);
  });
  eduBlock.append(eduTitle, eduList);
  container.append(eduBlock);

  if (doc.projects.length > 0) {
    const projBlock = document.createElement('div');
    projBlock.className = 'cv-block';
    const projTitle = document.createElement('h3');
    projTitle.className = 'cv-block-title';
    projTitle.textContent = 'Proyectos destacados';
    projBlock.append(projTitle);
    doc.projects.forEach((p) => {
      const item = document.createElement('article');
      item.className = 'cv-exp-item';
      const name = document.createElement('strong');
      name.className = 'cv-exp-role';
      name.textContent = p.name;
      const stack = document.createElement('span');
      stack.className = 'cv-exp-company';
      stack.textContent = p.stack;
      const desc = document.createElement('p');
      desc.className = 'cv-skill-items';
      desc.textContent = p.desc;
      item.append(name, stack, desc);
      projBlock.append(item);
    });
    container.append(projBlock);
  }
}

function updateCvView(roleKey: RoleKey, mode: 'summary' | 'pdf'): void {
  const doc = CV_DOCUMENTS[roleKey];
  if (!doc) return;
  currentCvRole = roleKey;
  currentCvMode = mode;

  document.documentElement.setAttribute('data-role', roleKey);

  const titleEl = qs<HTMLElement>('#cv-sheet-title');
  const openLink = qs<HTMLAnchorElement>('#cv-open-link');
  const dlLink = qs<HTMLAnchorElement>('#cv-download-link');
  const summaryView = qs<HTMLElement>('#cv-summary-view');
  const pdfView = qs<HTMLElement>('#cv-pdf-view');
  const pdfFrame = qs<HTMLIFrameElement>('#cv-pdf-frame');
  const profileCtrl = qs<HTMLElement>('#cv-profile-control');
  const modeCtrl = qs<HTMLElement>('#cv-mode-control');

  if (titleEl) titleEl.textContent = `CV ${doc.label}`;
  if (openLink) openLink.href = doc.file;
  if (dlLink) {
    dlLink.href = doc.file;
    dlLink.download = doc.downloadName;
  }
  if (profileCtrl) setSegmentedActive(profileCtrl, roleKey, false);
  if (modeCtrl) setSegmentedActive(modeCtrl, mode, false);

  if (summaryView) {
    if (mode === 'summary') {
      renderCvSummary(summaryView, roleKey);
      summaryView.hidden = false;
    } else {
      summaryView.hidden = true;
    }
  }

  if (pdfView && pdfFrame) {
    if (mode === 'pdf') {
      const targetSrc = `${doc.file}#view=FitH`;
      if (pdfFrame.dataset.loaded !== targetSrc) {
        pdfFrame.src = targetSrc;
        pdfFrame.dataset.loaded = targetSrc;
      }
      pdfView.hidden = false;
    } else {
      pdfView.hidden = true;
    }
  }
}

function openCvSheet(roleKey: RoleKey): void {
  const scrim = qs<HTMLElement>('#cv-sheet');
  if (!scrim) return;
  switchRole(roleKey, false, false);
  updateCvView(roleKey, 'summary');
  openSheet(scrim);
  const profileCtrl = qs<HTMLElement>('#cv-profile-control');
  const modeCtrl = qs<HTMLElement>('#cv-mode-control');
  window.requestAnimationFrame(() => {
    if (profileCtrl) syncSegmentedOverlay(profileCtrl);
    if (modeCtrl) syncSegmentedOverlay(modeCtrl);
  });
}

/* ── Scroll reveals ── */
function initReveals(): void {
  const items = qsa<HTMLElement>('[data-reveal]');
  if (!items.length || prefersReducedMotion()) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );
  items.forEach((el) => observer.observe(el));
}

/* ── Mobile thumb bar scrollspy ── */
function initThumbScrollspy(): void {
  const links = qsa<HTMLAnchorElement>('.thumb-link[data-section]');
  if (!links.length) return;

  const map = new Map<string, HTMLAnchorElement>();
  const sections: HTMLElement[] = [];
  links.forEach((link) => {
    const id = link.dataset.section;
    const section = id ? document.getElementById(id) : null;
    if (id && section) {
      map.set(id, link);
      sections.push(section);
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const active = map.get(entry.target.id);
        if (!active) return;
        links.forEach((l) => {
          l.classList.remove('is-active');
          l.removeAttribute('aria-current');
        });
        active.classList.add('is-active');
        active.setAttribute('aria-current', 'location');
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );
  sections.forEach((s) => observer.observe(s));
}

/* ── Bootstrap ── */
function init(): void {
  initTheme();
  initHeaderScroll();
  initReveals();
  initThumbScrollspy();

  // Wire sheet modals (project detail + CV viewer)
  qsa<HTMLElement>('.sheet-scrim').forEach((scrim) => {
    attachDragToDismiss(scrim);
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim) closeSheet(scrim, false);
    });
    qsa<HTMLElement>('[data-close-sheet]', scrim).forEach((btn) => {
      btn.addEventListener('click', () => closeSheet(scrim, false));
    });
  });

  // Keyboard Escape closes any open sheet immediately
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    qsa<HTMLElement>('.sheet-scrim.is-open').forEach((openEl) => closeSheet(openEl, true));
  });

  // Wire hero profile buttons -> update focus + open optimized CV viewer
  const roleControl = qs<HTMLElement>('#role-control');
  if (roleControl) {
    qsa<HTMLButtonElement>('.seg-btn', roleControl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.value as RoleKey | undefined;
        if (key) openCvSheet(key);
      });
    });
    wireSegmentedKeyboard(roleControl, (v) => openCvSheet(v as RoleKey));
  }

  // Wire CV sheet profile & mode controls + footer CV triggers
  const cvProfileCtrl = qs<HTMLElement>('#cv-profile-control');
  if (cvProfileCtrl) {
    qsa<HTMLButtonElement>('.seg-btn', cvProfileCtrl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.value as RoleKey | undefined;
        if (key) {
          switchRole(key, false, false);
          updateCvView(key, currentCvMode);
        }
      });
    });
    wireSegmentedKeyboard(cvProfileCtrl, (v) => {
      const key = v as RoleKey;
      switchRole(key, false, false);
      updateCvView(key, currentCvMode);
    });
  }

  const cvModeCtrl = qs<HTMLElement>('#cv-mode-control');
  if (cvModeCtrl) {
    qsa<HTMLButtonElement>('.seg-btn', cvModeCtrl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.value as 'summary' | 'pdf' | undefined;
        if (mode) updateCvView(currentCvRole, mode);
      });
    });
    wireSegmentedKeyboard(cvModeCtrl, (v) => updateCvView(currentCvRole, v as 'summary' | 'pdf'));
  }

  qsa<HTMLElement>('[data-open-cv]').forEach((el) => {
    el.addEventListener('click', () => {
      const key = (el.dataset.openCv as RoleKey) || currentRole;
      openCvSheet(key);
    });
  });

  // Wire inline project view switchers (Marketify / CoreCredential)
  qsa<HTMLElement>('[data-card-view-control]').forEach((control) => {
    const projectId = Number(control.dataset.cardViewControl);
    qsa<HTMLButtonElement>('.seg-btn', control).forEach((btn) => {
      btn.addEventListener('click', () => {
        switchCardImage(projectId, Number(btn.dataset.value));
      });
    });
    wireSegmentedKeyboard(control, (v) => switchCardImage(projectId, Number(v)));
  });

  // Wire project detail triggers
  qsa<HTMLElement>('[data-open-project]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = Number(el.dataset.openProject);
      if (id) openProjectDetail(id);
    });
  });

  // Wire project filter control
  const filterControl = qs<HTMLElement>('#project-filter-control');
  if (filterControl) {
    qsa<HTMLButtonElement>('.seg-btn', filterControl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.value as ProjectCategory | undefined;
        if (cat) filterProjects(cat);
      });
    });
    wireSegmentedKeyboard(filterControl, (v) => filterProjects(v as ProjectCategory));
  }

  // Wire workbench controls
  const agentControl = qs<HTMLElement>('#agent-control');
  if (agentControl) {
    qsa<HTMLButtonElement>('.seg-btn', agentControl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.value as AgentKey | undefined;
        if (key) switchAgent(key);
      });
    });
    wireSegmentedKeyboard(agentControl, (v) => switchAgent(v as AgentKey));
  }

  qs<HTMLButtonElement>('#simulate-btn')?.addEventListener('click', simulatePipeline);
  qs<HTMLButtonElement>('#copy-json-btn')?.addEventListener('click', () => {
    const spec = AGENTS[currentAgent];
    if (spec) void copyText(spec.payload, 'Configuración copiada');
  });

  // Wire contact email copy
  qs<HTMLButtonElement>('#copy-email-btn')?.addEventListener('click', () => {
    void copyText(SITE_META.email, 'Correo copiado');
  });

  // Initial sync (instant to prevent first-load flicker, keeping hero intro summary intact)
  if (roleControl) {
    document.documentElement.setAttribute('data-role', 'fullstack');
    setSegmentedActive(roleControl, 'fullstack', false);
  }
  if (agentControl) switchAgent('orchestrator');
  if (filterControl) filterProjects(currentCategory);

  const syncAll = (): void => {
    qsa<HTMLElement>('.seg-control').forEach(syncSegmentedOverlay);
  };
  syncAll();
  window.addEventListener('resize', syncAll, { passive: true });
  document.fonts?.ready.then(syncAll);

  // Graceful image fallback
  qsa<HTMLImageElement>('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      const fb = img.dataset.fallback;
      if (fb && !img.src.endsWith(fb)) img.src = fb;
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
