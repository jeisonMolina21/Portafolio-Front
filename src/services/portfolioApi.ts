/**
 * @fileoverview Adaptador/DTO estricto del backend (`GET /api/portfolio`).
 * Todo el contenido del portafolio (sobre mí, métricas, experiencia, formación,
 * habilidades, proyectos, workflows n8n, repositorios y CVs) proviene exclusivamente
 * de PostgreSQL. En build-time falla de forma explícita si la API no responde para
 * impedir desplegar HTML vacío o con datos quemados.
 */
import {
  CONTACT_INFO,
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
  headline: string;
  bio: string;
  description: string;
  ogImage: string;
  portraitImage: string;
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
  source: 'api' | 'empty';
  updatedAt: string;
  site: SiteMetaDto;
  metrics: MetricItem[];
  experience: TimelineItem[];
  education: TimelineItem[];
  skills: string[];
  projects: ProjectItem[];
  agents: AgentDto[];
  archiveRepos: ArchiveRepo[];
  cvDocuments: Partial<Record<RoleKey, CvDocument>>;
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

/**
 * Resuelve URLs de medios `/api/media/...` contra el origen real de la API
 * para funcionar tanto en local (`http://localhost:3000`) como en producción HTTPS.
 */
export function resolveMediaUrl(raw: string | undefined | null, apiBase: string): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:')) {
    return val;
  }
  if (val.startsWith('/api/media/')) {
    try {
      const origin = new URL(apiBase).origin;
      return `${origin}${val}`;
    } catch {
      return val;
    }
  }
  return val;
}

function mapProject(row: any, idx: number, apiBase: string): ProjectItem {
  const images = asArray<ProjectImage>(row.images).map((img) => ({
    ...img,
    webp: resolveMediaUrl(img.webp, apiBase),
    fallback: resolveMediaUrl(img.fallback, apiBase),
  }));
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
    webp: resolveMediaUrl(row.image_url, apiBase),
    fallback: resolveMediaUrl(row.image_url, apiBase),
    width: 1280,
    height: 720,
    alt: String(row.title || ''),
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
    categoryLabel: String(row.category_label || row.category || ''),
    year: String(row.year || ''),
    title: String(row.title || ''),
    seoTitle: String(row.seo_title || row.title || ''),
    seoDescription: String(row.seo_description || row.tagline || row.description || ''),
    tagline: String(row.tagline || row.description || ''),
    stackLine: String(row.stack_line || row.tech_stack || technologies.join(' · ')),
    images: images.length > 0 ? images : fallbackImg.fallback ? [fallbackImg] : [],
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
    key: String(row.workflow_key || row.key || ''),
    tabLabel: String(row.tab_label || row.title || ''),
    title: String(row.title || ''),
    summary: String(row.summary || ''),
    category: String(row.category || ''),
    status: String(row.status || ''),
    filename: String(row.filename || ''),
    latency: String(row.latency || ''),
    nodes: asArray(row.nodes),
    stats: asArray(row.stats),
    payload: String(row.payload || '{}'),
  };
}

/**
 * Bundle vacío con únicamente nombre y datos de contacto (sin contenido quemado).
 */
export function buildEmptyBundle(): PortfolioBundle {
  return {
    source: 'empty',
    updatedAt: '',
    site: {
      url: CONTACT_INFO.url,
      host: CONTACT_INFO.host,
      title: CONTACT_INFO.name,
      headline: '',
      bio: '',
      description: '',
      ogImage: '',
      portraitImage: '',
      name: CONTACT_INFO.name,
      email: CONTACT_INFO.email,
      phone: CONTACT_INFO.phone,
      location: CONTACT_INFO.location,
      linkedin: CONTACT_INFO.linkedin,
      github: CONTACT_INFO.github,
      whatsapp: CONTACT_INFO.whatsapp,
      currentYear: CONTACT_INFO.currentYear,
      lastModified: '',
    },
    metrics: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    agents: [],
    archiveRepos: [],
    cvDocuments: {},
  };
}

/**
 * Convierte la respuesta JSON de `GET /api/portfolio` en el DTO tipado del frontend.
 */
