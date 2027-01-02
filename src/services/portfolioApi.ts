/**
 * @fileoverview Adaptador/DTO de lectura del backend (`GET /api/portfolio`).
 * Permite a Astro SSG consultar PostgreSQL en build-time (garantizando HTML SEO completo)
 * y degradar de forma explícita a datos de respaldo únicamente si la API no responde.
 */
import {
  AGENTS,
  AGENT_ORDER,
  ARCHIVE_REPOS,
  CV_DOCUMENTS,
  EDUCATION,
  EXPERIENCE,
  METRICS,
  PROJECTS,
  SITE_META,
  type AgentSpec,
  type ArchiveRepo,
  type CvDocument,
  type MetricItem,
  type ProjectCategory,
  type ProjectImage,
  type ProjectItem,
  type RepoLink,
  type RoleKey,
  type TimelineItem,
} from '../data/portfolio';

export interface SiteMetaDto {
  url: string;
  host: string;
  title: string;
  description: string;
  ogImage: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  whatsapp: string;
  currentYear: number;
  lastModified: string;
}

export interface AgentDto extends AgentSpec {
  category: string;
  status: string;
}

export interface PortfolioBundle {
  source: 'api' | 'fallback';
  updatedAt: string;
  site: SiteMetaDto;
  metrics: MetricItem[];
  experience: TimelineItem[];
  education: TimelineItem[];
  projects: ProjectItem[];
  agents: AgentDto[];
  archiveRepos: ArchiveRepo[];
  cvDocuments: Record<RoleKey, CvDocument>;
}

/**
 * Normaliza la URL base de la API aceptando valores con o sin sufijo `/api`.
 */
export function resolveApiBaseUrl(raw?: string): string {
  const value = (raw || '').trim().replace(/\/+$/, '');
  if (!value) {
    return import.meta.env.DEV
      ? 'http://localhost:3000/api'
      : 'https://api-portafolio.markivo.site/api';
  }
  return value.endsWith('/api') ? value : `${value}/api`;
}

function asArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function mapProject(row: any, idx: number): ProjectItem {
  const images = asArray<ProjectImage>(row.images);
  const repos = asArray<RepoLink>(row.repos);
  const technologies = asArray<string>(row.technologies);
  const slug =
    typeof row.slug === 'string' && row.slug.trim()
      ? row.slug.trim()
      : String(row.title || `proyecto-${idx + 1}`)
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

  const fallbackImg: ProjectImage = {
    label: 'Vista',
    webp: row.image_url || '/marketify-hero.webp',
    fallback: row.image_url || '/marketify-hero.jpg',
    width: 1200,
    height: 675,
    alt: String(row.title || 'Proyecto'),
    surface: 'dark',
  };

  return {
    id: Number(row.id) || idx + 1,
    slug,
    featured: Boolean(row.featured),
    span: row.span === 'wide' || row.span === 'narrow' ? row.span : undefined,
    category: (row.category === 'automation' ? 'automation' : 'fullstack') as Exclude<
      ProjectCategory,
      'all'
    >,
    categoryLabel:
      row.category_label || (row.category === 'automation' ? 'Automatización' : 'Fullstack'),
    year: String(row.year || '2026'),
    title: String(row.title || 'Proyecto'),
    seoTitle: String(row.seo_title || `${row.title} | Jeison Molina`),
    seoDescription: String(row.seo_description || row.tagline || row.description || ''),
    tagline: String(row.tagline || row.description || ''),
    stackLine: String(row.stack_line || row.tech_stack || technologies.join(' · ')),
    images: images.length > 0 ? images : [fallbackImg],
    problem: String(row.challenge || row.description || ''),
    solution: String(row.action || row.description || ''),
    outcome: String(row.result || row.impact || ''),
    architectureSteps: asArray<string>(row.architecture_steps),
    learnings: asArray<string>(row.learnings),
    technologies:
      technologies.length > 0
        ? technologies
        : String(row.tech_stack || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
    repos:
      repos.length > 0
        ? repos
        : row.github_url
          ? [{ label: 'Repositorio', url: String(row.github_url) }]
          : [],
  };
}

function mapAgent(row: any): AgentDto {
  return {
    key: String(row.workflow_key || row.key || 'workflow') as AgentSpec['key'],
    tabLabel: String(row.tab_label || row.title || 'Flujo'),
    title: String(row.title || 'Workflow'),
    summary: String(row.summary || ''),
    category: String(row.category || 'n8n'),
    status: String(row.status || 'activo'),
    filename: String(row.filename || 'workflow.json'),
    latency: String(row.latency || 'n/a'),
    nodes: asArray(row.nodes),
    stats: asArray(row.stats),
    payload: String(row.payload || '{}'),
  };
}

/**
 * Construye el paquete de respaldo tipado cuando la API no está disponible.
 */
export function buildFallbackBundle(): PortfolioBundle {
  return {
    source: 'fallback',
    updatedAt: SITE_META.lastModified,
    site: { ...SITE_META },
    metrics: [...METRICS],
    experience: [...EXPERIENCE],
    education: [...EDUCATION],
    projects: [...PROJECTS],
    agents: AGENT_ORDER.map((key) => ({
      ...AGENTS[key],
      category:
        key === 'homeserver' ? 'Infraestructura' : key === 'academic' ? 'M365 / Graph' : key === 'jobs' ? 'Automatización' : 'Agente IA',
      status: 'activo',
    })),
    archiveRepos: [...ARCHIVE_REPOS],
    cvDocuments: { ...CV_DOCUMENTS },
  };
}

/**
 * Convierte el JSON devuelto por `GET /api/portfolio` en el DTO tipado del frontend.
 */
export function adaptPortfolioResponse(raw: any): PortfolioBundle {
  const fallback = buildFallbackBundle();
  if (!raw || typeof raw !== 'object') return fallback;

  const p = raw.profile || {};
  const waDigits = String(p.whatsapp || fallback.site.phone).replace(/\D/g, '');
  const site: SiteMetaDto = {
    url: String(p.site_url || fallback.site.url).replace(/\/$/, ''),
    host: String(p.site_host || fallback.site.host),
    title: String(p.seo_title || fallback.site.title),
    description: String(p.seo_description || fallback.site.description),
    ogImage: String(p.og_image_url || fallback.site.ogImage),
    name: String(p.full_name || fallback.site.name),
    email: String(p.email || fallback.site.email),
    phone: String(p.whatsapp || fallback.site.phone),
    location: String(p.location || fallback.site.location),
    linkedin: String(p.linkedin || fallback.site.linkedin),
    github: String(p.github || fallback.site.github),
    whatsapp: waDigits ? `https://wa.me/${waDigits}` : fallback.site.whatsapp,
    currentYear: fallback.site.currentYear,
    lastModified: String(raw.meta?.updatedAt || fallback.site.lastModified).slice(0, 10),
  };

  const metrics: MetricItem[] =
    Array.isArray(raw.metrics) && raw.metrics.length > 0
      ? raw.metrics.map((m: any) => ({ value: String(m.value), label: String(m.label) }))
      : fallback.metrics;

  const experience: TimelineItem[] =
    Array.isArray(raw.experience) && raw.experience.length > 0
      ? raw.experience.map((e: any) => ({
          period: String(e.period || ''),
          title: String(e.role || e.title || ''),
          org: String(e.company || e.org || ''),
          summary: String(e.description || e.summary || ''),
        }))
      : fallback.experience;

  const education: TimelineItem[] =
    Array.isArray(raw.education) && raw.education.length > 0
      ? raw.education.map((ed: any) => ({
          period: String(ed.period || ''),
          title: String(ed.degree || ed.title || ''),
          org: String(ed.institution || ed.org || ''),
          summary: String(ed.description || ed.summary || ''),
        }))
      : fallback.education;

  const projects: ProjectItem[] =
    Array.isArray(raw.projects) && raw.projects.length > 0
      ? raw.projects.map(mapProject)
      : fallback.projects;

  const agents: AgentDto[] =
    Array.isArray(raw.agents) && raw.agents.length > 0
      ? raw.agents.map(mapAgent)
      : fallback.agents;

  const archiveRepos: ArchiveRepo[] =
    Array.isArray(raw.archiveRepos) && raw.archiveRepos.length > 0
      ? raw.archiveRepos.map((r: any) => ({
          name: String(r.name),
          summary: String(r.summary || ''),
          language: String(r.language || ''),
          links: asArray<RepoLink>(r.links),
        }))
      : fallback.archiveRepos;

  const cvDocuments: Record<RoleKey, CvDocument> = { ...fallback.cvDocuments };
  if (Array.isArray(raw.cvDocuments) && raw.cvDocuments.length > 0) {
    raw.cvDocuments.forEach((doc: any) => {
      const key = doc.role_key as RoleKey;
      if (key === 'general' || key === 'fullstack' || key === 'automation' || key === 'cloud') {
        cvDocuments[key] = {
          key,
          label: String(doc.label),
          headline: String(doc.headline),
          locationLine: String(doc.location_line),
          summary: String(doc.summary),
          file: String(doc.file_url),
          downloadName: String(doc.download_name),
          experience: asArray(doc.experience),
          skills: asArray(doc.skills),
          education: asArray(doc.education),
          projects: asArray(doc.projects),
          ...(Array.isArray(doc.languages) ? { languages: doc.languages } : {}),
          ...(Array.isArray(doc.certifications) ? { certifications: doc.certifications } : {}),
        } as CvDocument;
      }
    });
  }

  return {
    source: 'api',
    updatedAt: String(raw.meta?.updatedAt || new Date().toISOString()),
    site,
    metrics,
    experience,
    education,
    projects,
    agents,
    archiveRepos,
    cvDocuments,
  };
}

let cachedPromise: Promise<PortfolioBundle> | null = null;

/**
 * Descarga los datos del portafolio desde PostgreSQL durante `astro build`.
 * Cachea la promesa por proceso de build para evitar N fetches repetidos por ruta.
 */
export async function fetchPortfolioData(): Promise<PortfolioBundle> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const apiBase = resolveApiBaseUrl(import.meta.env.PUBLIC_API_URL);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${apiBase}/portfolio`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      return adaptPortfolioResponse(json);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[portfolioApi] API no accesible en build (${apiBase}): ${msg}. Usando respaldo tipado.`);
      return buildFallbackBundle();
    }
  })();

  return cachedPromise;
}
