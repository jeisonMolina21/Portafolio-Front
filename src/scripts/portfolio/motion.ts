/**
 * @fileoverview Observadores IntersectionObserver para estado del header al hacer scroll,
 * reveals progresivos GPU (`data-reveal`, `data-reveal-media`) y scrollspy de la barra móvil.
 */

import { prefersReducedMotion, qs, qsa } from './dom';

let observers: IntersectionObserver[] = [];

/**
 * Desconecta todos los `IntersectionObserver` activos antes de cambiar de página.
 */
export function cleanupObservers(): void {
  observers.forEach((obs) => obs.disconnect());
  observers = [];
}

/**
 * Activa el fondo frosted del header cuando el sentinel superior sale del viewport.
 */
function initHeaderScroll(): void {
  const header = qs<HTMLElement>('.site-header');
  const sentinel = qs<HTMLElement>('.scroll-sentinel');
  if (!header || !sentinel) return;

  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting),
    { threshold: 0 }
  );
  observer.observe(sentinel);
  observers.push(observer);
}

/**
 * Anima la entrada única de bloques y medios bajo el fold con `opacity` + `transform`/`clip-path`.
 */
function initReveals(): void {
  const items = qsa<HTMLElement>('[data-reveal], [data-reveal-media]');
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
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );
  items.forEach((el) => observer.observe(el));
  observers.push(observer);
}

/**
 * Sincroniza el enlace activo de la barra inferior móvil al desplazarse por `#inicio`,
 * `#sobre-mi` y `#contacto`.
 */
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
  if (!sections.length) return;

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
  observers.push(observer);
}

/**
 * Inicia los tres observadores ligeros (cero listeners `scroll`).
 */
export function initMotion(): void {
  cleanupObservers();
  initHeaderScroll();
  initReveals();
  initThumbScrollspy();
}