export function adaptPortfolioResponse(raw: any, apiBaseOverride?: string): PortfolioBundle {
  const base = buildEmptyBundle();
  if (!raw || typeof raw !== 'object') return base;

  const apiBase = resolveApiBaseUrl(apiBaseOverride ?? import.meta.env.PUBLIC_API_URL);
  const p = raw.profile || {};
  const waDigits = String(p.whatsapp || CONTACT_INFO.phone).replace(/\D/g, '');
  const bio = String(p.bio || p.bio_es || '');
  const headline = String(p.title || p.title_es || '');
  const site: SiteMetaDto = {
    url: String(p.site_url || CONTACT_INFO.url).replace(/\/$/, ''),
    host: String(p.site_host || CONTACT_INFO.host),
    title: String(p.seo_title || p.full_name || CONTACT_INFO.name),
    headline,
    bio,
    description: String(p.seo_description || bio),
    ogImage: resolveMediaUrl(p.og_image_url, apiBase),
    portraitImage: resolveMediaUrl(p.image_url, apiBase),
    name: String(p.full_name || CONTACT_INFO.name),
    email: String(p.email || CONTACT_INFO.email),
    phone: String(p.whatsapp || CONTACT_INFO.phone),
    location: String(p.location || CONTACT_INFO.location),
    linkedin: String(p.linkedin || CONTACT_INFO.linkedin),
    github: String(p.github || CONTACT_INFO.github),
    whatsapp: waDigits ? `https://wa.me/${waDigits}` : CONTACT_INFO.whatsapp,
    currentYear: CONTACT_INFO.currentYear,
    lastModified: String(raw.meta?.updatedAt || '').slice(0, 10),
  };

  const metrics: MetricItem[] = asArray<any>(raw.metrics).map((m) => ({
    value: String(m.value || ''),
    label: String(m.label || ''),
  }));

  const experience: TimelineItem[] = asArray<any>(raw.experience).map((e) => ({
    period: String(e.period || ''),
    title: String(e.role || e.title || ''),
    org: String(e.company || e.org || ''),
    summary: String(e.description || e.summary || ''),
  }));

  const education: TimelineItem[] = asArray<any>(raw.education).map((ed) => ({
    period: String(ed.period || ''),
    title: String(ed.degree || ed.title || ''),
    org: String(ed.institution || ed.org || ''),
    summary: String(ed.description || ed.summary || ''),
  }));

  const skills: string[] = Array.from(
    new Set(
      asArray<any>(raw.skills)
        .map((s) => (typeof s === 'string' ? s : String(s?.name || '')).trim())
        .filter(Boolean)
    )
  );

  const projects: ProjectItem[] = asArray<any>(raw.projects).map((row, idx) =>
    mapProject(row, idx, apiBase)
  );
  const agents: AgentDto[] = asArray<any>(raw.agents).map(mapAgent);
  const archiveRepos: ArchiveRepo[] = asArray<any>(raw.archiveRepos).map((r) => ({
    name: String(r.name || ''),
    summary: String(r.summary || ''),
    language: String(r.language || ''),
    links: asArray<RepoLink>(r.links),
  }));

  const cvDocuments: Partial<Record<RoleKey, CvDocument>> = {};
  asArray<any>(raw.cvDocuments).forEach((doc) => {
    const key = doc.role_key as RoleKey;
    if (key === 'general' || key === 'fullstack' || key === 'automation' || key === 'cloud') {
      cvDocuments[key] = {
        key,
        label: String(doc.label || ''),
        headline: String(doc.headline || ''),
        locationLine: String(doc.location_line || ''),
        summary: String(doc.summary || ''),
        file: String(doc.file_url || ''),
        downloadName: String(doc.download_name || ''),
        experience: asArray(doc.experience),
        skills: asArray(doc.skills),
        education: asArray(doc.education),
        projects: asArray(doc.projects),
        ...(Array.isArray(doc.languages) ? { languages: doc.languages } : {}),
        ...(Array.isArray(doc.certifications) ? { certifications: doc.certifications } : {}),
      };
    }
  });

  return {
    source: 'api',
    updatedAt: String(raw.meta?.updatedAt || new Date().toISOString()),
    site,
    metrics,
    experience,
    education,
    skills,
    projects,
    agents,
    archiveRepos,
    cvDocuments,
  };
}

let cachedPromise: Promise<PortfolioBundle> | null = null;

/**
 * Descarga los datos del portafolio exclusivamente desde PostgreSQL durante `astro build`.
 * Cachea la promesa por proceso de build para evitar peticiones repetidas por ruta.
 * Falla de forma explícita si la API no responde para nunca publicar datos quemados ni vacíos.
 */
export async function fetchPortfolioData(): Promise<PortfolioBundle> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const apiBase = resolveApiBaseUrl(import.meta.env.PUBLIC_API_URL);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`${apiBase}/portfolio`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      if (json?.meta?.source && json.meta.source !== 'postgresql') {
        throw new Error(`Fuente inesperada: ${json.meta.source}`);
      }
      return adaptPortfolioResponse(json, apiBase);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(
        `[portfolioApi] No se pudo obtener el portafolio desde ${apiBase}/portfolio (${msg}). ` +
          'El frontend no contiene datos quemados y requiere la API conectada a PostgreSQL.'
      );
    } finally {
      clearTimeout(timeout);
    }
  })();

  return cachedPromise;
}
