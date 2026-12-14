/**
 * AI 时代现代化程序员简历工作台 — 自适应单页引擎与视口审阅系统
 */
let currentZoomScale = 0.90;
let currentViewportMode = 'page';

function getPageTarget() {
  const pt = Number(window.resumeData?.meta?.page_target);
  return pt === 2 ? 2 : 1;
}

function getActualContentHeight() {
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!resumeCanvas) return 0;
  const lines = resumeCanvas.querySelectorAll('.page-break-line');
  lines.forEach(l => l.style.display = 'none');
  const prevMinHeight = resumeCanvas.style.minHeight;
  resumeCanvas.style.minHeight = '0px';
  const h = resumeCanvas.scrollHeight;
  resumeCanvas.style.minHeight = prevMinHeight;
  lines.forEach(l => l.style.display = '');
  return h;
}

function syncSelectCtrl(selectEl, value) {
  if (!selectEl) return;
  const numVal = parseFloat(value);
  let closestOpt = null;
  let closestDiff = Infinity;
  for (const opt of selectEl.options) {
    if (opt.value === String(value)) {
      selectEl.value = String(value);
      return;
    }
    const optNum = parseFloat(opt.value);
    if (!isNaN(optNum) && !isNaN(numVal)) {
      const diff = Math.abs(optNum - numVal);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestOpt = opt;
      }
    }
  }
  if (closestOpt) selectEl.value = closestOpt.value;
}

function applyPresetStyles(p) {
  document.documentElement.style.setProperty('--font-size-base', p.fontSize);
  document.documentElement.style.setProperty('--line-height-base', p.lineHeight);
  document.documentElement.style.setProperty('--section-margin-base', p.margin);
  document.documentElement.style.setProperty('--a4-pad-top', p.padTop);
  document.documentElement.style.setProperty('--a4-pad-bot', p.padBot);
  document.documentElement.style.setProperty('--a4-pad-lr', p.padLr);
}

function runAutoOnePage(showModalIfFailed = true) {
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!resumeCanvas) return;

  // 切回单页模式
  if (window.resumeData?.meta) window.resumeData.meta.page_target = 1;
  resumeCanvas.classList.remove('multi-page');
  resumeCanvas.style.minHeight = '';

  const geom = window.DESIGN_TOKENS?.geometry || { a4BaseWidthPx: 794, a4BaseHeightPx: 1123 };
  const targetA4Height = geom.a4BaseHeightPx;
  const currentHeight = getActualContentHeight();

  if (currentHeight <= targetA4Height - 2) {
    const pct = Math.round((currentHeight / targetA4Height) * 100);
    if (typeof showToast === 'function') showToast(`当前已在单页之内（页面填充率 ${pct}%）`);
    updateFillRadar();
    return;
  }

  const steps = window.DESIGN_TOKENS?.autoOnePageSteps || [
    { fontSize: '9.2pt', lineHeight: '1.40', margin: '7px', padTop: '12mm', padBot: '10mm', padLr: '14mm' },
    { fontSize: '9.0pt', lineHeight: '1.38', margin: '6px', padTop: '11mm', padBot: '9mm', padLr: '14mm' },
    { fontSize: '9.0pt', lineHeight: '1.36', margin: '6px', padTop: '10mm', padBot: '8mm', padLr: '12mm' },
    { fontSize: '8.8pt', lineHeight: '1.36', margin: '5px', padTop: '10mm', padBot: '8mm', padLr: '12mm' },
    { fontSize: '8.8pt', lineHeight: '1.34', margin: '4px', padTop: '9mm', padBot: '7mm', padLr: '12mm' },
    { fontSize: '8.6pt', lineHeight: '1.33', margin: '4px', padTop: '8mm', padBot: '6mm', padLr: '10mm' },
    { fontSize: '8.5pt', lineHeight: '1.32', margin: '3px', padTop: '8mm', padBot: '6mm', padLr: '10mm' }
  ];

  const evalResult = window.LayoutSolver
    ? window.LayoutSolver.evaluateLayoutConvergence(currentHeight, targetA4Height, steps)
    : { recommendedStepIndex: 1 };

  let idx = Math.max(0, Math.min(evalResult.recommendedStepIndex || 0, steps.length - 1));
  let appliedPreset = steps[idx];
  applyPresetStyles(appliedPreset);
  let h = getActualContentHeight();

  // 若仍溢出，持续向更紧凑梯队收敛直至达标或触底
  while (h > targetA4Height - 2 && idx < steps.length - 1) {
    idx++;
    appliedPreset = steps[idx];
    applyPresetStyles(appliedPreset);
    h = getActualContentHeight();
  }

  // 同步工具栏控件与持久化元数据
  syncSelectCtrl(document.getElementById('selectFontSize'), appliedPreset.fontSize);
  syncSelectCtrl(document.getElementById('selectLineHeight'), appliedPreset.lineHeight);
  syncSelectCtrl(document.getElementById('selectSectionMargin'), appliedPreset.margin);
  syncSelectCtrl(document.getElementById('selectPadding'), appliedPreset.padLr);

  if (window.resumeData) {
    if (!window.resumeData.meta) window.resumeData.meta = {};
    if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
    window.resumeData.meta.page_target = 1;
    window.resumeData.meta.font_size = appliedPreset.fontSize;
    window.resumeData.meta.line_height = parseFloat(appliedPreset.lineHeight);
    window.resumeData.meta.section_margin = parseInt(appliedPreset.margin, 10);
    window.resumeData.meta.padding = appliedPreset.padLr;
    window.resumeData.meta.style.padding = appliedPreset.padLr;
  }

  const btnAutoOnePage = document.getElementById('btnAutoOnePage');
  if (btnAutoOnePage) btnAutoOnePage.classList.add('btn-active');
  if (typeof recordHistory === 'function') recordHistory(true);
  updateFillRadar();
  autoFitZoom();
  if (typeof saveData === 'function') saveData(true);

  const finalH = getActualContentHeight();
  if (finalH <= targetA4Height) {
    if (typeof showToast === 'function') {
      showToast(`自适应成功！已收敛为单页（字号 ${appliedPreset.fontSize}，行高 ${appliedPreset.lineHeight}）`);
    }
  } else if (showModalIfFailed) {
    openOverflowDiagnosisModal(finalH - targetA4Height);
  }
}

