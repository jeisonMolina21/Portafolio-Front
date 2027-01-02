/**
 * @fileoverview Fuente única de verdad del portafolio público de Jeison Molina.
 * Contiene metadatos SEO, perfiles de CV alineados a hechos verificados,
 * proyectos con slugs limpias para páginas de caso de estudio, flujos n8n y
 * trayectoria laboral/académica.
 * @author Jeison Molina
 * @date 2027-01-01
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
}

export interface RoleProfile {
  key: RoleKey;
  label: string;
  defaultAgent: AgentKey;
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

/** Metadatos globales de marca, SEO y canales de contacto verificados. */
export const SITE_META = {
  url: 'https://portafolio.markivo.site',
  host: 'portafolio.markivo.site',
  title: 'Jeison Molina | Fullstack, IA local y automatización n8n',
  description:
    'Portafolio de Jeison Molina en Bogotá: aplicaciones con React 19, Astro y Fastify 5, automatización ETL en Python, n8n e IA local en Ollama.',
  ogImage: 'https://portafolio.markivo.site/og-image.jpg',
  name: 'Jeison Molina',
  email: 'andreyyeisonmg@gmail.com',
  phone: '+57 350 549 8014',
  location: 'Bogotá, Colombia',
  linkedin: 'https://www.linkedin.com/in/jeison-molina12/',
  github: 'https://github.com/jeisonMolina21',
  whatsapp: 'https://wa.me/573505498014',
  currentYear: 2027,
  lastModified: '2027-01-01',
} as const;

export const ROLE_ORDER: RoleKey[] = ['general', 'fullstack', 'automation', 'cloud'];

/** Mapeo mínimo por perfil para evitar duplicación con `CV_DOCUMENTS`. */
export const ROLES: Record<RoleKey, RoleProfile> = {
  general: {
    key: 'general',
    label: 'Integral',
    defaultAgent: 'homeserver',
  },
  fullstack: {
    key: 'fullstack',
    label: 'Fullstack',
    defaultAgent: 'career-agent',
  },
  automation: {
    key: 'automation',
    label: 'IA y n8n',
    defaultAgent: 'academic-v6',
  },
  cloud: {
    key: 'cloud',
    label: 'CloudOps',
    defaultAgent: 'homeserver',
  },
};

