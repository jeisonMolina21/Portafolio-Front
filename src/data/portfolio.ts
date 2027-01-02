/**
 * @fileoverview Tipos compartidos, identidad/contacto base y constantes puramente de UI.
 * Ningún texto de "Sobre mí", experiencia laboral, formación, métricas, proyectos,
 * workflows n8n, repositorios ni CVs se quema aquí: todo proviene de PostgreSQL
 * vía `GET /api/portfolio`.
 */

export type RoleKey = 'general' | 'fullstack' | 'automation' | 'cloud';
export type AgentKey = string;
export type ProjectCategory = 'all' | 'fullstack' | 'automation';

export interface CvExperienceItem {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface CvSkillGroup {
  group: string;
  items: string;
}

export interface CvDocument {
  key: RoleKey;
  label: string;
  headline: string;
  locationLine: string;
  summary: string;
  file: string;
  downloadName: string;
  experience: CvExperienceItem[];
  skills: CvSkillGroup[];
  education: string[];
  projects: { name: string; stack: string; desc: string }[];
  languages?: string[];
  certifications?: string[];
}

export interface RoleProfile {
  key: RoleKey;
  label: string;
}

export interface ProjectImage {
  label: string;
  webp: string;
  fallback: string;
  width: number;
  height: number;
  alt: string;
  surface: 'dark' | 'light' | 'photo';
}

export interface RepoLink {
  label: string;
  url: string;
}

export interface ProjectItem {
  id: number;
  slug: string;
  featured?: boolean;
  span?: 'wide' | 'narrow';
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  tagline: string;
  stackLine: string;
  images: ProjectImage[];
  problem: string;
  solution: string;
  outcome: string;
  architectureSteps: string[];
  learnings: string[];
  technologies: string[];
  repos: RepoLink[];
}

export interface ArchiveRepo {
  name: string;
  summary: string;
  language: string;
  links: RepoLink[];
}

export interface AgentNode {
  stage: string;
  title: string;
  sub: string;
}

export interface AgentSpec {
  key: AgentKey;
  tabLabel: string;
  title: string;
  summary: string;
  filename: string;
  latency: string;
  nodes: AgentNode[];
  stats: { label: string; value: string }[];
  payload: string;
}

export interface MetricItem {
  value: string;
  label: string;
}

export interface TimelineItem {
  period: string;
  title: string;
  org: string;
  summary: string;
}

/** Única información permitida en código cliente: nombre y canales de contacto. */
export const CONTACT_INFO = {
  name: 'Jeison Molina',
  email: 'andreyyeisonmg@gmail.com',
  phone: '+57 350 549 8014',
  location: 'Bogotá, Colombia',
  linkedin: 'https://www.linkedin.com/in/jeison-molina12/',
  github: 'https://github.com/jeisonMolina21',
  whatsapp: 'https://wa.me/573505498014',
  url: 'https://portafolio.markivo.site',
  host: 'portafolio.markivo.site',
  currentYear: new Date().getFullYear(),
} as const;

export const ROLE_ORDER: RoleKey[] = ['general', 'fullstack', 'automation', 'cloud'];

/** Etiquetas de interfaz para los tabs del visor de CV (los datos reales vienen de `cv_entries`). */
export const ROLES: Record<RoleKey, RoleProfile> = {
  general: { key: 'general', label: 'Integral' },
  fullstack: { key: 'fullstack', label: 'Fullstack' },
  automation: { key: 'automation', label: 'IA y n8n' },
  cloud: { key: 'cloud', label: 'CloudOps' },
};

export const PROJECT_FILTERS: { key: ProjectCategory; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'fullstack', label: 'Fullstack' },
  { key: 'automation', label: 'Automatización' },
];
