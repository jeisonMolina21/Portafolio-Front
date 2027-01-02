/**
 * @fileoverview Sincronización runtime no bloqueante contra `GET /api/portfolio`.
 * Actualiza métricas, trayectoria, workflows del homeserver e índice de repositorios
 * sin necesidad de reconstruir Astro cuando cambian filas en PostgreSQL.
 */

import {
  adaptPortfolioResponse,
  resolveApiBaseUrl,
  type PortfolioBundle,
} from '../../services/portfolioApi';
import { qs } from './dom';
import { initProjects } from './projects';
import { getStore, setStore } from './store';
import { refreshWorkbenchFromStore } from './workbench';

function buildProjectCard(
  project: PortfolioBundle['projects'][number],
  idx: number,
  mode: 'home' | 'catalog'
): HTMLElement {
  const primaryImage = project.images[0];
  const caseHref = `/proyectos/${project.slug}`;
  const card = document.createElement('article');
  const modifier =
    mode === 'home'
      ? idx === 0
        ? 'story-card--featured'
        : 'story-card--half'
      : project.featured
        ? 'story-card--featured'
        : project.span === 'wide'
          ? 'story-card--wide'
          : 'story-card--narrow';
  card.className = `story-card ${modifier} is-visible`;
  if (mode === 'catalog') {
    card.dataset.category = project.category;
    card.dataset.projectCard = String(project.id);
  }

  if (primaryImage) {
    const mediaLink = document.createElement('a');
    mediaLink.href = caseHref;
    mediaLink.className =
      primaryImage.surface === 'light'
        ? 'story-media-wrap story-media-wrap--light is-visible'
        : 'story-media-wrap is-visible';
    mediaLink.setAttribute('aria-label', `Ver caso de estudio de ${project.title}`);

    const picture = document.createElement('picture');
    const source = document.createElement('source');
    source.srcset = primaryImage.webp;
    source.type = 'image/webp';
    source.dataset.cardWebp = String(project.id);
    const img = document.createElement('img');
    img.src = primaryImage.fallback;
    img.alt = primaryImage.alt;
    img.width = primaryImage.width;
    img.height = primaryImage.height;
    img.loading = idx === 0 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.dataset.cardImg = String(project.id);
    img.dataset.fallback = primaryImage.fallback;
    picture.append(source, img);
    mediaLink.append(picture);
    card.append(mediaLink);
  }

  const meta = document.createElement('div');
  meta.className = 'story-meta';

  const top = document.createElement('div');
  top.className = 'story-top';
  const titleGroup = document.createElement('div');
  titleGroup.className = 'story-title-group';
  const heading = document.createElement(mode === 'home' ? 'h3' : 'h2');
  heading.className = 'story-title';
  const titleLink = document.createElement('a');
  titleLink.href = caseHref;
  titleLink.textContent = project.title;
  heading.append(titleLink);
  const cat = document.createElement('span');
  cat.className = 'story-category';
  cat.textContent = project.categoryLabel;
  titleGroup.append(heading, cat);
  top.append(titleGroup);

  const showSwitcher =
    project.images.length > 1 && (mode === 'catalog' || idx === 0);
  if (showSwitcher) {
    const ctrl = document.createElement('div');
    ctrl.className = 'seg-control';
    ctrl.role = 'tablist';
    ctrl.setAttribute('aria-label', `Cambiar vista de ${project.title}`);
    ctrl.dataset.cardViewControl = String(project.id);
    const track = document.createElement('div');
    track.className = 'seg-track';
    const pill = document.createElement('div');
    pill.className = 'seg-pill';
    pill.setAttribute('aria-hidden', 'true');
    track.append(pill);
    project.images.forEach((im, imgIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = 'seg-btn';
      btn.dataset.value = String(imgIdx);
      btn.setAttribute('aria-selected', imgIdx === 0 ? 'true' : 'false');
      btn.tabIndex = imgIdx === 0 ? 0 : -1;
      btn.textContent = im.label;
      track.append(btn);
    });
    ctrl.append(track);
    top.append(ctrl);
  }

  const tagline = document.createElement('p');
  tagline.className = 'story-tagline';
  tagline.textContent = project.tagline;

  const footer = document.createElement('div');
  footer.className = 'story-footer';
  const stack = document.createElement('span');
  stack.className = 'story-stack';
  stack.textContent = project.stackLine;
  footer.append(stack);

  if (mode === 'catalog') {
    const actions = document.createElement('div');
    actions.className = 'story-actions';
    const firstRepo = project.repos[0];
    if (firstRepo) {
      const gh = document.createElement('a');
      gh.href = firstRepo.url;
      gh.target = '_blank';
      gh.rel = 'noopener noreferrer';
      gh.className = 'text-link';
      gh.textContent = `GitHub (${firstRepo.label}) ↗`;
      actions.append(gh);
    }
    const open = document.createElement('a');
    open.href = caseHref;
    open.className = 'story-open-btn';
    open.textContent = 'Ver caso →';
    actions.append(open);
    footer.append(actions);
  } else {
    const open = document.createElement('a');
    open.href = caseHref;
    open.className = 'story-open-btn';
    open.textContent = `Ver caso de ${project.title} →`;
    footer.append(open);
  }

  meta.append(top, tagline, footer);
  card.append(meta);
  return card;
}