// 真实检测画布中末尾只剩寥寥几字的“孤行”要点
function detectOrphanBulletPaths() {
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!resumeCanvas) return [];
  const orphans = [];

  resumeCanvas.querySelectorAll('.r-bullet-text[data-path]').forEach(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = Array.from(range.getClientRects()).filter(r => r.width > 0 && r.height > 0);
    if (rects.length < 2) return;

    // 按垂直坐标聚类为逻辑行
    const lines = [];
    rects.forEach(r => {
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.top - r.top) < 6) {
        last.right = Math.max(last.right, r.right);
        last.left = Math.min(last.left, r.left);
      } else {
        lines.push({ top: r.top, left: r.left, right: r.right });
      }
    });

    if (lines.length >= 2) {
      const firstWidth = lines[0].right - lines[0].left;
      const lastWidth = lines[lines.length - 1].right - lines[lines.length - 1].left;
      if (firstWidth > 0 && lastWidth / firstWidth < 0.22) {
        orphans.push({ el, path: el.dataset.path });
      }
    }
  });
  return orphans;
}

function openOverflowDiagnosisModal(overflowPx) {
  const modal = document.getElementById('overflowModal');
  const title = document.getElementById('overflowDiagTitle');
  if (!modal) return;

  const geom = window.DESIGN_TOKENS?.geometry || { baselineLineHeightPx: 18 };
  const linesOver = Math.max(1, Math.ceil(overflowPx / (geom.baselineLineHeightPx || 18)));
  const orphanCount = detectOrphanBulletPaths().length;
  const orphanHint = orphanCount > 0 ? `，检测到 ${orphanCount} 处孤行可精简` : '';
  if (title) title.textContent = `超出单页 ${Math.round(overflowPx)}px（约 ${linesOver} 行${orphanHint}）`;
  modal.classList.add('show');
}

