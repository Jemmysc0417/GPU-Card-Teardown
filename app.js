import { MODEL, CATEGORIES, PARTS, UI_COPY } from './data.js';
import { GPUViewer } from './scene.js';

/* --------------------------------------------------------------------------
   DOM references
   -------------------------------------------------------------------------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const dom = {
  body: document.body,
  boot: $('#boot'),
  bootHint: $('#bootHint'),
  partsNav: $('#partsNav'),
  annotationLayer: $('#annotation-layer'),
  hoverCard: $('#hoverCard'),
  canvas: $('#gpu-canvas'),
  viewport: $('#viewport'),
  stage: $('#stage'),
  stageState: $('#stageState'),
  isolationBadge: $('#isolationBadge'),
  explodeSlider: $('#explodeSlider'),
  explodeValue: $('#explodeValue'),
  explodeLabel: $('#explodeLabel'),
  assembleButton: $('#assembleButton'),
  explodeButton: $('#explodeButton'),
  labelsButton: $('#labelsButton'),
  resetViewButton: $('#resetViewButton'),
  fullscreenButton: $('#fullscreenButton'),
  zoomInButton: $('#zoomInButton'),
  zoomOutButton: $('#zoomOutButton'),
  fitButton: $('#fitButton'),
  indexButton: $('#indexButton'),
  rail: $('.rail'),
  railClose: $('#railClose'),
  railBackdrop: $('#railBackdrop'),
  specPanel: $('#specPanel'),
  specScroll: $('#specScroll'),
  specFootText: $('#specFootText'),
  overviewView: $('#overviewView'),
  partView: $('#partView'),
  heroMetrics: $('#heroMetrics'),
  quickSpec: $('#quickSpec'),
  specSections: $('#specSections'),
  overviewIntro: $('#overviewIntro'),
  aboutButton: $('#aboutButton'),
  statusAbout: $('#statusAbout'),
  sourcesButton: $('#sourcesButton'),
  aboutDialog: $('#aboutDialog'),
  dialogClose: $('#dialogClose'),
  dialogSources: $('#dialogSources'),
  webglError: $('#webglError'),
  rendererStatus: $('#rendererStatus'),
  cameraReadout: $('#cameraReadout'),
  gestureHint: $('#gestureHint'),
  mobileSpecJump: $('#mobileSpecJump'),
  mobileSpecLabel: $('#mobileSpecLabel')
};

const state = {
  selectedId: null,
  explodeValue: 100,
  labelsVisible: true,
  viewer: null,
  viewerReady: false,
  viewerFailed: false,
  previousFocus: null,
  mobileDrawerOpen: false,
  initialised: false
};

/* --------------------------------------------------------------------------
   Formatting and templating helpers
   -------------------------------------------------------------------------- */

const partById = new Map(PARTS.map((part) => [part.id, part]));
const categoryById = new Map(CATEGORIES.map((category) => [category.id, category]));