export const METRICS: MetricItem[] = [
  { value: '60h+', label: 'Ahorro mensual con automatización' },
  { value: '5.000+', label: 'Usuarios en carnetización digital' },
  { value: '50K+', label: 'Marcas biométricas procesadas al día' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 1,
    slug: 'marketify',
    featured: true,
    category: 'fullstack',
    categoryLabel: 'Fullstack',
    year: '2026',
    title: 'Marketify',
    seoTitle: 'Marketify: E-commerce React 19 y Fastify 5 | Jeison Molina',
    seoDescription:
      'Caso de estudio de Marketify: e-commerce con React 19, TypeScript, Fastify 5, Prisma, SQLite, Zod, autenticación JWT/RBAC y documentación OpenAPI.',
    tagline:
      'Plataforma e-commerce con React 19, API REST en Fastify 5, Prisma y documentación OpenAPI.',
    stackLine: 'TypeScript · React 19 · Fastify 5 · Prisma · SQLite · Zod · Swagger',
    images: [
      {
        label: 'Tienda',
        webp: '/marketify-hero.webp',
        fallback: '/marketify-hero.jpg',
        width: 1280,
        height: 720,
        alt: 'Portada de la tienda e-commerce Marketify',
        surface: 'light',
      },
      {
        label: 'Dashboard',
        webp: '/marketify-admin.webp',
        fallback: '/marketify-admin.jpg',
        width: 1280,
        height: 714,
        alt: 'Panel administrativo de analíticas en Marketify',
        surface: 'dark',
      },
    ],
    problem:
      'Unificar catálogo, carrito, autenticación por rol, cotizaciones y notificaciones webhook en una arquitectura tipada y extensible.',
    solution:
      'Frontend React 19 + Vite desacoplado de un servidor Fastify 5 con JWT, Helmet, rate limit, validación Zod y Prisma ORM sobre SQLite.',
    outcome:
      '10 rutas REST documentadas en OpenAPI y motor de búsqueda preparado para escalar a proveedores federados.',
    architectureSteps: [
      'React 19 + Vite',
      'Fastify 5 REST + Zod',
      'JWT + RBAC + Rate Limit',
      'Prisma ORM + SQLite',
      'Swagger UI / OpenAPI',
    ],
    learnings: [
      'Validación estricta de contratos entrada/salida con Zod y generación de documentación viva en Swagger UI.',
      'Desacoplamiento completo entre cliente SPA y capa REST para habilitar pruebas independientes y despliegue en contenedores.',
    ],
    technologies: ['TypeScript', 'React 19', 'Vite 8', 'Fastify 5', 'Prisma 6', 'SQLite', 'Zod', 'Swagger UI'],
    repos: [
      { label: 'Frontend', url: 'https://github.com/jeisonMolina21/Marketify' },
      { label: 'Backend', url: 'https://github.com/jeisonMolina21/Marketify-Back' },
    ],
  },
  {
    id: 2,
    slug: 'corecredential',
    span: 'wide',
    category: 'fullstack',
    categoryLabel: 'Fullstack',
    year: '2026',
    title: 'CoreCredential',
    seoTitle: 'CoreCredential: SaaS de carnets QR | Jeison Molina',
    seoDescription:
      'Caso de estudio de CoreCredential: SaaS multi-tenant para diseñar, emitir y validar carnets digitales con QR, React 19, Express, MySQL y Mercado Pago.',
    tagline:
      'SaaS multi-tenant para diseñar, emitir y validar carnets digitales con QR y suscripciones.',
    stackLine: 'React 19 · Express · Sequelize · MySQL · Mercado Pago · JWT',
    images: [
      {
        label: 'Plataforma',
        webp: '/corecredential-dark.webp',
        fallback: '/corecredential-dark.jpg',
        width: 1280,
        height: 720,
        alt: 'Portada SaaS de gestión inteligente de carnets digitales en CoreCredential',
        surface: 'light',
      },
      {
        label: 'Actividad',
        webp: '/corecredential-preview.webp',
        fallback: '/corecredential-preview.png',
        width: 1280,
        height: 720,
        alt: 'Panel administrativo y vista HTML de CoreCredential',
        surface: 'light',
      },
    ],
    problem:
      'Reemplazar carnets físicos propensos a falsificación y centralizar sedes, áreas, cargos y cuotas por empresa.',
    solution:
      'API Express con Sequelize, MySQL, Helmet y JWT junto a un portal React 19 con diseñador de plantillas y cobros vía Mercado Pago.',
    outcome:
      'Más de 5.000 credenciales gestionables con identidad visual personalizada y aislamiento lógico por organización.',
    architectureSteps: [
      'Diseñador React 19',
      'API Express + Joi',
      'Auth JWT Multi-tenant',
      'Sequelize + MySQL',
      'Webhooks Mercado Pago',
    ],
    learnings: [
      'Modelado multi-tenant seguro garantizando que cada sede y empresa consulte únicamente sus propias credenciales.',
      'Flujo idempotente de suscripciones y validación instantánea de QR en dispositivos móviles.',
    ],
    technologies: ['React 19', 'Vite', 'Express', 'Sequelize', 'MySQL', 'JWT', 'Mercado Pago', 'Joi'],
    repos: [
      { label: 'Frontend', url: 'https://github.com/jeisonMolina21/CoreCredencialFront' },
      { label: 'Backend', url: 'https://github.com/jeisonMolina21/CoreCredencialBack' },
      { label: 'HTML/CSS/JS', url: 'https://github.com/jeisonMolina21/CoreCredential-Front-HTML' },
    ],
  },
  {
    id: 3,
    slug: 'guamal',
    span: 'narrow',
    category: 'fullstack',
    categoryLabel: 'Fullstack',
    year: '2026',
    title: 'Guamal (Villa MCJ)',
    seoTitle: 'Guamal Villa MCJ: Reservas y cabañas | Jeison Molina',
    seoDescription:
      'Caso de estudio de Guamal (Villa MCJ): plataforma de reservas para cabañas bioclimáticas con Astro 7, React 19, Fastify 5, Zod y concierge IA en n8n.',
    tagline:
      'Plataforma de reservas y turismo campestre para cabañas bioclimáticas en Guamal, Meta, con concierge IA en n8n.',
    stackLine: 'Astro 7 · React 19 · Fastify 5 · TypeScript · Tailwind 4 · n8n',
    images: [
      {
        label: 'Villa MCJ',
        webp: '/urbanos-preview.webp',
        fallback: '/urbanos-preview.jpg',
        width: 1280,
        height: 720,
        alt: 'Portada real de Villa MCJ en Vereda Las Violetas, Guamal, Meta',
        surface: 'photo',
      },
      {
        label: 'Reservas',
        webp: '/guamal-reservas.webp',
        fallback: '/guamal-reservas.jpg',
        width: 1280,
        height: 720,
        alt: 'Buscador real de disponibilidad check-in y check-out en Guamal Mini Barrio',
        surface: 'photo',
      },
    ],
    problem:
      'Unificar el catálogo del refugio, la consulta de disponibilidad check-in/check-out y la atención automática de huéspedes desde web y móvil.',
    solution:
      'Arquitectura de islas en Astro 7 + React 19 con Nanostores, API Fastify 5 + Zod + Sequelize, cliente móvil web y concierge IA en Typebot + n8n + Gemini.',
    outcome:
      'Tres clientes web/móvil compartiendo el mismo backend tipado en Docker + Nginx y atención 24/7 respaldada por PostgreSQL.',
    architectureSteps: [
      'Astro 7 + Islas React 19',
      'Buscador Check-in / Check-out',
      'API Fastify 5 + Zod',
      'Typebot + n8n + Gemini',
      'Nginx + Docker',
    ],
    learnings: [
      'Reutilización de esquemas y reglas de disponibilidad entre la landing principal, el portal HTML de reservas y el cliente móvil.',
      'Integración de un concierge IA en n8n con memoria en PostgreSQL sin acoplar la lógica conversacional al frontend.',
    ],
    technologies: ['Astro 7', 'React 19', 'Tailwind 4', 'Fastify 5', 'TypeScript', 'Zod', 'Sequelize', 'Nanostores', 'n8n'],
    repos: [
      { label: 'Frontend', url: 'https://github.com/jeisonMolina21/Guamal-Front' },
      { label: 'Backend', url: 'https://github.com/jeisonMolina21/Guamal-Back' },
      { label: 'Móvil', url: 'https://github.com/jeisonMolina21/Guamal-Mobile' },
      { label: 'HTML', url: 'https://github.com/jeisonMolina21/Guamal-Front-HTML' },
    ],
  },
  {
    id: 4,
    slug: 'kairos',
    span: 'narrow',
    category: 'automation',
    categoryLabel: 'Automatización',
    year: '2026',
    title: 'Kairós',
    seoTitle: 'Kairós: ETL biométrico en Python | Jeison Molina',
    seoDescription:
      'Caso de estudio de Kairós: motor ETL en Python y Pandas empaquetado como ejecutable Windows que concilia más de 50.000 marcas biométricas para nómina.',
    tagline:
      'Motor Python y ejecutable de escritorio que transforma reportes biométricos en Excel listo para nómina.',
    stackLine: 'Python · Pandas · Automatización Excel · PyInstaller',
    images: [
      {
        label: 'Pipeline',
        webp: '/kairos-dashboard.webp',
        fallback: '/kairos-dashboard.jpg',
        width: 1200,
        height: 670,
        alt: 'Vista del pipeline de conciliación biométrica Kairós',
        surface: 'dark',
      },
    ],
    problem:
      'Conciliar manualmente miles de registros de asistencia en Excel tomaba días cada mes y abría espacio a errores.',
    solution:
      'Scripts ETL en Python que limpian, agrupan por departamento y reordenan hojas de asistencia, empaquetados con instalador automático .exe.',
    outcome:
      'Procesa más de 50.000 marcas diarias y elimina hasta 12 días de trabajo manual al mes.',
    architectureSteps: [
      'Export Biométrico Raw',
      'Limpieza con Pandas',
      'Agrupación por Área',
      'Excel Validado Nómina',
      'Empaquetado PyInstaller',
    ],
    learnings: [
      'Detección determinista de anomalías en marcaciones duplicadas, turnos nocturnos y campos vacíos.',
      'Empaquetado autónomo con PyInstaller para usuarios finales sin instalar Python.',
    ],
    technologies: ['Python', 'Pandas', 'PyInstaller', 'Excel ETL', 'Batch'],
    repos: [
      { label: 'kairos-1.1', url: 'https://github.com/jeisonMolina21/kairos-1.1' },
      { label: 'kairos v1', url: 'https://github.com/jeisonMolina21/kairos' },
    ],
  },
  {
    id: 5,
    slug: 'homeserver-ia',
    span: 'wide',
    category: 'automation',
    categoryLabel: 'Automatización',
    year: '2026',
    title: 'Portafolio y Homeserver IA',
    seoTitle: 'Homeserver IA: n8n, Ollama y Docker | Jeison Molina',
    seoDescription:
      'Caso de estudio del homeserver IA en Ubuntu Server (8 vCPU, 14 GiB RAM): 19 contenedores Docker, n8n, Ollama CPU, PostgreSQL y Cloudflare Zero Trust.',
    tagline:
      'Ubuntu Server (8 vCPU / 14 GiB RAM) con 19 contenedores Docker, 6 workflows activos en n8n (129 nodos) y Ollama CPU local.',
    stackLine: 'Ubuntu · Docker Compose · n8n · Ollama · PostgreSQL · Cloudflare',
    images: [
      {
        label: 'Orquestación',
        webp: '/hermes-dashboard.webp',
        fallback: '/hermes-dashboard.jpg',
        width: 1200,
        height: 670,
        alt: 'Orquestación de flujos e identidades en el homeserver privado',
        surface: 'dark',
      },
      {
        label: 'BentoPDF',
        webp: '/homeserver-bentopdf.webp',
        fallback: '/homeserver-bentopdf.jpg',
        width: 1280,
        height: 720,
        alt: 'Herramienta BentoPDF autohospedada en el homeserver sobre Docker',
        surface: 'dark',
      },
    ],
    problem:
      'Ejecutar este portafolio, aplicaciones web, utilidades ofimáticas, bases de datos y 12 workflows documentados en n8n sin abrir puertos del router ni pagar APIs de inferencia.',
    solution:
      'Stack Ubuntu en Docker Compose (19 contenedores) con Nginx Alpine, PostgreSQL 16, MariaDB, Redis, Typebot, Nextcloud, BentoPDF, Cloudflare Tunnel y 4 modelos Ollama CPU.',
    outcome:
      'Despliegue continuo en portafolio.markivo.site con 6 workflows activos (129 nodos), 158 vacantes deduplicadas y cero costos recurrentes de inferencia.',
    architectureSteps: [
      'Cloudflare Zero Trust',
      'Nginx Alpine Static',
      'Docker Compose Stack',
      'n8n + PostgreSQL + Redis',
      'Ollama CPU Local',
    ],
    learnings: [
      'Control estricto de memoria RAM en inferencia CPU usando keep-alive y un solo modelo cargado a la vez.',
      'Publicación segura de múltiples servicios internos sin apertura de puertos ni IP pública fija.',
    ],
    technologies: ['Astro 6', 'React 19', 'Next.js', 'Docker Compose', 'Nginx', 'n8n', 'Ollama', 'Cloudflare Tunnel'],
    repos: [
      { label: 'Portafolio Front', url: 'https://github.com/jeisonMolina21/Portafolio-Front' },
      { label: 'Portafolio Back', url: 'https://github.com/jeisonMolina21/Portafolio-Back' },
    ],
  },
];