function syncProjectsDom(bundle: PortfolioBundle, signal: AbortSignal): void {
  const homeGrid = qs<HTMLElement>('#home-projects-grid');
  const catalogGrid = qs<HTMLElement>('#editorial-grid');
  if (!bundle.projects.length) return;

  if (homeGrid) {
    homeGrid.textContent = '';
    bundle.projects.slice(0, 3).forEach((p, idx) => {
      homeGrid.append(buildProjectCard(p, idx, 'home'));
    });
    initProjects(signal);
  }
  if (catalogGrid) {
    catalogGrid.textContent = '';
    bundle.projects.forEach((p, idx) => {
      catalogGrid.append(buildProjectCard(p, idx, 'catalog'));
    });
    initProjects(signal);
  }
}

/**
 * Actualiza de forma segura el contenedor de métricas bento usando DOM API.
 */
function syncMetricsDom(bundle: PortfolioBundle): void {
  const container = qs<HTMLElement>('#metrics-bento');
  if (!container || !bundle.metrics.length) return;
  container.textContent = '';
  bundle.metrics.forEach((metric) => {
    const card = document.createElement('div');
    card.className = 'metric-card';
    const val = document.createElement('div');
    val.className = 'metric-value tabular';
    val.textContent = metric.value;
    const lbl = document.createElement('div');
    lbl.className = 'metric-label';
    lbl.textContent = metric.label;
    card.append(val, lbl);
    container.append(card);
  });
}

/**
 * Actualiza listas de experiencia y formación preservando la estructura semántica.
 */
function syncTimelineDom(containerId: string, items: PortfolioBundle['experience']): void {
  const container = qs<HTMLElement>(containerId);
  if (!container || !items.length) return;
  container.textContent = '';
  items.forEach((item) => {
    const row = document.createElement('article');
    row.className = 'timeline-row';
    const period = document.createElement('span');
    period.className = 'timeline-period tabular';
    period.textContent = item.period;
    const role = document.createElement('h3');
    role.className = 'timeline-role';
    role.textContent = item.title;
    const org = document.createElement('span');
    org.className = 'timeline-org';
    org.textContent = item.org;
    const summary = document.createElement('p');
    summary.className = 'timeline-summary';
    summary.textContent = item.summary;
    row.append(period, role, org, summary);
    container.append(row);
  });
}

/**
 * Actualiza el índice de repositorios GitHub desde PostgreSQL.
 */
function syncReposDom(bundle: PortfolioBundle): void {
  const container = qs<HTMLElement>('#repo-ledger');
  if (!container || !bundle.archiveRepos.length) return;
  container.textContent = '';
  bundle.archiveRepos.forEach((repo) => {
    const row = document.createElement('div');
    row.className = 'repo-row';
    const name = document.createElement('span');
    name.className = 'repo-name';
    name.textContent = repo.name;
    const summary = document.createElement('span');
    summary.className = 'repo-summary';
    summary.textContent = repo.summary;
    const lang = document.createElement('span');
    lang.className = 'repo-lang';
    lang.textContent = repo.language;
    const linksWrap = document.createElement('div');
    linksWrap.className = 'repo-links';
    repo.links.forEach((link) => {
      const a = document.createElement('a');
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'text-link';
      a.textContent = `${link.label} ↗`;
      linksWrap.append(a);
    });
    row.append(name, summary, lang, linksWrap);
    container.append(row);
  });
}

function syncProfileDom(bundle: PortfolioBundle): void {
  const bioEl = qs<HTMLElement>('#hero-bio');
  if (bioEl && bundle.site.bio) bioEl.textContent = bundle.site.bio;
  const portraitEl = qs<HTMLImageElement>('#hero-portrait');
  if (portraitEl && bundle.site.portraitImage && portraitEl.src !== bundle.site.portraitImage) {
    portraitEl.src = bundle.site.portraitImage;
  }
}

/**
 * Actualiza la etiqueta de origen en el banco de arquitectura del homeserver.
 */
function syncSourceStatus(source: 'api' | 'empty', agentCount: number): void {
  const el = qs<HTMLElement>('#workbench-source-status');
  if (!el) return;
  el.textContent =
    source === 'api'
      ? `Datos en vivo desde PostgreSQL · ${agentCount} flujos`
      : 'Sin conexión a PostgreSQL';
}

/**
 * Solicita el estado más reciente de PostgreSQL al backend API sin bloquear la UI.
 * @param signal - `AbortSignal` para cancelar en transiciones Astro.
 */
export async function syncPortfolioFromApi(signal: AbortSignal): Promise<void> {
  const metaApi = document.querySelector<HTMLMetaElement>('meta[name="portfolio-api-base"]');
  const apiBase = resolveApiBaseUrl(metaApi?.content);
  const timeoutCtrl = new AbortController();
  const timer = window.setTimeout(() => timeoutCtrl.abort(), 3500);
  const onAbort = () => timeoutCtrl.abort();
  signal.addEventListener('abort', onAbort, { once: true });

  try {
    const res = await fetch(`${apiBase}/portfolio`, {
      signal: timeoutCtrl.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok || signal.aborted) return;
    const json = await res.json();
    if (signal.aborted) return;

    const fresh = adaptPortfolioResponse(json, apiBase);
    const projectSig = (items: PortfolioBundle['projects']) =>
      JSON.stringify(items.map((p) => [p.slug, p.title, p.tagline, p.stackLine, p.images]));
    const projectsChanged = projectSig(getStore().projects) !== projectSig(fresh.projects);
    setStore(fresh);
    syncProfileDom(fresh);
    syncMetricsDom(fresh);
    syncTimelineDom('#experience-list', fresh.experience);
    syncTimelineDom('#education-list', fresh.education);
    syncReposDom(fresh);
    if (projectsChanged) {
      syncProjectsDom(fresh, signal);
    }
    refreshWorkbenchFromStore(signal);
    syncSourceStatus(fresh.source, fresh.agents.length);
  } catch {
    // Mantiene intacto el HTML SEO generado en build si la API no está accesible
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}
