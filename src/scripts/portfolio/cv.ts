/**
 * @fileoverview Visor rápido de hojas de vida ATS (resumen HTML instantáneo + PDF lazy)
 * sincronizado con el perfil de color activo del sitio.
 */

import { type RoleKey } from '../../data/portfolio';
import { qs, qsa } from './dom';
import { setSegmentedActive, syncSegmentedOverlay, wireSegmentedKeyboard } from './segmented';
import { openSheet } from './sheets';
import { getStore } from './store';

let currentCvRole: RoleKey = 'fullstack';
let currentCvMode: 'summary' | 'pdf' = 'summary';

function setRoleAccent(roleKey: RoleKey): void {
  document.documentElement.setAttribute('data-role', roleKey);
}

function renderCvSummary(container: HTMLElement, roleKey: RoleKey): void {
  const doc = getStore().cvDocuments[roleKey];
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
  expTitle.textContent = 'Experiencia profesional';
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
  eduTitle.textContent = 'Educación';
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

  const langs = (doc as any).languages as Array<{ name: string; level: string }> | undefined;
  if (Array.isArray(langs) && langs.length > 0) {
    const langBlock = document.createElement('div');
    langBlock.className = 'cv-block';
    const langTitle = document.createElement('h3');
    langTitle.className = 'cv-block-title';
    langTitle.textContent = 'Idiomas';
    const langText = document.createElement('p');
    langText.className = 'cv-skill-items';
    langText.textContent = langs.map((l) => `${l.name}: ${l.level}`).join(' · ');
    langBlock.append(langTitle, langText);
    container.append(langBlock);
  }

  const certs = (doc as any).certifications as
    | Array<{ title: string; organization: string; period_label: string }>
    | undefined;
  if (Array.isArray(certs) && certs.length > 0) {
    const certBlock = document.createElement('div');
    certBlock.className = 'cv-block';
    const certTitle = document.createElement('h3');
    certTitle.className = 'cv-block-title';
    certTitle.textContent = 'Certificaciones';
    const certList = document.createElement('ul');
    certList.className = 'cv-list';
    certs.forEach((c) => {
      const li = document.createElement('li');
      li.textContent = [c.title, c.organization, c.period_label].filter(Boolean).join(' · ');
      certList.append(li);
    });
    certBlock.append(certTitle, certList);
    container.append(certBlock);
  }
}

/**
 * Actualiza el contenido, links de descarga y vista activa (resumen o PDF).
 */
function updateCvView(roleKey: RoleKey, mode: 'summary' | 'pdf'): void {
  const doc = getStore().cvDocuments[roleKey];
  if (!doc) return;
  currentCvRole = roleKey;
  currentCvMode = mode;

  setRoleAccent(roleKey);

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

/**
 * Abre el visor de CV en el perfil solicitado en modo resumen instantáneo.
 */
function openCvSheet(roleKey: RoleKey): void {
  const scrim = qs<HTMLElement>('#cv-sheet');
  if (!scrim) return;
  updateCvView(roleKey, 'summary');
  openSheet(scrim);
  const profileCtrl = qs<HTMLElement>('#cv-profile-control');
  const modeCtrl = qs<HTMLElement>('#cv-mode-control');
  window.requestAnimationFrame(() => {
    if (profileCtrl) syncSegmentedOverlay(profileCtrl);
    if (modeCtrl) syncSegmentedOverlay(modeCtrl);
  });
}

/**
 * Conecta botones explícitos `[data-open-cv]` (sin lanzar modales al presionar flechas)
 * y los controles internos del visor de CV.
 * @param signal - `AbortSignal` para limpiar listeners en navegación Astro.
 */
export function initCvViewer(signal: AbortSignal): void {
  qsa<HTMLElement>('[data-open-cv]').forEach((el) => {
    el.addEventListener(
      'click',
      () => {
        const key = (el.dataset.openCv as RoleKey) || currentCvRole;
        openCvSheet(key);
      },
      { signal }
    );
  });

  const cvProfileCtrl = qs<HTMLElement>('#cv-profile-control');
  if (cvProfileCtrl) {
    qsa<HTMLButtonElement>('.seg-btn', cvProfileCtrl).forEach((btn) => {
      btn.addEventListener(
        'click',
        () => {
          const key = btn.dataset.value as RoleKey | undefined;
          if (key) updateCvView(key, currentCvMode);
        },
        { signal }
      );
    });
    wireSegmentedKeyboard(cvProfileCtrl, (v) => updateCvView(v as RoleKey, currentCvMode), signal);
  }

  const cvModeCtrl = qs<HTMLElement>('#cv-mode-control');
  if (cvModeCtrl) {
    qsa<HTMLButtonElement>('.seg-btn', cvModeCtrl).forEach((btn) => {
      btn.addEventListener(
        'click',
        () => {
          const mode = btn.dataset.value as 'summary' | 'pdf' | undefined;
          if (mode) updateCvView(currentCvRole, mode);
        },
        { signal }
      );
    });
    wireSegmentedKeyboard(
      cvModeCtrl,
      (v) => updateCvView(currentCvRole, v as 'summary' | 'pdf'),
      signal
    );
  }
}