export const PROJECT_FILTERS: { key: ProjectCategory; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'fullstack', label: 'Fullstack' },
  { key: 'automation', label: 'Automatización' },
];

export const ARCHIVE_REPOS: ArchiveRepo[] = [
  {
    name: 'Marketify',
    summary: 'E-commerce React 19 + Fastify 5 + Prisma con Swagger y Zod.',
    language: 'TypeScript',
    links: [
      { label: 'Front', url: 'https://github.com/jeisonMolina21/Marketify' },
      { label: 'Back', url: 'https://github.com/jeisonMolina21/Marketify-Back' },
    ],
  },
  {
    name: 'CoreCredential',
    summary: 'Carnets digitales multi-tenant con QR y Mercado Pago.',
    language: 'JavaScript',
    links: [
      { label: 'Front', url: 'https://github.com/jeisonMolina21/CoreCredencialFront' },
      { label: 'Back', url: 'https://github.com/jeisonMolina21/CoreCredencialBack' },
      { label: 'HTML', url: 'https://github.com/jeisonMolina21/CoreCredential-Front-HTML' },
    ],
  },
  {
    name: 'Guamal (Villa MCJ)',
    summary: 'Plataforma de reservas y cabañas bioclimáticas en Guamal, Meta (web, HTML y móvil).',
    language: 'TypeScript',
    links: [
      { label: 'Front', url: 'https://github.com/jeisonMolina21/Guamal-Front' },
      { label: 'Back', url: 'https://github.com/jeisonMolina21/Guamal-Back' },
      { label: 'Móvil', url: 'https://github.com/jeisonMolina21/Guamal-Mobile' },
      { label: 'HTML', url: 'https://github.com/jeisonMolina21/Guamal-Front-HTML' },
    ],
  },
  {
    name: 'Kairós',
    summary: 'Automatización Python de asistencia biométrica e instalador .exe.',
    language: 'Python',
    links: [
      { label: 'v1.1', url: 'https://github.com/jeisonMolina21/kairos-1.1' },
      { label: 'v1.0', url: 'https://github.com/jeisonMolina21/kairos' },
    ],
  },
  {
    name: 'Portafolio',
    summary: 'Este sitio en Astro 6 + API Next.js servidos con Docker y Nginx.',
    language: 'TypeScript',
    links: [
      { label: 'Front', url: 'https://github.com/jeisonMolina21/Portafolio-Front' },
      { label: 'Back', url: 'https://github.com/jeisonMolina21/Portafolio-Back' },
    ],
  },
  {
    name: 'pizza-planeta',
    summary: 'Landing responsive para restaurante creada con HTML, CSS y JS.',
    language: 'CSS / JS',
    links: [{ label: 'Repo', url: 'https://github.com/jeisonMolina21/pizza-planeta' }],
  },
  {
    name: 'PRODUCT-CARD',
    summary: 'Tarjeta de producto interactiva con variantes y control de stock.',
    language: 'HTML / JS',
    links: [{ label: 'Repo', url: 'https://github.com/jeisonMolina21/PRODUCT-CARD' }],
  },
];

export const AGENT_ORDER: AgentKey[] = [
  'career-agent',
  'academic-v6',
  'villamcj-concierge',
  'typebot-portafolio',
  'typebot-villamcj',
  'media-drive-proxy',
  'sena-evaluator',
  'redactor-pruebas',
  'graduados-pruebas',
  'upload-sena-templates',
  'sub-academic',
  'sub-finances',
  'homeserver',
];