function escapeHTML(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function totalPartCount() {
  return String(PARTS.length).padStart(2, '0');
}

function partNumber(part) {
  return part.num;
}

function updateRangeProgress(value) {
  dom.explodeSlider.style.setProperty('--range-progress', `${value}%`);
  dom.explodeValue.textContent = `${Math.round(value)}%`;
  const v = Math.round(value);
  if (v === 0) {
    dom.explodeLabel.textContent = '完整装配';
  } else if (v === 100) {
    dom.explodeLabel.textContent = '完全分解';
  } else {
    dom.explodeLabel.textContent = '结构分解中';
  }

  if (state.selectedId) {
    const active = partById.get(state.selectedId);
    dom.stageState.textContent = active ? `部件 ${active.num}` : '部件聚焦';
    return;
  }

  if (v === 0) dom.stageState.textContent = '整卡装配';
  else if (v === 100) dom.stageState.textContent = '完全分解';
  else dom.stageState.textContent = `分解 ${v}%`;
}

function setExplodeUI(value, options = {}) {
  const v = Math.max(0, Math.min(100, Number(value)));
  state.explodeValue = v;
  dom.explodeSlider.value = String(v);
  updateRangeProgress(v);
  if (state.viewer && options.apply !== false) {
    state.viewer.setExplodeTarget(v / 100);
  }
  syncURL();
}

/* --------------------------------------------------------------------------
   Static renders
   -------------------------------------------------------------------------- */

function renderModelHeader() {
  dom.overviewIntro.textContent = MODEL.intro;
  dom.heroMetrics.innerHTML = MODEL.heroMetrics.map((metric) => `
    <div class="hero-metric">
      <span class="hero-metric__value">${escapeHTML(metric.value)}${metric.unit ? `<span class="hero-metric__unit">${escapeHTML(metric.unit)}</span>` : ''}</span>
      <span class="hero-metric__label">${escapeHTML(metric.label)}</span>
      <span class="hero-metric__sub">${escapeHTML(metric.sub)}</span>
    </div>
  `).join('');

  dom.quickSpec.innerHTML = MODEL.quickSpecs.map(([label, value]) => `
    <div class="quick-spec__item">
      <span>${escapeHTML(label)}</span>
      <strong>${escapeHTML(value)}</strong>
    </div>
  `).join('');

  dom.specSections.innerHTML = MODEL.specSections.map((section) => `
    <section class="spec-section" aria-labelledby="section-${section.id}">
      <div class="spec-section__head">
        <span class="spec-section__index">${section.index}</span>
        <h3 class="spec-section__title" id="section-${section.id}">${escapeHTML(section.title)}</h3>
        <span class="spec-section__en">${escapeHTML(section.en)}</span>
      </div>
      <dl class="spec-table">
        ${section.rows.map(([term, description]) => {
          const isFlagged = /媒体拆解|工程目标|推算/.test(description);
          return `<div class="spec-row${isFlagged ? ' spec-row--flag' : ''}">
            <dt>${escapeHTML(term)}</dt>
            <dd>${escapeHTML(description)}</dd>
          </div>`;
        }).join('')}
      </dl>
    </section>
  `).join('');

  dom.dialogSources.innerHTML = MODEL.sources.map((source) => `
    <a href="${escapeHTML(source.url)}" target="_blank" rel="noopener noreferrer">
      <span>${escapeHTML(source.label)}</span>
      <span>${escapeHTML(source.note)}</span>
      <span aria-hidden="true">↗</span>
    </a>
  `).join('');
}

function renderPartsNav() {
  dom.partsNav.innerHTML = CATEGORIES.map((category) => {
    const items = PARTS.filter((part) => part.category === category.id);
    if (!items.length) return '';
    return `
      <section class="rail-group" aria-labelledby="rail-group-${category.id}">
        <div class="rail-group__head">
          <span class="rail-group__index">${category.index}</span>
          <span class="rail-group__title" id="rail-group-${category.id}">${escapeHTML(category.name)} / ${escapeHTML(category.en)}</span>
          <span class="rail-group__rule" aria-hidden="true"></span>
        </div>
        ${items.map((part) => `
          <button class="part-row" type="button" data-part-id="${escapeHTML(part.id)}" aria-pressed="false">
            <span class="part-row__num">${partNumber(part)}</span>
            <span class="part-row__body">
              <span class="part-row__name">${escapeHTML(part.name)}</span>
              <span class="part-row__meta">${escapeHTML(part.en)}<i aria-hidden="true"></i>${escapeHTML(part.role)}</span>
            </span>
            <svg class="part-row__arrow" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2 6h7M6 3l3 3-3 3" stroke="currentColor" stroke-width="1.2"/>
            </svg>
          </button>
        `).join('')}
      </section>
    `;
  }).join('');

  dom.partsNav.addEventListener('click', (event) => {
    const button = event.target.closest('[data-part-id]');
    if (!button) return;
    selectPart(button.dataset.partId);
    closeRailDrawer();
  });
}

/* --------------------------------------------------------------------------
   Part specification view
   -------------------------------------------------------------------------- */

function buildPartView(part) {
  const currentIndex = PARTS.findIndex((item) => item.id === part.id);
  const previous = PARTS[(currentIndex - 1 + PARTS.length) % PARTS.length];
  const next = PARTS[(currentIndex + 1) % PARTS.length];
  const category = categoryById.get(part.category);
  const related = (part.related || []).map((id) => partById.get(id)).filter(Boolean);

  return `
    <div class="part-nav">
      <button class="back-button" type="button" data-action="back">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" stroke-width="1.3"/></svg>
        返回整卡参数
      </button>
      <span class="part-nav__counter">${part.num} / ${totalPartCount()}</span>
    </div>

    <div class="part-hero">
      <div class="part-hero__eyebrow">
        <span class="num">${part.num}</span>
        <i aria-hidden="true"></i>
        <span class="cat">${escapeHTML(category ? category.en : 'COMPONENT')}</span>
      </div>
      <h1>${escapeHTML(part.name)}</h1>
      <p class="part-hero__en">${escapeHTML(part.en)}</p>
      <p class="part-hero__role">${escapeHTML(part.role)}</p>
      <div class="part-hero__metric">
        <span class="part-hero__value">${escapeHTML(part.hero.value)}<span class="part-hero__unit">${escapeHTML(part.hero.unit)}</span></span>
        <span class="part-hero__label">${escapeHTML(part.hero.label)}</span>
      </div>
    </div>

    <p class="part-summary">${escapeHTML(part.summary)}</p>
    <p class="part-description">${escapeHTML(part.description)}</p>

    <div class="part-section-heading" aria-hidden="true">
      <span>01</span>
      <span>COMPONENT SPECIFICATION</span>
      <i></i>
    </div>
    <dl class="part-specs spec-table">
      ${part.specs.map(([term, value]) => `
        <div class="spec-row${/媒体拆解|工程目标|推算/.test(value) ? ' spec-row--flag' : ''}">
          <dt>${escapeHTML(term)}</dt>
          <dd>${escapeHTML(value)}</dd>
        </div>
      `).join('')}
    </dl>

    ${part.note ? `<p class="part-note">${escapeHTML(part.note)}</p>` : ''}

    ${related.length ? `
      <div class="part-related">
        <span class="part-related__label">RELATED ASSEMBLIES / 关联部件</span>
        <div class="related-list">
          ${related.map((item) => `
            <button type="button" class="related-chip" data-related-id="${escapeHTML(item.id)}">
              <span>${item.num}</span>${escapeHTML(item.name)}
            </button>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="part-pager">
      <button type="button" data-pager-id="${escapeHTML(previous.id)}">
        <span>← PREVIOUS / ${previous.num}</span>
        <strong>${escapeHTML(previous.name)}</strong>
      </button>
      <button type="button" data-pager-id="${escapeHTML(next.id)}">
        <span>NEXT / ${next.num} →</span>
        <strong>${escapeHTML(next.name)}</strong>
      </button>
    </div>
  `;
}

function renderPartView(part) {
  dom.partView.innerHTML = buildPartView(part);
  dom.partView.hidden = false;
  dom.overviewView.hidden = true;
  dom.partView.classList.remove('is-entering');
  // Force a reflow so the subtle transition retriggers on every component.
  void dom.partView.offsetWidth;
  dom.partView.classList.add('is-entering');

  dom.specFootText.textContent = `${part.num} / ${part.name} · ${part.en}`;
  dom.mobileSpecLabel.textContent = `${part.num} ${part.name} / 部件参数`;
  dom.specScroll.scrollTop = 0;

  dom.partView.querySelector('[data-action="back"]')?.addEventListener('click', clearSelection);
  dom.partView.querySelectorAll('[data-related-id]').forEach((button) => {
    button.addEventListener('click', () => selectPart(button.dataset.relatedId));
  });
  dom.partView.querySelectorAll('[data-pager-id]').forEach((button) => {
    button.addEventListener('click', () => selectPart(button.dataset.pagerId));
  });
}

function showOverviewView() {
  dom.partView.hidden = true;
  dom.overviewView.hidden = false;
  dom.specFootText.textContent = '选择左侧部件，读取独立结构参数';
  dom.mobileSpecLabel.textContent = '整卡参数 / 完整规格';
  dom.specScroll.scrollTop = 0;
}

/* --------------------------------------------------------------------------
   Selection
   -------------------------------------------------------------------------- */

function syncActiveButtons() {
  $$('.part-row').forEach((button) => {
    const active = button.dataset.partId === state.selectedId;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    if (active) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  });
}

function selectPart(id, options = {}) {
  const part = partById.get(id);
  if (!part) return;
  state.selectedId = id;
  syncActiveButtons();
  dom.stageState.textContent = `部件 ${part.num}`;
  dom.annotationLayer.querySelectorAll('.hotspot').forEach((marker) => {
    marker.classList.toggle('is-active', marker.dataset.part === id);
  });

  const activeRow = dom.partsNav.querySelector(`[data-part-id="${id}"]`);
  if (activeRow) {
    const navRect = dom.partsNav.getBoundingClientRect();
    const rowRect = activeRow.getBoundingClientRect();
    if (rowRect.top < navRect.top + 6) {
      dom.partsNav.scrollTop -= navRect.top - rowRect.top + 12;
    } else if (rowRect.bottom > navRect.bottom - 6) {
      dom.partsNav.scrollTop += rowRect.bottom - navRect.bottom + 12;
    }
  }

  // If a component is inspected while the card is still assembled, open the
  // teardown first so the camera always has a clear view of the selected part.
  if (state.viewer && state.explodeValue < 55) {
    state.explodeValue = 100;
    dom.explodeSlider.value = '100';
    updateRangeProgress(100);
    state.viewer.setExplodeImmediate(1);
    syncURL();
  }

  if (state.viewer && state.viewerReady) {
    state.viewer.selectPart(id, {
      focus: options.focus !== false,
      instant: options.instant === true
    });
  }
  dom.isolationBadge.hidden = !state.viewer?.isolationActive;

  renderPartView(part);
  hideGestureHint();
  closeRailDrawer();

  if (!options.skipScroll) {
    dom.specPanel.scrollTop = 0;
    if (window.innerWidth <= 840) {
      // On narrow layouts the panel sits below the stage. Keep the user in
      // the 3D context and let them scroll deliberately; the footer hint and
      // annotation state make the selected component clear.
    }
  }
  syncURL();
}

function clearSelection(options = {}) {
  state.selectedId = null;
  syncActiveButtons();
  dom.annotationLayer.querySelectorAll('.hotspot').forEach((marker) => marker.classList.remove('is-active'));
  showOverviewView();
  updateRangeProgress(state.explodeValue);
  if (state.viewer && state.viewerReady) {
    state.viewer.clearSelection({ fit: options.fit !== false });
  }
  dom.isolationBadge.hidden = true;
  syncURL();
}

/* --------------------------------------------------------------------------
   WebGL lifecycle
   -------------------------------------------------------------------------- */

function markReady() {
  state.initialised = true;
  dom.body.classList.remove('is-booting');
  dom.body.classList.add('is-ready');
  if (dom.boot) {
    dom.boot.setAttribute('aria-hidden', 'true');
    dom.boot.inert = true;
  }
  window.setTimeout(() => {
    if (dom.boot) dom.boot.hidden = true;
  }, 850);
}

function handleViewerError(error) {
  console.error('GPU viewer failed to initialise:', error);
  state.viewerFailed = true;
  dom.webglError.hidden = false;
  dom.rendererStatus.textContent = 'WEBGL RENDERER OFFLINE';
  dom.bootHint.textContent = '3D 渲染器不可用，参数档案仍可正常使用';
  markReady();
}

function initViewer() {
  if (!window.WebGLRenderingContext) {
    handleViewerError(new Error('WebGL is unavailable'));
    return;
  }

  state.viewer = new GPUViewer({
    canvas: dom.canvas,
    container: dom.viewport,
    annotationLayer: dom.annotationLayer,
    hoverCard: dom.hoverCard,
    cameraReadout: dom.cameraReadout,
    parts: PARTS,
    onPick: (id) => selectPart(id),
    onReady: applyInitialQueryState,
    onError: handleViewerError,
    onFirstInteraction: hideGestureHint
  });
  state.viewerReady = Boolean(state.viewer.initialized) && !state.viewerFailed;
  // Exposed for deep-linking and local inspection during development.
  window.__teardownViewer = state.viewer;
}

/* --------------------------------------------------------------------------
   URL state (also handy for sharing a specific teardown view)
   -------------------------------------------------------------------------- */

function readInitialQuery() {
  const params = new URLSearchParams(window.location.search);
  const part = params.get('part');
  const explodeParam = params.get('explode');
  const explode = explodeParam === null ? null : Number(explodeParam);
  const labels = params.get('labels');
  return {
    part: partById.has(part) ? part : null,
    explode: Number.isFinite(explode) ? Math.max(0, Math.min(100, explode)) : null,
    labels: labels === '0' ? false : labels === '1' ? true : null
  };
}

function applyInitialQueryState() {
  if (!state.initialised) {
    markReady();
  }
  const initial = readInitialQuery();

  if (initial.labels !== null) {
    state.labelsVisible = initial.labels;
    dom.labelsButton.setAttribute('aria-pressed', String(state.labelsVisible));
    state.viewer?.setLabelsEnabled(state.labelsVisible);
  }

  if (initial.explode !== null) {
    state.explodeValue = initial.explode;
    dom.explodeSlider.value = String(initial.explode);
    updateRangeProgress(initial.explode);
    state.viewer?.setExplodeImmediate(initial.explode / 100);
    state.viewer?.fitAll(false);
  } else {
    updateRangeProgress(100);
  }

  if (initial.part) {
    selectPart(initial.part, { skipScroll: true, focus: true, instant: true });
  } else {
    showOverviewView();
    requestAnimationFrame(() => {
      if (!state.selectedId) state.viewer?.fitAll(false);
    });
  }
  window.setTimeout(hideGestureHint, 9000);
}

function syncURL() {
  if (!state.initialised) return;
  const url = new URL(window.location.href);
  if (state.selectedId) {
    url.searchParams.set('part', state.selectedId);
  } else {
    url.searchParams.delete('part');
  }
  if (state.explodeValue !== 100) {
    url.searchParams.set('explode', String(Math.round(state.explodeValue)));
  } else {
    url.searchParams.delete('explode');
  }
  if (!state.labelsVisible) {
    url.searchParams.set('labels', '0');
  } else {
    url.searchParams.delete('labels');
  }
  window.history.replaceState({}, '', url);
}

/* --------------------------------------------------------------------------
   UI event wiring
   -------------------------------------------------------------------------- */

function hideGestureHint() {
  dom.gestureHint?.classList.add('is-hidden');
}

function openRailDrawer() {
  if (window.innerWidth > 1180) return;
  state.mobileDrawerOpen = true;
  dom.rail.classList.add('is-open');
  dom.railBackdrop.classList.add('is-visible');
  dom.indexButton.setAttribute('aria-expanded', 'true');
}

function closeRailDrawer() {
  if (!state.mobileDrawerOpen) return;
  state.mobileDrawerOpen = false;
  dom.rail.classList.remove('is-open');
  dom.railBackdrop.classList.remove('is-visible');
  dom.indexButton.setAttribute('aria-expanded', 'false');
}

function toggleRailDrawer() {
  if (state.mobileDrawerOpen) closeRailDrawer();
  else openRailDrawer();
}

function openAboutDialog() {
  state.previousFocus = document.activeElement;
  if (typeof dom.aboutDialog.showModal === 'function') {
    dom.aboutDialog.showModal();
  } else {
    dom.aboutDialog.setAttribute('open', '');
  }
  dom.aboutDialog.classList.add('is-open');
}

function closeAboutDialog() {
  if (typeof dom.aboutDialog.close === 'function' && dom.aboutDialog.open) {
    dom.aboutDialog.close();
  } else {
    dom.aboutDialog.removeAttribute('open');
  }
  dom.aboutDialog.classList.remove('is-open');
  if (state.previousFocus && typeof state.previousFocus.focus === 'function') {
    state.previousFocus.focus();
  }
}

function setLabelsVisible(visible) {
  state.labelsVisible = visible;
  dom.labelsButton.setAttribute('aria-pressed', String(visible));
  state.viewer?.setLabelsEnabled(visible);
  syncURL();
}

function bindEvents() {
  dom.explodeSlider.addEventListener('input', (event) => {
    const v = Number(event.target.value);
    state.explodeValue = v;
    updateRangeProgress(v);
    state.viewer?.setExplodeTarget(v / 100);
    syncURL();
  });

  dom.assembleButton.addEventListener('click', () => {
    setExplodeUI(0);
    state.viewer?.setExplodeTarget(0);
  });

  dom.explodeButton.addEventListener('click', () => {
    setExplodeUI(100);
    state.viewer?.setExplodeTarget(1);
  });

  dom.labelsButton.addEventListener('click', () => {
    setLabelsVisible(!state.labelsVisible);
  });

  dom.resetViewButton.addEventListener('click', () => {
    if (state.selectedId && state.viewer) {
      state.viewer.focusPart(state.selectedId, true);
    } else {
      state.viewer?.resetCamera();
    }
    hideGestureHint();
  });

  dom.fitButton.addEventListener('click', () => {
    if (state.selectedId && state.viewer) {
      state.viewer.focusPart(state.selectedId, true);
    } else {
      state.viewer?.resetCamera();
    }
  });

  dom.zoomInButton.addEventListener('click', () => {
    state.viewer?.zoomBy(0.78);
    hideGestureHint();
  });

  dom.zoomOutButton.addEventListener('click', () => {
    state.viewer?.zoomBy(1.28);
    hideGestureHint();
  });

  dom.fullscreenButton.addEventListener('click', () => {
    const target = dom.stage;
    if (!document.fullscreenElement) {
      target?.requestFullscreen?.().then(() => {
        setTimeout(() => state.viewer?.fitAll(true), 120);
      }).catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    setTimeout(() => state.viewer?.fitAll(true), 130);
  });

  dom.indexButton.setAttribute('aria-expanded', 'false');
  dom.indexButton.addEventListener('click', toggleRailDrawer);
  dom.railClose.addEventListener('click', closeRailDrawer);
  dom.railBackdrop.addEventListener('click', closeRailDrawer);

  dom.mobileSpecJump.addEventListener('click', () => {
    dom.specPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  dom.aboutButton.addEventListener('click', openAboutDialog);
  dom.sourcesButton.addEventListener('click', openAboutDialog);
  dom.statusAbout.addEventListener('click', (event) => {
    event.preventDefault();
    openAboutDialog();
  });
  dom.dialogClose.addEventListener('click', closeAboutDialog);
  dom.aboutDialog.addEventListener('click', (event) => {
    const rect = dom.aboutDialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeAboutDialog();
  });
  dom.aboutDialog.addEventListener('close', () => {
    dom.aboutDialog.classList.remove('is-open');
  });

  dom.viewport.addEventListener('pointerdown', hideGestureHint, { once: true });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (dom.aboutDialog.open) {
        closeAboutDialog();
        return;
      }
      if (state.mobileDrawerOpen) {
        closeRailDrawer();
        return;
      }
      if (state.selectedId) {
        clearSelection();
      }
      return;
    }

    const tag = (event.target.tagName || '').toLowerCase();
    const isForm = tag === 'input' || tag === 'textarea' || event.target.isContentEditable;
    if (isForm) return;

    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      state.viewer?.zoomBy(0.82);
      hideGestureHint();
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault();
      state.viewer?.zoomBy(1.22);
      hideGestureHint();
    } else if (event.key.toLowerCase() === 'r') {
      state.viewer?.resetCamera();
    } else if (event.key.toLowerCase() === 'l') {
      setLabelsVisible(!state.labelsVisible);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1180) closeRailDrawer();
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

function init() {
  renderModelHeader();
  renderPartsNav();
  bindEvents();
  updateRangeProgress(100);
  showOverviewView();
  initViewer();

  // If the browser is slow to establish WebGL, do not leave the brand overlay
  // in front of the interface forever.
  window.setTimeout(() => {
    if (!state.initialised) {
      dom.bootHint.textContent = '渲染器初始化时间超出预期 · 参数档案仍可使用';
      markReady();
    }
  }, 9000);
}

init();
