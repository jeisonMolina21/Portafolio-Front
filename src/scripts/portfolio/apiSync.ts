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
import { setStore } from './store';
import { refreshWorkbenchFromStore } from './workbench';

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

    const fresh = adaptPortfolioResponse(json);
    setStore(fresh);
    syncProfileDom(fresh);
    syncMetricsDom(fresh);
    syncTimelineDom('#experience-list', fresh.experience);
    syncTimelineDom('#education-list', fresh.education);
    syncReposDom(fresh);
    refreshWorkbenchFromStore(signal);
    syncSourceStatus(fresh.source, fresh.agents.length);
  } catch {
    // Mantiene intacto el HTML SEO generado en build si la API no está accesible
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}