function bindOverflowModalEvents() {
  const modal = document.getElementById('overflowModal');
  const btnClose = document.getElementById('btnCloseOverflowModal');
  const btnCloseBtn = document.getElementById('btnCloseOverflowBtn');
  const btnApplyHarmonize = document.getElementById('btnApplyAutoHarmonize');
  const btnTrim = document.getElementById('btnTrimOrphanWords');
  const btnTwoPages = document.getElementById('btnSwitchTwoPages');

  if (btnClose) btnClose.addEventListener('click', () => modal.classList.remove('show'));
  if (btnCloseBtn) btnCloseBtn.addEventListener('click', () => modal.classList.remove('show'));
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('show');
    });
  }

  if (btnApplyHarmonize) {
    btnApplyHarmonize.addEventListener('click', () => {
      runAutoOnePage(false);
      modal.classList.remove('show');
    });
  }

  // 真正压缩孤行：优先清除孤行末尾句号与冗余空格，并高亮仍需手动删 2~4 字的孤行
  if (btnTrim) {
    btnTrim.addEventListener('click', () => {
      const orphans = detectOrphanBulletPaths();
      let trimmedCount = 0;

      orphans.forEach(({ path }) => {
        const orig = typeof getByPath === 'function' ? getByPath(window.resumeData, path, '') : '';
        if (!orig) return;
        const compacted = orig
          .replace(/\s{2,}/g, ' ')
          .replace(/[。；;，,.\s]+$/g, '')
          .trim();
        if (compacted !== orig) {
          setByPath(window.resumeData, path, compacted);
          trimmedCount++;
        }
      });

      if (trimmedCount > 0) {
        if (typeof recordHistory === 'function') recordHistory(true);
        if (typeof renderAll === 'function') renderAll();
        runAutoOnePage(false);
      }

      // 对清理标点后仍存在的孤行进行高亮提示，方便用户精简 2~4 个字
      const remaining = detectOrphanBulletPaths();
      remaining.forEach(({ el }) => {
        el.style.background = 'rgba(245, 158, 11, 0.18)';
        el.style.borderRadius = '3px';
        setTimeout(() => { el.style.background = ''; }, 4000);
      });

      modal.classList.remove('show');
      if (typeof showToast === 'function') {
        if (trimmedCount > 0 && remaining.length === 0) {
          showToast(`已压缩 ${trimmedCount} 处孤行并重新收敛排版`);
        } else if (remaining.length > 0) {
          showToast(`已处理 ${trimmedCount} 处，黄色高亮的 ${remaining.length} 条要点精简 2~4 字即可各省 1 行`);
        } else {
          showToast('当前未检测到明显孤行，建议精简次要经历或切换双页');
        }
      }
    });
  }

  if (btnTwoPages) {
    btnTwoPages.addEventListener('click', () => {
      document.documentElement.style.setProperty('--font-size-base', '9.5pt');
      document.documentElement.style.setProperty('--line-height-base', '1.45');
      document.documentElement.style.setProperty('--section-margin-base', '10px');
      syncSelectCtrl(document.getElementById('selectFontSize'), '9.5pt');
      syncSelectCtrl(document.getElementById('selectLineHeight'), '1.45');
      syncSelectCtrl(document.getElementById('selectSectionMargin'), '10px');

      if (window.resumeData) {
        if (!window.resumeData.meta) window.resumeData.meta = {};
        window.resumeData.meta.page_target = 2;
        window.resumeData.meta.font_size = '9.5pt';
        window.resumeData.meta.line_height = 1.45;
        window.resumeData.meta.section_margin = 10;
      }

      const resumeCanvas = document.getElementById('resumeCanvas');
      if (resumeCanvas) {
        resumeCanvas.classList.add('multi-page');
        resumeCanvas.style.minHeight = 'calc(var(--a4-height) * 2)';
      }

      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof saveData === 'function') saveData(true);
      modal.classList.remove('show');
      if (typeof showToast === 'function') showToast('已切换为标准双页模式');
      updateFillRadar();
    });
  }
}

function setViewportMode(mode) {
  currentViewportMode = mode;
  const btnFitWidth = document.getElementById('btnFitWidth');
  const btnFitPage = document.getElementById('btnFitPage');
  const btnFit100 = document.getElementById('btnFit100');
  if (btnFitWidth) btnFitWidth.classList.toggle('btn-active', mode === 'width');
  if (btnFitPage) btnFitPage.classList.toggle('btn-active', mode === 'page');
  if (btnFit100) btnFit100.classList.toggle('btn-active', mode === '100');
}

function applyZoom(scale) {
  currentZoomScale = Math.max(0.30, Math.min(1.40, Math.round(scale * 100) / 100));
  document.documentElement.style.setProperty('--zoom-scale', currentZoomScale);
  const zoomText = document.getElementById('zoomPercentText');
  if (zoomText) zoomText.textContent = Math.round(currentZoomScale * 100) + '%';
}

function fitPage() {
  const viewportScroll = document.getElementById('viewportScroll');
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!viewportScroll || !resumeCanvas) return;

  const availW = Math.max(260, viewportScroll.clientWidth - 32);
  const availH = Math.max(260, viewportScroll.clientHeight - 32);
  const geom = window.DESIGN_TOKENS?.geometry || { a4BaseWidthPx: 794, a4BaseHeightPx: 1123 };
  const scale = Math.min(availW / geom.a4BaseWidthPx, availH / geom.a4BaseHeightPx);
  applyZoom(scale);
}

function fitWidth() {
  const viewportScroll = document.getElementById('viewportScroll');
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!viewportScroll || !resumeCanvas) return;
  const availW = Math.max(260, viewportScroll.clientWidth - 40);
  const geom = window.DESIGN_TOKENS?.geometry || { a4BaseWidthPx: 794, a4BaseHeightPx: 1123 };
  applyZoom(Math.max(0.35, Math.min(1.05, availW / geom.a4BaseWidthPx)));
}