export const AGENTS: Record<AgentKey, AgentSpec> = {
  'career-agent': {
    key: 'career-agent',
    tabLabel: 'Carrera IA',
    title: 'Agente Integral de Carrera y Empleo (All-in-One)',
    summary:
      'Flujo principal de 67 nodos que orquesta búsqueda laboral, deduplicación en sent_jobs y asistencia vía Telegram con PostgreSQL y Ollama CPU.',
    filename: 'n8n_db/x7gfYXUwoxk9aCu8.json',
    latency: '67 nodos · CPU local',
    nodes: [
      { stage: 'Trigger', title: 'Cron / Telegram', sub: 'Evento cifrado' },
      { stage: 'LLM local', title: 'Qwen 2.5 3B', sub: 'Ollama CPU (4 modelos)' },
      { stage: 'Memoria', title: 'PostgreSQL 16', sub: 'sent_jobs + chat' },
      { stage: 'Acción', title: 'Telegram Bot', sub: 'Resumen accionable' },
    ],
    stats: [
      { label: 'Nodos', value: '67 nodos' },
      { label: 'Vacantes DB', value: '158 sent_jobs' },
      { label: 'Errores DLQ', value: '0' },
    ],
    payload: `{
  "workflow_id": "x7gfYXUwoxk9aCu8",
  "active": true,
  "nodes": 67,
  "llm_provider": "n8n-ollama",
  "models": ["qwen2.5:3b", "qwen2.5-coder:3b", "qwen2.5-coder:1.5b", "deepseek-r1:1.5b"],
  "database": "job_agent",
  "sent_jobs_count": 158,
  "bot_chat_memory": 10,
  "workflow_error_dlq": 0
}`,
  },
  'academic-v6': {
    key: 'academic-v6',
    tabLabel: 'Académica V6',
    title: 'Agente de Verificación Académica V6 (Trigger Correo - Definitivo)',
    summary:
      'Workflow de 22 nodos activado por correo mediante Microsoft Graph API y PostgreSQL para validar solicitudes y preparar respuestas trazables.',
    filename: 'n8n_db/TjnIhFPYavLkUopU.json',
    latency: '22 nodos · OAuth 2.0',
    nodes: [
      { stage: 'Trigger', title: 'MS Graph API', sub: 'Shared Mailbox' },
      { stage: 'Parser', title: 'Extracción ID', sub: 'Validación datos' },
      { stage: 'Datos', title: 'PostgreSQL 16', sub: 'Consulta estado' },
      { stage: 'Salida', title: 'Borrador Outlook', sub: 'Revisión humana' },
    ],
    stats: [
      { label: 'Nodos', value: '22 nodos' },
      { label: 'Auth', value: 'OAuth 2.0' },
      { label: 'Estado', value: 'Activo' },
    ],
    payload: `{
  "workflow_id": "TjnIhFPYavLkUopU",
  "active": true,
  "nodes": 22,
  "trigger": "microsoft_graph_email",
  "auth": "oauth2_credentials",
  "output": "outlook_draft_created"
}`,
  },
  'villamcj-concierge': {
    key: 'villamcj-concierge',
    tabLabel: 'Villa MCJ IA',
    title: 'Villa MCJ - Concierge IA Web (Gemini + Postgres)',
    summary:
      'Asistente web de 9 nodos conectado a Gemini y PostgreSQL para resolver dudas sobre cabañas bioclimáticas, tarifas y disponibilidad en Guamal.',
    filename: 'n8n_db/nIT3FPYgl4YgAXXK.json',
    latency: '9 nodos · Gemini',
    nodes: [
      { stage: 'Canal', title: 'Chat Web Villa MCJ', sub: 'Webhook HTTPS' },
      { stage: 'IA', title: 'Gemini', sub: 'Contexto turismo' },
      { stage: 'Memoria', title: 'PostgreSQL 16', sub: 'Historial sesión' },
      { stage: 'Salida', title: 'Respuesta JSON', sub: 'Disponibilidad' },
    ],
    stats: [
      { label: 'Nodos', value: '9 nodos' },
      { label: 'Backend', value: 'hs_villamcj_back' },
      { label: 'Estado', value: 'Activo' },
    ],
    payload: `{
  "workflow_id": "nIT3FPYgl4YgAXXK",
  "active": true,
  "nodes": 9,
  "paired_flows": ["wfTypebotVilla1", "wfMediaProxy001"],
  "backend_service": "hs_villamcj_back:3002"
}`,
  },
  'typebot-portafolio': {
    key: 'typebot-portafolio',
    tabLabel: 'Typebot Portafolio',
    title: 'WF_Typebot_Portafolio',
    summary:
      'Webhook de 11 nodos que conecta el asistente conversacional Typebot del portafolio con contexto actualizado desde PostgreSQL y Redis.',
    filename: 'n8n_db/wfTypebotPorta1.json',
    latency: '11 nodos · Redis',
    nodes: [
      { stage: 'Entrada', title: 'Typebot Viewer', sub: 'typebot_viewer:8092' },
      { stage: 'Sesión', title: 'Redis 7', sub: 'Estado conversacional' },
      { stage: 'Contexto', title: 'API Portafolio', sub: 'hs_portafolio_back' },
      { stage: 'Salida', title: 'Respuesta guiada', sub: 'Proyectos y CVs' },
    ],
    stats: [
      { label: 'Nodos', value: '11 nodos' },
      { label: 'Cache', value: 'typebot_redis' },
      { label: 'Estado', value: 'Activo' },
    ],
    payload: `{
  "workflow_id": "wfTypebotPorta1",
  "active": true,
  "nodes": 11,
  "cache": "typebot_redis",
  "target_api": "hs_portafolio_back:3001"
}`,
  },
  'typebot-villamcj': {
    key: 'typebot-villamcj',
    tabLabel: 'Typebot Villa',
    title: 'WF_Typebot_VillaMCJ',
    summary:
      'Flujo activo de 11 nodos que enruta consultas de huéspedes desde Typebot hacia el backend de reservas de cabañas en Guamal.',
    filename: 'n8n_db/wfTypebotVilla1.json',
    latency: '11 nodos · Webhook',
    nodes: [
      { stage: 'Canal', title: 'Typebot Builder', sub: 'typebot_builder:8091' },
      { stage: 'Validación', title: 'Check-in / Out', sub: 'Fechas y huéspedes' },
      { stage: 'API', title: 'hs_villamcj_back', sub: 'Puerto 3002' },
      { stage: 'Salida', title: 'Pre-reserva', sub: 'Resumen huésped' },
    ],
    stats: [
      { label: 'Nodos', value: '11 nodos' },
      { label: 'Servicio', value: 'Villa MCJ' },
      { label: 'Estado', value: 'Activo' },
    ],
    payload: `{
  "workflow_id": "wfTypebotVilla1",
  "active": true,
  "nodes": 11,
  "target_api": "hs_villamcj_back:3002"
}`,
  },
  'media-drive-proxy': {
    key: 'media-drive-proxy',
    tabLabel: 'Drive Proxy',
    title: 'WF_Media_Drive_Proxy',
    summary:
      'Proxy activo de 9 nodos que entrega recursos multimedia alojados en Google Drive sin exponer credenciales ni enlaces directos.',
    filename: 'n8n_db/wfMediaProxy001.json',
    latency: '9 nodos · Streaming',
    nodes: [
      { stage: 'Petición', title: 'Webhook HTTP', sub: 'ID de recurso' },
      { stage: 'Validación', title: 'Whitelist / MIME', sub: 'Control acceso' },
      { stage: 'Origen', title: 'Google Drive API', sub: 'OAuth 2.0' },
      { stage: 'Entrega', title: 'Binario cacheado', sub: 'Cabeceras HTTP' },
    ],
    stats: [
      { label: 'Nodos', value: '9 nodos' },
      { label: 'Origen', value: 'Google Drive' },
      { label: 'Estado', value: 'Activo' },
    ],
    payload: `{
  "workflow_id": "wfMediaProxy001",
  "active": true,
  "nodes": 9,
  "source": "google_drive_api"
}`,
  },
  'sena-evaluator': {
    key: 'sena-evaluator',
    tabLabel: 'Evaluador SENA',
    title: 'Evaluador Automático de Evidencias SENA V6.1',
    summary:
      'Workflow de 19 nodos en laboratorio para revisar evidencias académicas con rúbricas estructuradas y plantillas sincronizadas en Drive.',
    filename: 'n8n_db/sqSyGLeqfGCidMnR.json',
    latency: '19 nodos · Lab',
    nodes: [
      { stage: 'Entrada', title: 'Evidencia PDF/DOC', sub: 'Google Drive' },
      { stage: 'Rúbrica', title: 'Análisis IA', sub: 'Criterios SENA' },
      { stage: 'Validación', title: 'Reglas V6.1', sub: 'Puntaje y hallazgos' },
      { stage: 'Salida', title: 'Informe', sub: 'Retroalimentación' },
    ],
    stats: [
      { label: 'Nodos', value: '19 nodos' },
      { label: 'Versión', value: 'V6.1' },
      { label: 'Estado', value: 'Borrador' },
    ],
    payload: `{
  "workflow_id": "sqSyGLeqfGCidMnR",
  "active": false,
  "nodes": 19,
  "stage": "lab_testing"
}`,
  },
  'redactor-pruebas': {
    key: 'redactor-pruebas',
    tabLabel: 'Redactor QA',
    title: 'Agente Redactor de Pruebas - 5 Casos Reales',
    summary:
      'Flujo compacto de 4 nodos en laboratorio orientado a redactar casos de prueba reales y criterios de aceptación estructurados.',
    filename: 'n8n_db/3kmd7VQxcIjFmrWf.json',
    latency: '4 nodos · Lab',
    nodes: [
      { stage: 'Entrada', title: 'Spec de flujo', sub: '5 casos base' },
      { stage: 'Redacción', title: 'Prompt QA', sub: 'Formato uniforme' },
      { stage: 'Validación', title: 'Checklist', sub: 'Precondiciones' },
      { stage: 'Salida', title: 'Payload pruebas', sub: 'Revisión manual' },
    ],
    stats: [
      { label: 'Nodos', value: '4 nodos' },
      { label: 'Cobertura', value: '5 casos' },
      { label: 'Estado', value: 'Borrador' },
    ],
    payload: `{
  "workflow_id": "3kmd7VQxcIjFmrWf",
  "active": false,
  "nodes": 4,
  "stage": "lab_testing"
}`,
  },
  'graduados-pruebas': {
    key: 'graduados-pruebas',
    tabLabel: 'Graduados QA',
    title: 'Verificación de Graduados PruebasMari',
    summary:
      'Banco de pruebas de 22 nodos que replica la verificación documental de graduados antes de promover cambios al flujo académico productivo.',
    filename: 'n8n_db/tCyLxfYR6IJP6qje.json',
    latency: '22 nodos · Lab',
    nodes: [
      { stage: 'Trigger', title: 'Caso simulado', sub: 'Staging QA' },
      { stage: 'Cruce', title: 'Base histórica', sub: 'Graduados' },
      { stage: 'Reglas', title: 'Validación estado', sub: 'Sin side-effects' },
      { stage: 'Salida', title: 'Dictamen prueba', sub: 'Trazabilidad' },
    ],
    stats: [
      { label: 'Nodos', value: '22 nodos' },
      { label: 'Entorno', value: 'Pruebas' },
      { label: 'Estado', value: 'Borrador' },
    ],
    payload: `{
  "workflow_id": "tCyLxfYR6IJP6qje",
  "active": false,
  "nodes": 22,
  "stage": "staging_qa"
}`,
  },
  'upload-sena-templates': {
    key: 'upload-sena-templates',
    tabLabel: 'Plantillas SENA',
    title: 'Subir Plantillas SENA a Google Drive',
    summary:
      'Utilidad de 3 nodos para cargar y versionar plantillas base empleadas por el evaluador automático de evidencias SENA.',
    filename: 'n8n_db/uploadSenaTemplates01.json',
    latency: '3 nodos · Drive',
    nodes: [
      { stage: 'Trigger', title: 'Manual / Webhook', sub: 'Carga controlada' },
      { stage: 'Mapeo', title: 'Metadatos', sub: 'Carpeta destino' },
      { stage: 'Storage', title: 'Google Drive', sub: 'Plantillas base' },
      { stage: 'Estado', title: 'ID registrado', sub: 'Listo para V6.1' },
    ],
    stats: [
      { label: 'Nodos', value: '3 nodos' },
      { label: 'Destino', value: 'Google Drive' },
      { label: 'Estado', value: 'Borrador' },
    ],
    payload: `{
  "workflow_id": "uploadSenaTemplates01",
  "active": false,
  "nodes": 3,
  "destination": "google_drive"
}`,
  },
  'sub-academic': {
    key: 'sub-academic',
    tabLabel: 'Sub Agenda',
    title: '[Subflujo] Agenda Académica',
    summary:
      'Subflujo modular de 4 nodos diseñado para consultar y consolidar entregas y fechas clave de la agenda académica.',
    filename: 'n8n_db/subAcademic00001.json',
    latency: '4 nodos · Subflujo',
    nodes: [
      { stage: 'Entrada', title: 'Execute Workflow', sub: 'Parámetros fecha' },
      { stage: 'Consulta', title: 'Eventos', sub: 'Calendario / DB' },
      { stage: 'Filtro', title: 'Prioridad', sub: 'Pendientes' },
      { stage: 'Retorno', title: 'Resumen JSON', sub: 'Al flujo padre' },
    ],
    stats: [
      { label: 'Nodos', value: '4 nodos' },
      { label: 'Tipo', value: 'Subflujo' },
      { label: 'Estado', value: 'Borrador' },
    ],
    payload: `{
  "workflow_id": "subAcademic00001",
  "active": false,
  "nodes": 4,
  "type": "subworkflow"
}`,
  },
  'sub-finances': {
    key: 'sub-finances',
    tabLabel: 'Sub Finanzas',
    title: '[Subflujo] Finanzas Personales',
    summary:
      'Subflujo reutilizable de 9 nodos para registrar movimientos, categorizar gastos y devolver balances consolidados al asistente principal.',
    filename: 'n8n_db/subFinances00001.json',
    latency: '9 nodos · Subflujo',
    nodes: [
      { stage: 'Entrada', title: 'Execute Workflow', sub: 'Registro gasto/ingreso' },
      { stage: 'Normaliza', title: 'Categoría y monto', sub: 'Validación numérica' },
      { stage: 'Persistencia', title: 'PostgreSQL 16', sub: 'Libro personal' },
      { stage: 'Retorno', title: 'Balance periodo', sub: 'Resumen JSON' },
    ],
    stats: [
      { label: 'Nodos', value: '9 nodos' },
      { label: 'Tipo', value: 'Subflujo' },
      { label: 'Estado', value: 'Borrador' },
    ],
    payload: `{
  "workflow_id": "subFinances00001",
  "active": false,
  "nodes": 9,
  "type": "subworkflow"
}`,
  },
  homeserver: {
    key: 'homeserver',
    tabLabel: 'Homeserver',
    title: 'Ubuntu Server · 8 vCPU / 14 GiB RAM y 19 contenedores',
    summary:
      'Ecosistema autohospedado (3.2 GiB usados / 11 GiB libres) con n8n, Ollama CPU, PostgreSQL 16, MariaDB, Typebot, Nextcloud, Collabora, BentoPDF y 4 backends.',
    filename: 'homeserver/docker-stacks.yml',
    latency: '0 puertos WAN',
    nodes: [
      { stage: 'Edge', title: 'Cloudflare Tunnel', sub: '*.markivo.site' },
      { stage: 'Proxy', title: 'hs_web_proxy', sub: 'Nginx ports 8081-8087' },
      { stage: 'Apps', title: '4 Backends + Typebot', sub: 'Ports 3001-3004 / 8091+' },
      { stage: 'Datos e IA', title: 'PG16 + Ollama CPU', sub: '8 vCPU · 14 GiB RAM' },
    ],
    stats: [
      { label: 'Hardware', value: '8 vCPU / 14 GiB' },
      { label: 'Contenedores', value: '19 activos' },
      { label: 'Workflows', value: '6 activos (129 nodos)' },
    ],
    payload: `hardware: { vcpu: 8, ram_gib: 14, ram_used_gib: 3.2, ram_available_gib: 11 }
workflows_n8n: { named_total: 12, active: 6, active_nodes: 129, lab: 6, lab_nodes: 61 }
stacks:
  ai_stack: [n8n-engine, n8n-ollama, n8n-postgres, job-connector, dsh-server]
  apps_stack: [hs_portafolio_back, hs_villamcj_back, hs_ecommerce_back, hs_corecredential_back, hs_web_proxy]
  chatbot_stack: [typebot_builder, typebot_viewer, typebot_redis, typebot_mailpit]
  office_stack: [hs_nextcloud, hs_collabora, hs_bentopdf]
  infra: [hs_mariadb, hs_portainer]`,
  },
};

