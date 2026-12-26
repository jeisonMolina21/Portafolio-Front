export type RoleKey = 'fullstack' | 'automation' | 'cloud';
export type AgentKey = 'orchestrator' | 'jobs' | 'academic' | 'homeserver';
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
  headline: string;
  desc: string;
  cvFile: string;
  cvTag: string;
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
  featured?: boolean;
  span?: 'wide' | 'narrow';
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  title: string;
  tagline: string;
  stackLine: string;
  images: ProjectImage[];
  problem: string;
  solution: string;
  outcome: string;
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

export const SITE_META = {
  url: 'https://portafolio.markivo.site/',
  host: 'portafolio.markivo.site',
  title: 'Jeison Molina | Fullstack, IA local y automatización',
  description:
    'Portafolio de Jeison Molina en Bogotá. Proyectos reales en GitHub: Marketify, CoreCredential, Guamal (Villa MCJ), Kairós y agentes n8n con Ollama.',
  ogImage: 'https://portafolio.markivo.site/og-image.jpg',
  name: 'Jeison Molina',
  email: 'andreyyeisonmg@gmail.com',
  location: 'Bogotá, Colombia',
  linkedin: 'https://www.linkedin.com/in/jeison-molina12/',
  github: 'https://github.com/jeisonMolina21',
  whatsapp: 'https://wa.me/573505498014',
} as const;

export const ROLE_ORDER: RoleKey[] = ['fullstack', 'automation', 'cloud'];