function toggleFocusMode() {
  const colModules = document.getElementById('colModules');
  const colEditor = document.getElementById('colEditor');
  const resizer = document.getElementById('editorResizer');
  const btnToggleFocus = document.getElementById('btnToggleFocus');
  const btnToggleModules = document.getElementById('btnToggleModules');
  const btnToggleEditor = document.getElementById('btnToggleEditor');
  if (!colModules || !colEditor) return;

  const isBothCollapsed = colModules.classList.contains('collapsed') && colEditor.classList.contains('collapsed');

  if (isBothCollapsed) {
    colModules.classList.remove('collapsed');
    colEditor.classList.remove('collapsed');
    if (resizer) resizer.style.display = '';
    if (btnToggleModules) btnToggleModules.classList.add('btn-active');
    if (btnToggleEditor) btnToggleEditor.classList.add('btn-active');
    if (btnToggleFocus) btnToggleFocus.classList.remove('btn-active');
  } else {
    colModules.classList.add('collapsed');
    colEditor.classList.add('collapsed');
    if (resizer) resizer.style.display = 'none';
    if (btnToggleModules) btnToggleModules.classList.remove('btn-active');
    if (btnToggleEditor) btnToggleEditor.classList.remove('btn-active');
    if (btnToggleFocus) btnToggleFocus.classList.add('btn-active');
  }

  requestAnimationFrame(() => requestAnimationFrame(autoFitZoom));
}

function autoFitZoom() {
  requestAnimationFrame(() => {
    if (currentViewportMode === 'page') {
      fitPage();
    } else if (currentViewportMode === '100') {
      applyZoom(1.0);
    } else if (currentViewportMode === 'width') {
      fitWidth();
    }
    // currentViewportMode === 'custom' 时保持用户手动缩放比例不动
  });
}

function updateFillRadar() {
  requestAnimationFrame(() => {
    const resumeCanvas = document.getElementById('resumeCanvas');
    const radarFill = document.getElementById('radarFill');
    const radarText = document.getElementById('radarText');
    if (!resumeCanvas || !radarFill || !radarText || !resumeCanvas.isConnected) return;

    const geom = window.DESIGN_TOKENS?.geometry || { a4BaseWidthPx: 794, a4BaseHeightPx: 1123 };
    const pageTarget = getPageTarget();
    const a4Height = geom.a4BaseHeightPx;
    const totalTargetHeight = a4Height * pageTarget;

    resumeCanvas.classList.toggle('multi-page', pageTarget > 1);
    resumeCanvas.style.minHeight = pageTarget > 1 ? `calc(var(--a4-height) * ${pageTarget})` : '';

    const actualHeight = getActualContentHeight();
    const radar = window.LayoutSolver
      ? window.LayoutSolver.calculateFillRadar(actualHeight, totalTargetHeight)
      : { percentage: Math.round((actualHeight / totalTargetHeight) * 100), overflowPx: actualHeight - totalTargetHeight, status: actualHeight > totalTargetHeight ? 'overflow' : (actualHeight / totalTargetHeight >= 0.88 ? 'optimal' : 'loose') };

    const pct = radar.percentage;
    const overflow = radar.overflowPx;

    radarFill.style.width = Math.min(pct, 100) + '%';
    resumeCanvas.querySelectorAll('.page-break-line').forEach(l => l.remove());

    if (radar.status === 'overflow') {
      radarFill.style.background = 'var(--danger)';
      radarText.style.color = 'var(--danger)';
      radarText.textContent = radar.statusText || `+${Math.round(overflow)}px`;

      const line = document.createElement('div');
      line.className = 'page-break-line';
      line.style.top = totalTargetHeight + 'px';
      const label = document.createElement('span');
      label.className = 'page-break-label';
      label.textContent = `A4 截断线 (+${Math.round(overflow)}px)`;
      line.appendChild(label);
      resumeCanvas.appendChild(line);
    } else if (radar.status === 'optimal') {
      radarFill.style.background = 'var(--success)';
      radarText.style.color = 'var(--success)';
      radarText.textContent = `${pct}%`;
    } else {
      radarFill.style.background = 'var(--brand)';
      radarText.style.color = 'var(--text-secondary)';
      radarText.textContent = `${pct}%`;
    }
  });
}

window.getActualContentHeight = getActualContentHeight;
window.runAutoOnePage = runAutoOnePage;
window.detectOrphanBulletPaths = detectOrphanBulletPaths;
window.updateFillRadar = updateFillRadar;
window.openOverflowDiagnosisModal = openOverflowDiagnosisModal;
window.bindOverflowModalEvents = bindOverflowModalEvents;
window.setViewportMode = setViewportMode;
window.applyZoom = applyZoom;
window.fitPage = fitPage;
window.fitWidth = fitWidth;
window.toggleFocusMode = toggleFocusMode;
window.autoFitZoom = autoFitZoom;