/** Trayectoria unificada alineada exactamente con los CVs ATS. */
export const EXPERIENCE: TimelineItem[] = [
  {
    period: 'Jul 2025 - Mar 2026',
    title: 'Desarrollador Fullstack, Automatización y Soporte TI',
    org: 'Fundación Universitaria Horizonte · Bogotá',
    summary:
      'Carnetización digital institucional (React, Node.js, PostgreSQL), ETL biométrico Kairós, sincronización Microsoft 365 con Graph API y soporte N1/N2 en ServiceNow.',
  },
  {
    period: 'Abr 2024 - Actualidad',
    title: 'Desarrollador Fullstack y Automatización Python',
    org: 'Freelance · Remoto',
    summary:
      'Aplicaciones web tipadas con React 19, Astro y Fastify 5, bots RPA/ETL en Python e infraestructura propia con Docker, PostgreSQL y n8n.',
  },
  {
    period: 'Oct 2023 - Mar 2024',
    title: 'Ingeniero de Automatización e Integraciones',
    org: 'Gi Group · Bogotá',
    summary:
      'Pipelines ETL en Python y MySQL para tableros Power BI, logs estructurados y auditoría de consistencia de datos.',
  },
];

export const EDUCATION: TimelineItem[] = [
  {
    period: '2023 - 2027',
    title: 'Ingeniería de Sistemas (7mo semestre)',
    org: 'Corporación Unificada Nacional (CUN)',
    summary: 'Arquitectura de software, redes, bases de datos y seguridad informática.',
  },
  {
    period: '2024 - 2026',
    title: 'Tecnólogo en Análisis y Desarrollo de Software',
    org: 'Servicio Nacional de Aprendizaje (SENA)',
    summary: 'Ciclo de vida del software, desarrollo web y modelado relacional.',
  },
];