export const ROLES: Record<RoleKey, RoleProfile> = {
  fullstack: {
    key: 'fullstack',
    label: 'Fullstack',
    headline: 'Software que se ve y trabaja en producción.',
    desc: 'Aplicaciones web con React 19, Astro y Fastify 5. Código tipado, diseño cuidado y repositorios reales.',
    cvFile: '/cv-fullstack.pdf',
    cvTag: 'Fullstack',
    defaultAgent: 'orchestrator',
  },
  automation: {
    key: 'automation',
    label: 'IA y n8n',
    headline: 'Flujos autónomos que devuelven horas reales.',
    desc: 'Automatización ETL en Python, orquestación con n8n e inferencia local en Ollama sin pagar por token.',
    cvFile: '/cv-automation.pdf',
    cvTag: 'IA y n8n',
    defaultAgent: 'jobs',
  },
  cloud: {
    key: 'cloud',
    label: 'CloudOps',
    headline: 'Infraestructura propia, segura y lista 24/7.',
    desc: 'Ubuntu Server, Docker Compose, PostgreSQL y Cloudflare Zero Trust en operación continua.',
    cvFile: '/cv-helpdesk.pdf',
    cvTag: 'CloudOps',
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
    featured: true,
    category: 'fullstack',
    categoryLabel: 'Fullstack',
    year: '2026',
    title: 'Marketify',
    tagline: 'Plataforma e-commerce con React 19, API REST en Fastify 5, Prisma y documentación OpenAPI.',
    stackLine: 'TypeScript · React 19 · Fastify 5 · Prisma · SQLite · Zod · Swagger',
    images: [
      {
        label: 'Tienda',
        webp: '/marketify-hero.webp',
        fallback: '/marketify-hero.jpg',
        width: 1280,
        height: 714,
        alt: 'Portada de la tienda Marketify',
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
      'Frontend React 19 + Vite desacoplado de un servidor Fastify 5 con JWT, Helmet, rate limit, validación Zod y Prisma ORM.',
    outcome: '10 rutas REST documentadas en OpenAPI y motor de búsqueda listo para escalar a proveedores federados.',
    technologies: ['TypeScript', 'React 19', 'Vite 8', 'Fastify 5', 'Prisma 6', 'SQLite', 'Zod', 'Swagger UI'],
    repos: [
      { label: 'Frontend', url: 'https://github.com/jeisonMolina21/Marketify' },
      { label: 'Backend', url: 'https://github.com/jeisonMolina21/Marketify-Back' },
    ],
  },
  {
    id: 2,
    span: 'wide',
    category: 'fullstack',
    categoryLabel: 'Fullstack',
    year: '2026',
    title: 'CoreCredential',
    tagline: 'SaaS multi-tenant para diseñar, emitir y validar carnets digitales con QR y suscripciones.',
    stackLine: 'React 19 · Express · Sequelize · MySQL · Mercado Pago · JWT',
    images: [
      {
        label: 'Plataforma',
        webp: '/corecredential-dark.webp',
        fallback: '/corecredential-dark.jpg',
        width: 1280,
        height: 596,
        alt: 'Vista de despliegue SaaS y on-premise en CoreCredential',
        surface: 'dark',
      },
      {
        label: 'Actividad',
        webp: '/corecredential-preview.webp',
        fallback: '/corecredential-preview.png',
        width: 1200,
        height: 732,
        alt: 'Panel administrativo de actividad reciente en CoreCredential',
        surface: 'light',
      },
    ],
    problem:
      'Reemplazar carnets físicos propensos a falsificación y centralizar sedes, áreas, cargos y cuotas por empresa.',
    solution:
      'API Express con Sequelize, MySQL, Helmet y JWT junto a portal React 19 con diseñador de plantillas y cobros vía Mercado Pago.',
    outcome: 'Más de 5.000 credenciales gestionables con identidad personalizada por organización.',
    technologies: ['React 19', 'Vite', 'Express', 'Sequelize', 'MySQL', 'JWT', 'Mercado Pago', 'Joi'],
    repos: [
      { label: 'Frontend', url: 'https://github.com/jeisonMolina21/CoreCredencialFront' },
      { label: 'Backend', url: 'https://github.com/jeisonMolina21/CoreCredencialBack' },
      { label: 'HTML/CSS/JS', url: 'https://github.com/jeisonMolina21/CoreCredential-Front-HTML' },
    ],
  },
  {
    id: 3,
    span: 'narrow',
    category: 'fullstack',
    categoryLabel: 'Fullstack',
    year: '2026',
    title: 'Guamal (Villa MCJ)',
    tagline: 'Portal residencial con control de visitas, paquetería, reservas y PQRS.',
    stackLine: 'Astro 7 · React 19 · Fastify 5 · TypeScript · Tailwind 4',
    images: [
      {
        label: 'Residencial',
        webp: '/urbanos-preview.webp',
        fallback: '/urbanos-preview.jpg',
        width: 1200,
        height: 676,
        alt: 'Vista del conjunto residencial Villa MCJ en Guamal',
        surface: 'photo',
      },
    ],
    problem:
      'Digitalizar la portería, el pre-registro de visitantes y la reserva de zonas comunes en un condominio.',
    solution:
      'Arquitectura de islas en Astro + React 19 con Nanostores, API Fastify 5 + Zod + Sequelize y versión móvil web ligera.',
    outcome: 'Entrega rápida con Nginx en Docker y tres clientes compartiendo el mismo backend.',
    technologies: ['Astro 7', 'React 19', 'Tailwind 4', 'Fastify 5', 'TypeScript', 'Zod', 'Sequelize', 'Nanostores'],
    repos: [
      { label: 'Frontend', url: 'https://github.com/jeisonMolina21/Guamal-Front' },
      { label: 'Backend', url: 'https://github.com/jeisonMolina21/Guamal-Back' },
      { label: 'Móvil', url: 'https://github.com/jeisonMolina21/Guamal-Mobile' },
    ],
  },
  {
    id: 4,
    span: 'narrow',
    category: 'automation',
    categoryLabel: 'Automatización',
    year: '2026',
    title: 'Kairós',
    tagline: 'Motor Python y ejecutable de escritorio que transforma reportes biométricos en Excel listo para nómina.',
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
    outcome: 'Procesa más de 50.000 marcas diarias y elimina hasta 12 días de trabajo manual al mes.',
    technologies: ['Python', 'Pandas', 'PyInstaller', 'Excel ETL', 'Batch'],
    repos: [
      { label: 'kairos-1.1', url: 'https://github.com/jeisonMolina21/kairos-1.1' },
      { label: 'kairos v1', url: 'https://github.com/jeisonMolina21/kairos' },
    ],
  },
  {
    id: 5,
    span: 'wide',
    category: 'automation',
    categoryLabel: 'Automatización',
    year: '2026',
    title: 'Portafolio y Homeserver IA',
    tagline: 'Infraestructura propia con n8n, Ollama en CPU, PostgreSQL, Docker y Cloudflare Zero Trust.',
    stackLine: 'Astro 6 · Next.js API · n8n · Ollama · Docker · Cloudflare',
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
    ],
    problem:
      'Ejecutar este portafolio, bases de datos y 9 workflows autónomos de IA sin exponer puertos del router ni depender de APIs de pago.',
    solution:
      'Stack Ubuntu en Docker Compose con Nginx, API Node/Next.js, Postgres, Redis, Cloudflare Tunnel y modelos locales Qwen 2.5 y DeepSeek R1.',
    outcome: 'Despliegue continuo en portafolio.markivo.site con cero costos recurrentes de inferencia.',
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
    summary: 'Portal residencial, portería y reservas con clientes web y móvil.',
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

export const AGENT_ORDER: AgentKey[] = ['orchestrator', 'jobs', 'academic', 'homeserver'];

export const AGENTS: Record<AgentKey, AgentSpec> = {
  orchestrator: {
    key: 'orchestrator',
    tabLabel: 'Orquestador',
    title: 'Router multi-agente en Telegram',
    summary: 'Enruta mensajes hacia sub-flujos académicos, búsqueda laboral, finanzas y portafolio con memoria en PostgreSQL.',
    filename: 'workflow_main_orchestrator.json',
    latency: '3.8s CPU local',
    nodes: [
      { stage: 'Trigger', title: 'Telegram Webhook', sub: 'Evento cifrado' },
      { stage: 'LLM local', title: 'Qwen 2.5 3B', sub: 'Ollama CPU' },
      { stage: 'Memoria', title: 'PostgreSQL', sub: 'bot_chat_memory' },
      { stage: 'Acción', title: 'Sub-workflow', sub: 'Respuesta directa' },
    ],
    stats: [
      { label: 'Workflows', value: '9 en DB' },
      { label: 'Costo API', value: '$0 / mes' },
      { label: 'Modelos', value: '3 locales' },
    ],
    payload: `{
  "workflow": "main_orchestrator",
  "llm_provider": "ollama_local",
  "models_loaded": ["qwen2.5:3b", "qwen2.5-coder:3b", "deepseek-r1:1.5b"],
  "memory_table": "job_agent.bot_chat_memory",
  "routes": ["sub_academic", "sub_job_search", "sub_portfolio_web"]
}`,
  },
  jobs: {
    key: 'jobs',
    tabLabel: 'Vacantes ATS',
    title: 'Radar de empleos y registro en PostgreSQL',
    summary: 'Recoge ofertas, filtra duplicados en la tabla sent_jobs y notifica oportunidades alineadas al perfil.',
    filename: 'workflow_sub_job_search.json',
    latency: '4.2s ciclo',
    nodes: [
      { stage: 'Cron', title: 'Schedule trigger', sub: 'Ejecución periódica' },
      { stage: 'Filtro', title: 'Reglas de perfil', sub: 'Deduplicación' },
      { stage: 'Datos', title: 'PostgreSQL', sub: '91+ vacantes' },
      { stage: 'Aviso', title: 'Telegram', sub: 'Resumen accionable' },
    ],
    stats: [
      { label: 'Guardadas', value: '91 en DB' },
      { label: 'Tablas', value: '25 en Postgres' },
      { label: 'Costo API', value: '$0 / mes' },
    ],
    payload: `{
  "workflow": "sub_job_search",
  "database": "job_agent",
  "table_sent_jobs": 91,
  "channel": "telegram_bot",
  "status": "deduplicated_and_sent"
}`,
  },
  academic: {
    key: 'academic',
    tabLabel: 'Académica',
    title: 'Verificación desde buzón compartido M365',
    summary: 'Lee solicitudes en Outlook con Microsoft Graph API, consulta el registro y arma borradores de respuesta listos para revisión.',
    filename: 'workflow_verificacion_academica.json',
    latency: '18s por solicitud',
    nodes: [
      { stage: 'Entrada', title: 'MS Graph API', sub: 'Shared Mailbox' },
      { stage: 'Parser', title: 'Regex JS', sub: 'Extracción de ID' },
      { stage: 'Validación', title: 'PostgreSQL', sub: 'Estado académico' },
      { stage: 'Salida', title: 'Borrador Outlook', sub: 'Listo para envío' },
    ],
    stats: [
      { label: 'Buzón', value: 'Office 365' },
      { label: 'Auth', value: 'OAuth 2.0' },
      { label: 'Estado', value: 'Automatizado' },
    ],
    payload: `{
  "workflow": "verificacion_academica",
  "provider": "microsoft_graph_shared_mailbox",
  "auth": "oauth2_credentials",
  "output": "outlook_draft_created"
}`,
  },
  homeserver: {
    key: 'homeserver',
    tabLabel: 'Homeserver',
    title: 'Ubuntu Server, Docker y Cloudflare Tunnel',
    summary: 'Publicación limpia de n8n, Portainer, API y portafolio en portafolio.markivo.site sin abrir puertos en el router.',
    filename: 'ai-stack/docker-compose.yml',
    latency: '0 puertos abiertos',
    nodes: [
      { stage: 'Edge', title: 'Cloudflare Tunnel', sub: 'portafolio.markivo.site' },
      { stage: 'Proxy', title: 'Nginx Alpine', sub: 'Static + Gzip' },
      { stage: 'Contenedores', title: 'Docker Compose', sub: 'n8n + Postgres + API' },
      { stage: 'Inferencia', title: 'Ollama CPU', sub: 'i7-2600 · 22 GiB RAM' },
    ],
    stats: [
      { label: 'RAM host', value: '22 GiB' },
      { label: 'Exposición', value: 'Zero Trust' },
      { label: 'Fallos systemd', value: '0' },
    ],
    payload: `services:
  n8n-engine:
    image: n8nio/n8n:latest
    ports: ["15678:5678"]
  n8n-ollama:
    image: ollama/ollama:latest
    environment:
      - OLLAMA_NUM_PARALLEL=1
      - OLLAMA_MAX_LOADED_MODELS=1
      - OLLAMA_KEEP_ALIVE=5m
  cloudflared:
    hostname: portafolio.markivo.site`,
  },
};

export const EXPERIENCE: TimelineItem[] = [
  {
    period: 'Jul 2025 - Mar 2026',
    title: 'Desarrollador Fullstack y Soporte TI',
    org: 'Fundación Universitaria Horizonte · Bogotá',
    summary: 'Carnetización digital institucional (React, Node.js, PostgreSQL), soporte N1/N2 en ServiceNow y gestión Microsoft 365.',
  },
  {
    period: 'Jul 2025 - Mar 2026',
    title: 'Especialista en Automatización Python / RPA',
    org: 'Fundación Universitaria Horizonte · Bogotá',
    summary: 'Desarrollo de Kairós para conciliación biométrica masiva y sincronización automatizada de cuentas en Azure AD.',
  },
];

export const EDUCATION: TimelineItem[] = [
  {
    period: '7mo semestre',
    title: 'Ingeniería de Sistemas',
    org: 'Corporación Unificada Nacional (CUN)',
    summary: 'Arquitectura de software, redes, bases de datos y seguridad.',
  },
  {
    period: 'Graduación 2026',
    title: 'Tecnólogo en Análisis y Desarrollo de Software',
    org: 'SENA',
    summary: 'Ciclo de vida del software, desarrollo web y modelado relacional.',
  },
];

export const CV_DOCUMENTS: Record<RoleKey, CvDocument> = {
  fullstack: {
    key: 'fullstack',
    label: 'Fullstack',
    headline: 'Desarrollador Full Stack | Node.js, React y SQL / NoSQL',
    locationLine: 'Bogotá, Colombia · Remoto LATAM/US · andreyyeisonmg@gmail.com',
    summary:
      'Desarrollador Full Stack con 2.5 años de experiencia diseñando aplicaciones web y APIs REST escalables con Next.js, React, Node.js (Express), PostgreSQL, MySQL y SQL Server.',
    file: '/cv-fullstack.pdf',
    downloadName: 'CV_Jeison_Molina_Fullstack.pdf',
    experience: [
      {
        role: 'Full Stack Developer (Auxiliar de Tecnología)',
        company: 'Fundación Universitaria Horizonte',
        period: 'Jul 2025 - Actualidad',
        highlights: [
          'Arquitectura del Sistema de Carnetización Digital (React, Node.js/Express, PostgreSQL/MySQL).',
          'APIs REST seguras con JWT y RBAC para personal administrativo y estudiantil.',
          'Sincronización de 500+ cuentas mediante Microsoft Graph API y Azure Active Directory.',
          'Optimización de consultas y vistas reduciendo latencia crítica en un 40%.',
        ],
      },
      {
        role: 'Full Stack & Backend Developer',
        company: 'Freelance',
        period: 'Abr 2024 - Actualidad',
        highlights: [
          'SaaS e-commerce multi-tenant con Next.js 14, React, SQL Server y facturación DIAN.',
          'Índices y procedimientos almacenados acelerando extracción de datos en un 60%.',
          'Autenticación OAuth 2.0 y servicios backend en Node.js y TypeScript.',
        ],
      },
      {
        role: 'Software Developer (Integrations & Automation)',
        company: 'Gi Group',
        period: 'Oct 2023 - Mar 2024',
        highlights: [
          'Scripts de integración en Python y bases relacionales para sincronización empresarial.',
          'Logs estructurados elevando la estabilidad del procesamiento en un 30%.',
        ],
      },
    ],
    skills: [
      { group: 'Lenguajes', items: 'JavaScript (ES6+), TypeScript, Python, SQL' },
      { group: 'Frontend', items: 'HTML5, CSS3, React, Next.js 14/15, Astro, Tailwind CSS' },
      { group: 'Backend', items: 'Node.js, Express, Fastify 5, REST APIs, JWT, OAuth 2.0' },
      { group: 'Datos y DevOps', items: 'PostgreSQL, MySQL/MariaDB, SQL Server, Docker, Git, Linux' },
    ],
    education: [
      'Ingeniería de Sistemas · CUN (2023 - 2027, en curso)',
      'Análisis y Desarrollo de Software · SENA (2024 - 2026, en curso)',
    ],
    projects: [
      {
        name: 'Marketify',
        stack: 'Node.js, Next.js, React, SQL Server, Tailwind CSS',
        desc: 'E-commerce multi-tenant con catálogo interactivo, carga masiva CSV y facturación DIAN.',
      },
      {
        name: 'Identity Digital Pass',
        stack: 'React, Node.js, Express, PostgreSQL, Docker, Ubuntu',
        desc: 'Emisión digital y validación en tiempo real de carnets con códigos QR únicos y RBAC.',
      },
    ],
  },
  automation: {
    key: 'automation',
    label: 'IA y n8n',
    headline: 'Desarrollador Python & Especialista en Automatización (RPA y ETL)',
    locationLine: 'Bogotá, Colombia · Remoto LATAM/US · andreyyeisonmg@gmail.com',
    summary:
      'Desarrollador Python con 2.5 años de experiencia creando pipelines ETL masivos, bots RPA y orquestación en n8n con Pandas, Microsoft Graph API y modelos locales.',
    file: '/cv-automation.pdf',
    downloadName: 'CV_Jeison_Molina_Automation.pdf',
    experience: [
      {
        role: 'Python Developer & Automation Specialist',
        company: 'Fundación Universitaria Horizonte',
        period: 'Jul 2025 - Actualidad',
        highlights: [
          'Pipelines ETL en Python y Pandas para 50.000+ registros biométricos diarios (99.8% integridad).',
          'Aprovisionamiento Microsoft 365 y Azure AD con n8n y Graph API (-70% validaciones manuales).',
          'Sub-workflows asíncronos en n8n para reportes académicos automatizados.',
        ],
      },
      {
        role: 'Python Developer & Automation Specialist',
        company: 'Freelance',
        period: 'Abr 2024 - Actualidad',
        highlights: [
          'Bots RPA para migrar Excel a MySQL y conciliaciones bancarias (-60% tiempo operativo).',
          'Procesamiento automático de nómina y facturas XML con logs estructurados.',
        ],
      },
      {
        role: 'Automation Engineer',
        company: 'Gi Group',
        period: 'Oct 2023 - Mar 2024',
        highlights: [
          'ETL en Python y MySQL alimentando Power BI, reduciendo a la mitad el tiempo de reportes.',
          'Auditoría automatizada de consistencia de datos financieros.',
        ],
      },
    ],
    skills: [
      { group: 'Lenguajes', items: 'Python, SQL, JavaScript, PowerShell, Bash' },
      { group: 'Datos y ETL', items: 'Pandas, NumPy, ETL Pipelines, Power BI' },
      { group: 'Automatización', items: 'n8n, Microsoft Graph API, ZKTeco API, RPA, Ollama' },
      { group: 'Datos y DevOps', items: 'PostgreSQL, MySQL/MariaDB, SQL Server, Docker, Linux' },
    ],
    education: [
      'Ingeniería de Sistemas · CUN (2023 - 2027, en curso)',
      'Análisis y Desarrollo de Software · SENA (2024 - 2026, en curso)',
    ],
    projects: [
      {
        name: 'Proyecto Kairós',
        stack: 'Python, Pandas, ZKTeco API, MySQL, ETL',
        desc: 'Procesamiento biométrico de torniquetes que ahorra hasta 12 días manuales al mes.',
      },
      {
        name: 'Proyecto Hermes',
        stack: 'Python, n8n, Microsoft Graph API, Azure AD, OAuth 2.0',
        desc: 'Sincronización masiva de identidades académicas y licencias en Microsoft 365.',
      },
    ],
  },
  cloud: {
    key: 'cloud',
    label: 'CloudOps',
    headline: 'Soporte TI, Mesa de Ayuda (L1/L2) e Infraestructura',
    locationLine: 'Bogotá, Colombia · Remoto LATAM/US · andreyyeisonmg@gmail.com',
    summary:
      'Profesional en Soporte TI e infraestructura con 2.5 años de experiencia en incidentes N1/N2, Microsoft 365 / Active Directory, redes y administración de servidores Linux/Docker.',
    file: '/cv-helpdesk.pdf',
    downloadName: 'CV_Jeison_Molina_CloudOps.pdf',
    experience: [
      {
        role: 'IT Support & Helpdesk Specialist',
        company: 'Fundación Universitaria Horizonte',
        period: 'Jul 2025 - Actualidad',
        highlights: [
          'Soporte integral N1/N2 en hardware, Windows/Linux y software de oficina.',
          'Ciclo de vida de 500+ usuarios y licencias en Microsoft 365 y Active Directory.',
          '100+ incidentes mensuales en ServiceNow y Jira con SLA mayor al 95%.',
          'Diagnóstico de redes cableadas, Wi-Fi, VPN, DNS y DHCP en laboratorios.',
        ],
      },
      {
        role: 'Support & IT Consultant',
        company: 'Freelance',
        period: 'Abr 2024 - Actualidad',
        highlights: [
          'Soporte remoto y presencial en hardware, sistemas operativos y seguridad.',
          'Configuración de redes locales, routers, switches, NAS y servidores.',
        ],
      },
      {
        role: 'IT Support / Operations',
        company: 'Gi Group',
        period: 'Oct 2023 - Mar 2024',
        highlights: [
          'Diagnóstico operativo de errores de sincronización y conectividad en bases de datos.',
          'Auditoría periódica de logs y copias de seguridad en red.',
        ],
      },
    ],
    skills: [
      { group: 'Soporte TI', items: 'N1/N2, ServiceNow, Jira Service Desk, M365, Active Directory, SLAs' },
      { group: 'Redes y Sistemas', items: 'TCP/IP, DNS, DHCP, VPN, Windows/Linux, Hardware' },
      { group: 'Automatización', items: 'PowerShell, Python, SQL' },
      { group: 'DevOps', items: 'Ubuntu Server, Docker, Cloudflare Tunnel, Git, Power BI' },
    ],
    education: [
      'Ingeniería de Sistemas · CUN (2023 - 2027, en curso)',
      'Análisis y Desarrollo de Software · SENA (2024 - 2026, en curso)',
    ],
    projects: [
      {
        name: 'Mesa de Ayuda TI y Activos',
        stack: 'ServiceNow, Jira, Active Directory, Redes, Windows/Linux',
        desc: 'Centralización de inventario informático y mejora de tiempos de respuesta bajo ITIL.',
      },
    ],
  },
};