/** Hojas de vida ATS de 1 página alineadas a repositorios reales y URLs HTTPS. */
export const CV_DOCUMENTS: Record<RoleKey, CvDocument> = {
  general: {
    key: 'general',
    label: 'Integral',
    headline: 'Desarrollador Full Stack, Automatización IA (n8n) y CloudOps',
    locationLine:
      'Bogotá, Colombia · Remoto LATAM/US · andreyyeisonmg@gmail.com · +57 350 549 8014',
    summary:
      'Desarrollador con 2.5 años de experiencia integrando aplicaciones web y APIs REST tipadas (React 19, Astro, Fastify 5, Express, SQL), automatización ETL/RPA e IA local (Python, Pandas, n8n, Ollama CPU, Microsoft Graph API) y Soporte TI N1/N2 e infraestructura autohospedada (Ubuntu Server, Docker, Nginx, Cloudflare Zero Trust, Microsoft 365).',
    file: '/cv-general.pdf',
    downloadName: 'CV_Jeison_Molina_Integral.pdf',
    experience: [
      {
        role: 'Desarrollador Fullstack, Automatización IA y Soporte TI',
        company: 'Fundación Universitaria Horizonte · Bogotá',
        period: 'Jul 2025 – Mar 2026',
        highlights: [
          'Arquitecté la plataforma institucional de carnetización digital (React, Node.js/Express, PostgreSQL/MySQL) con JWT y RBAC para +5.000 usuarios.',
          'Construí pipelines ETL en Python y Pandas (Kairós) para conciliar +50.000 marcas biométricas diarias con 99.8% de integridad.',
          'Resolví +100 incidentes mensuales N1/N2 en ServiceNow y Jira sosteniendo SLA superior al 95%.',
        ],
      },
      {
        role: 'Desarrollador Fullstack, Python/n8n y CloudOps',
        company: 'Freelance · Remoto',
        period: 'Abr 2024 – Actualidad',
        highlights: [
          'Desarrollé Marketify (React 19, Fastify 5, Prisma, SQLite, Zod), CoreCredential (SaaS QR) y Guamal Villa MCJ (reservas de cabañas bioclimáticas en Astro 7 + Fastify 5).',
          'Opero homeserver Ubuntu (8 vCPU / 14 GiB RAM) con 19 contenedores Docker, 6 workflows activos en n8n (129 nodos, 12 documentados), 4 modelos Ollama CPU y Cloudflare Zero Trust ($0/mes en tokens).',
        ],
      },
      {
        role: 'Ingeniero de Automatización, Integraciones y Soporte TI',
        company: 'Gi Group · Bogotá',
        period: 'Oct 2023 – Mar 2024',
        highlights: [
          'Implementé integraciones y ETL en Python, SQL y MySQL (+30% estabilidad de lotes y -50% en tiempos de reportes Power BI).',
        ],
      },
    ],
    skills: [
      { group: 'Lenguajes', items: 'TypeScript, JavaScript (ES6+), Python, SQL, PowerShell, Bash' },
      { group: 'Frontend', items: 'React 19, Astro 6/7, Next.js, Tailwind CSS 4, HTML5, CSS3' },
      { group: 'Backend', items: 'Node.js, Fastify 5, Express, REST APIs, Zod, Prisma, Sequelize, JWT, OAuth 2.0' },
      { group: 'Datos, ETL e IA', items: 'Pandas, NumPy, n8n, Ollama, Microsoft Graph API, RPA, Power BI' },
      { group: 'Bases de Datos y CloudOps', items: 'PostgreSQL, MySQL/MariaDB, SQLite, Redis, Ubuntu Server, Docker, Nginx, Cloudflare Zero Trust' },
      { group: 'Soporte TI y Redes', items: 'N1/N2, ServiceNow, Jira, Microsoft 365, Azure AD, ITIL, TCP/IP, DNS, DHCP, VPN' },
    ],
    education: [
      'Ingeniería de Sistemas (7mo semestre) · CUN (2023 – 2027)',
      'Tecnólogo en Análisis y Desarrollo de Software · SENA (2024 – 2026)',
    ],
    projects: [
      { name: 'Marketify', stack: 'React 19, Fastify 5, Prisma, SQLite, Zod', desc: 'E-commerce tipado con OpenAPI/Swagger.' },
      { name: 'CoreCredential', stack: 'React 19, Express, MySQL, JWT', desc: 'SaaS multi-tenant de carnets digitales con QR.' },
      { name: 'Kairós', stack: 'Python, Pandas, PyInstaller', desc: 'ETL biométrico (+50K marcas diarias).' },
      { name: 'Homeserver IA & Zero Trust', stack: 'Ubuntu, Docker, n8n, Ollama, Cloudflare', desc: '8 vCPU / 14 GiB RAM, 19 contenedores y 6 workflows activos (129 nodos).' },
    ],
  },
  fullstack: {
    key: 'fullstack',
    label: 'Fullstack',
    headline: 'Desarrollador Full Stack | React 19, Astro, Fastify 5 y SQL',
    locationLine:
      'Bogotá, Colombia · Remoto LATAM/US · andreyyeisonmg@gmail.com · +57 350 549 8014',
    summary:
      'Desarrollador Full Stack con 2.5 años de experiencia construyendo aplicaciones web y APIs REST tipadas con React 19, Astro, Node.js (Fastify 5 y Express), TypeScript, PostgreSQL, MySQL y SQLite. Enfocado en arquitectura limpia, validación con Zod, seguridad JWT/OAuth2 y despliegues en Docker.',
    file: '/cv-fullstack.pdf',
    downloadName: 'CV_Jeison_Molina_Fullstack.pdf',
    experience: [
      {
        role: 'Desarrollador Fullstack, Automatización y Soporte TI',
        company: 'Fundación Universitaria Horizonte · Bogotá',
        period: 'Jul 2025 – Mar 2026',
        highlights: [
          'Arquitecté la plataforma de carnetización digital (React, Node.js/Express, PostgreSQL/MySQL) con JWT y RBAC para más de 5.000 usuarios.',
          'Integré Microsoft Graph API y Azure AD para sincronizar y aprovisionar más de 500 cuentas institucionales.',
          'Optimicé vistas y consultas críticas de base de datos reduciendo tiempos de respuesta en un 40%.',
        ],
      },
      {
        role: 'Desarrollador Fullstack y Backend',
        company: 'Freelance · Remoto',
        period: 'Abr 2024 – Actualidad',
        highlights: [
          'Construí Marketify con React 19, TypeScript, Fastify 5, Prisma, SQLite, Zod y 10 rutas REST documentadas en OpenAPI/Swagger.',
          'Desarrollé CoreCredential (SaaS multi-tenant de carnets QR con Express, Sequelize, MySQL y Mercado Pago) y Guamal (Astro 7 + Fastify 5).',
          'Creé índices y procedimientos almacenados acelerando reportes SQL en un 60%.',
        ],
      },
      {
        role: 'Ingeniero de Integraciones y Automatización',
        company: 'Gi Group · Bogotá',
        period: 'Oct 2023 – Mar 2024',
        highlights: [
          'Desarrollé scripts de integración en Python y SQL para sincronización empresarial con logs estructurados (+30% estabilidad).',
        ],
      },
    ],
    skills: [
      { group: 'Lenguajes', items: 'TypeScript, JavaScript (ES6+), Python, SQL' },
      { group: 'Frontend', items: 'React 19, Astro 6/7, Next.js, Tailwind CSS 4, HTML5, CSS3' },
      { group: 'Backend', items: 'Node.js, Fastify 5, Express, REST APIs, Zod, Prisma, Sequelize, JWT, OAuth 2.0' },
      { group: 'Datos y DevOps', items: 'PostgreSQL, MySQL/MariaDB, SQLite, SQL Server, Docker, Nginx, Git, Linux' },
    ],
    education: [
      'Ingeniería de Sistemas (7mo semestre) · CUN (2023 – 2027)',
      'Tecnólogo en Análisis y Desarrollo de Software · SENA (2024 – 2026)',
    ],
    projects: [
      {
        name: 'Marketify',
        stack: 'React 19, TypeScript, Fastify 5, Prisma, SQLite, Zod, Swagger UI',
        desc: 'E-commerce tipado con catálogo, carrito, RBAC, cotizaciones y webhooks documentados en OpenAPI.',
      },
      {
        name: 'CoreCredential',
        stack: 'React 19, Express, Sequelize, MySQL, JWT, Mercado Pago',
        desc: 'SaaS multi-tenant para diseñar, emitir y validar carnets digitales con códigos QR únicos.',
      },
    ],
  },
  automation: {
    key: 'automation',
    label: 'IA y n8n',
    headline: 'Desarrollador Python y Automatización | ETL, RPA, n8n e IA local',
    locationLine:
      'Bogotá, Colombia · Remoto LATAM/US · andreyyeisonmg@gmail.com · +57 350 549 8014',
    summary:
      'Desarrollador Python y especialista en automatización con 2.5 años de experiencia creando pipelines ETL masivos, bots RPA y 6 workflows activos en n8n (129 nodos; 12 documentados) con PostgreSQL, Microsoft Graph API e inferencia local en Ollama sin costos de API.',
    file: '/cv-automation.pdf',
    downloadName: 'CV_Jeison_Molina_Automation.pdf',
    experience: [
      {
        role: 'Desarrollador Python y Especialista en Automatización',
        company: 'Fundación Universitaria Horizonte · Bogotá',
        period: 'Jul 2025 – Mar 2026',
        highlights: [
          'Construí pipelines ETL en Python y Pandas (Proyecto Kairós) para procesar 50.000+ marcas biométricas diarias con 99.8% de integridad.',
          'Automaticé aprovisionamiento de identidades M365/Azure AD con n8n, Python y Graph API (-70% validaciones manuales).',
          'Orquesté sub-workflows asíncronos en n8n para generación y envío de reportes académicos.',
        ],
      },
      {
        role: 'Desarrollador Python y Automatización IA',
        company: 'Freelance · Remoto',
        period: 'Abr 2024 – Actualidad',
        highlights: [
          'Desplegué homeserver IA con Ubuntu, Docker Compose, n8n, PostgreSQL y Ollama CPU (Qwen 2.5, DeepSeek R1) con $0/mes en tokens.',
          'Desarrollé bots RPA en Python para migrar Excel a MySQL y conciliaciones operativas (-60% tiempo manual).',
        ],
      },
      {
        role: 'Ingeniero de Automatización',
        company: 'Gi Group · Bogotá',
        period: 'Oct 2023 – Mar 2024',
        highlights: [
          'Implementé ETL en Python y MySQL alimentando Power BI, reduciendo a la mitad el tiempo de reportes ejecutivos.',
        ],
      },
    ],
    skills: [
      { group: 'Lenguajes', items: 'Python, SQL, TypeScript, JavaScript, PowerShell, Bash' },
      { group: 'Datos y ETL', items: 'Pandas, NumPy, Pipelines ETL, Excel Automation, PyInstaller, Power BI' },
      { group: 'Automatización e IA', items: 'n8n, Ollama (Qwen 2.5, DeepSeek R1), Microsoft Graph API, OAuth 2.0, RPA' },
      { group: 'Datos y DevOps', items: 'PostgreSQL, MySQL/MariaDB, Redis, Docker Compose, Linux, Cloudflare Tunnel' },
    ],
    education: [
      'Ingeniería de Sistemas (7mo semestre) · CUN (2023 – 2027)',
      'Tecnólogo en Análisis y Desarrollo de Software · SENA (2024 – 2026)',
    ],
    projects: [
      {
        name: 'Kairós',
        stack: 'Python, Pandas, Excel ETL, PyInstaller',
        desc: 'Motor de escritorio .exe que procesa más de 50.000 marcas biométricas diarias y ahorra hasta 12 días manuales al mes.',
      },
      {
        name: 'Homeserver IA y Orquestador n8n',
        stack: 'n8n, Ollama CPU, PostgreSQL, Docker Compose, Cloudflare Tunnel',
        desc: '6 workflows activos (129 nodos, 12 documentados) operando 24/7 con PostgreSQL y 4 modelos locales Ollama CPU sin APIs de pago.',
      },
    ],
  },
  cloud: {
    key: 'cloud',
    label: 'CloudOps',
    headline: 'Soporte TI, Microsoft 365 y CloudOps | Linux, Docker y Redes',
    locationLine:
      'Bogotá, Colombia · Remoto LATAM/US · andreyyeisonmg@gmail.com · +57 350 549 8014',
    summary:
      'Especialista en Soporte TI (N1/N2), Microsoft 365 y CloudOps con 2.5 años de experiencia administrando identidades en Azure AD, resolviendo incidentes bajo SLA en ServiceNow/Jira y operando infraestructura Ubuntu Server, Docker Compose, Nginx y Cloudflare Zero Trust.',
    file: '/cv-helpdesk.pdf',
    downloadName: 'CV_Jeison_Molina_Soporte_CloudOps.pdf',
    experience: [
      {
        role: 'Soporte TI, Mesa de Ayuda y Administración M365',
        company: 'Fundación Universitaria Horizonte · Bogotá',
        period: 'Jul 2025 – Mar 2026',
        highlights: [
          'Resolví 100+ incidentes mensuales N1/N2 en ServiceNow y Jira Service Desk manteniendo cumplimiento SLA superior al 95%.',
          'Administré el ciclo de vida, licencias y accesos de 500+ usuarios en Microsoft 365 y Azure Active Directory.',
          'Diagnostiqué redes cableadas, Wi-Fi, VPN, DNS y DHCP en laboratorios y dependencias académicas.',
        ],
      },
      {
        role: 'Consultor TI y CloudOps',
        company: 'Freelance · Remoto',
        period: 'Abr 2024 – Actualidad',
        highlights: [
          'Operé stack Ubuntu Server con Docker Compose, Nginx Alpine, PostgreSQL, Redis y Cloudflare Tunnel sin puertos expuestos.',
          'Configuré redes LAN/Wi-Fi, routers, switches, NAS y guías técnicas de resolución para usuarios finales.',
        ],
      },
      {
        role: 'Soporte Operativo TI',
        company: 'Gi Group · Bogotá',
        period: 'Oct 2023 – Mar 2024',
        highlights: [
          'Audité logs de sincronización, conectividad de bases de datos y copias de seguridad periódicas en red.',
        ],
      },
    ],
    skills: [
      { group: 'Soporte TI e Identidad', items: 'N1/N2, ServiceNow, Jira Service Desk, Microsoft 365, Azure AD, SLAs, ITIL' },
      { group: 'CloudOps y Linux', items: 'Ubuntu Server, Docker Compose, Nginx, Cloudflare Zero Trust, GitHub Actions' },
      { group: 'Redes y Sistemas', items: 'TCP/IP, DNS, DHCP, VPN, Windows/Linux, Hardware, NAS' },
      { group: 'Scripting y Datos', items: 'PowerShell, Bash, Python, SQL, PostgreSQL, MySQL' },
    ],
    education: [
      'Ingeniería de Sistemas (7mo semestre) · CUN (2023 – 2027)',
      'Tecnólogo en Análisis y Desarrollo de Software · SENA (2024 – 2026)',
    ],
    projects: [
      {
        name: 'Homeserver Zero Trust',
        stack: 'Ubuntu Server, Docker Compose, Nginx, PostgreSQL, Cloudflare Tunnel',
        desc: '8 vCPU / 14 GiB RAM con 19 contenedores Docker, 4 backends, Nextcloud, BentoPDF y 0 puertos WAN abiertos.',
      },
      {
        name: 'Mesa de Ayuda TI y Activos',
        stack: 'ServiceNow, Jira Service Desk, Active Directory, Redes',
        desc: 'Centralización del inventario de equipos y mejora de tiempos de respuesta bajo métricas ITIL.',
      },
    ],
  },
};
