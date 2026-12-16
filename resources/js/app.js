/**
 * AI 时代现代化程序员简历工作台 — 主应用程序驱动与全局交互控制器
 */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

// ==========================================
// 全局主渲染管道 (Render Pipeline)
// ==========================================
function setSelectValueSafe(selectEl, val) {
  if (!selectEl || val === undefined || val === null || val === '') return;
  const strVal = String(val);
  if (!Array.from(selectEl.options).some(o => o.value === strVal)) {
    const opt = document.createElement('option');
    opt.value = strVal;
    opt.textContent = strVal;
    selectEl.appendChild(opt);
  }
  selectEl.value = strVal;
}

function renderAll() {
  if (!window.resumeData) return;
  const dropOverlay = document.getElementById('dropOverlay');
  const resumeCanvas = document.getElementById('resumeCanvas');
  const docTitleInput = document.getElementById('docTitleInput');
  const selectTemplate = document.getElementById('selectTemplate');
  const selectFontSize = document.getElementById('selectFontSize');
  const selectLineHeight = document.getElementById('selectLineHeight');
  const selectSectionMargin = document.getElementById('selectSectionMargin');
  const btnToggleLogos = document.getElementById('btnToggleLogos');
  const markdownTextarea = document.getElementById('markdownTextarea');

  if (dropOverlay) dropOverlay.style.display = 'none';
  if (resumeCanvas) resumeCanvas.style.display = 'block';

  // 1. 同步元数据设置
  if (window.resumeData.meta) {
    if (window.resumeData.meta.target_position && docTitleInput) {
      docTitleInput.value = window.resumeData.meta.target_position;
    }
    if (window.resumeData.meta.theme_color) {
      applyThemeColor(window.resumeData.meta.theme_color, false, false);
    }
    if (window.resumeData.meta.template && selectTemplate) {
      setSelectValueSafe(selectTemplate, window.resumeData.meta.template);
    }
    if (window.resumeData.meta.font_family) {
      document.documentElement.style.setProperty('--font-family-base', window.resumeData.meta.font_family);
      const selectFontFamily = document.getElementById('selectFontFamily');
      if (selectFontFamily) setSelectValueSafe(selectFontFamily, window.resumeData.meta.font_family);
    }
    if (window.resumeData.meta.font_size) {
      document.documentElement.style.setProperty('--font-size-base', window.resumeData.meta.font_size);
      if (selectFontSize) setSelectValueSafe(selectFontSize, window.resumeData.meta.font_size);
    }
    if (window.resumeData.meta.line_height) {
      document.documentElement.style.setProperty('--line-height-base', String(window.resumeData.meta.line_height));
      if (selectLineHeight) setSelectValueSafe(selectLineHeight, String(window.resumeData.meta.line_height));
    }
    if (window.resumeData.meta.section_margin !== undefined && window.resumeData.meta.section_margin !== null && window.resumeData.meta.section_margin !== '') {
      const marginVal = typeof window.resumeData.meta.section_margin === 'number' ? window.resumeData.meta.section_margin + 'px' : window.resumeData.meta.section_margin;
      document.documentElement.style.setProperty('--section-margin-base', marginVal);
      if (selectSectionMargin) setSelectValueSafe(selectSectionMargin, marginVal);
    }
    const padVal = window.resumeData.meta?.style?.padding || window.resumeData.meta?.padding;
    if (padVal) {
      const selectPadding = document.getElementById('selectPadding');
      if (selectPadding) setSelectValueSafe(selectPadding, padVal);
      document.documentElement.style.setProperty('--a4-pad-lr', padVal);
      if (padVal === '14mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '12mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '10mm');
      } else if (padVal === '12mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '10mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '8mm');
      } else if (padVal === '10mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '8mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '6mm');
      } else if (padVal === '16mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '14mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '12mm');
      }
    }
    if (btnToggleLogos) {
      btnToggleLogos.classList.toggle('btn-active', window.resumeData.meta.show_logos !== false);
    }
  }

  // 2. 渲染左侧模块列表
  if (typeof renderModulesList === 'function') renderModulesList();

  // 3. 渲染中间卡片表单
  if (!window.isMarkdownView) {
    if (typeof renderFormView === 'function') renderFormView();
  } else {
    if (markdownTextarea && typeof generateMarkdownFromData === 'function') {
      markdownTextarea.value = generateMarkdownFromData();
    }
  }

  // 4. 渲染右侧 A4 画布
  if (typeof renderCanvas === 'function') renderCanvas();

  // 5. 自动适配视口缩放 (确保不截断右边缘)
  if (typeof autoFitZoom === 'function') autoFitZoom();

  // 6. 更新 A4 空间检测雷达
  if (typeof updateFillRadar === 'function') updateFillRadar();
}

function applyThemeColor(color, shouldSave = true, shouldRender = true) {
  const derived = (typeof window.deriveColorTokens === 'function' ? window.deriveColorTokens(color) : null) || {
    brandHex: color,
    brandLight: color + '18',
    brandBorder: color + '3b',
    brandHover: color + 'ee',
    brandRing: 'rgba(37, 99, 235, 0.18)'
  };

  const effectiveHex = derived.brandHex || color;
  document.documentElement.style.setProperty('--brand', effectiveHex);
  document.documentElement.style.setProperty('--title-color', effectiveHex);
  document.documentElement.style.setProperty('--brand-light', derived.brandLight);
  document.documentElement.style.setProperty('--brand-border', derived.brandBorder);
  document.documentElement.style.setProperty('--brand-hover', derived.brandHover);
  document.documentElement.style.setProperty('--brand-ring', derived.brandRing);

  const resumeCanvas = document.getElementById('resumeCanvas');
  if (resumeCanvas) {
    resumeCanvas.style.setProperty('--brand', effectiveHex);
    resumeCanvas.style.setProperty('--title-color', effectiveHex);
    resumeCanvas.style.setProperty('--brand-light', derived.brandLight);
    resumeCanvas.style.setProperty('--brand-border', derived.brandBorder);
    resumeCanvas.style.setProperty('--brand-hover', derived.brandHover);
  }

  if (window.resumeData && window.resumeData.meta) {
    window.resumeData.meta.theme_color = color;
  }

  const dot = document.getElementById('currentThemeDot');
  if (dot) dot.style.backgroundColor = color;
  const customInput = document.getElementById('customColorInput');
  if (customInput && customInput.value !== color && typeof color === 'string' && color.startsWith('#') && color.length === 7) {
    customInput.value = color;
  }
  $$('.color-swatch').forEach(sw => {
    sw.classList.toggle('active', (sw.dataset.color || '').toLowerCase() === String(color).toLowerCase());
  });

  if (shouldRender) {
    if (typeof renderCanvas === 'function') renderCanvas();
    if (typeof updateFillRadar === 'function') updateFillRadar();
  }
  if (shouldSave && typeof saveData === 'function') saveData(true);
}

// 辅助消息提示与导出
let toastTimer = null;
function showToast(text) {
  const toastMsg = document.getElementById('toastMsg');
  if (!toastMsg) return;
  toastMsg.textContent = text;
  toastMsg.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMsg.classList.remove('show');
    toastTimer = null;
  }, 2200);
}

function debounce(fn, wait) {
  let timer = null;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

function copyMarkdownToClipboard() {
  if (typeof generateMarkdownFromData !== 'function') return;
  const md = generateMarkdownFromData({ forExport: true });
  navigator.clipboard.writeText(md).then(() => {
    showToast('Markdown 已成功复制到剪贴板');
  }).catch(() => {
    showToast('复制失败，请检查浏览器权限');
  });
}

function exportJSON() {
  if (!window.resumeData) return;
  const blob = new Blob([JSON.stringify(window.resumeData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${window.resumeData.basics?.name || 'resume'}_resume.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ==========================================
// 事件监听器配置
// ==========================================
function bindHeaderEvents() {
  const colModules = document.getElementById('colModules');
  const colEditor = document.getElementById('colEditor');
  const btnToggleModules = document.getElementById('btnToggleModules');
  const btnToggleEditor = document.getElementById('btnToggleEditor');
  const btnCloseModules = document.getElementById('btnCloseModules');
  const docTitleInput = document.getElementById('docTitleInput');
  const btnUndo = document.getElementById('btnUndo');
  const btnRedo = document.getElementById('btnRedo');
  const btnOpenTemplateGallery = document.getElementById('btnOpenTemplateGallery');
  const templateGalleryModal = document.getElementById('templateGalleryModal');
  const btnCloseTemplateModal = document.getElementById('btnCloseTemplateModal');
  const btnCloseGalleryBtn = document.getElementById('btnCloseGalleryBtn');
  const selectTemplate = document.getElementById('selectTemplate');
  const customColorInput = document.getElementById('customColorInput');
  const btnAutoOnePage = document.getElementById('btnAutoOnePage');
  const btnGrammarCheck = document.getElementById('btnGrammarCheck');
  const tabForm = document.getElementById('tabForm');
  const tabMarkdown = document.getElementById('tabMarkdown');
  const markdownTextarea = document.getElementById('markdownTextarea');
  const btnCopyMd = document.getElementById('btnCopyMd');
  const btnExportJson = document.getElementById('btnExportJson');
  const btnPrintPdf = document.getElementById('btnPrintPdf');
  const btnConnectFolder = document.getElementById('btnConnectFolder');

  if (btnCloseModules && colModules && btnToggleModules) {
    btnCloseModules.addEventListener('click', () => {
      colModules.classList.add('collapsed');
      btnToggleModules.classList.remove('btn-active');
      if (typeof autoFitZoom === 'function') autoFitZoom();
    });
  }

  if (btnToggleModules && colModules) {
    btnToggleModules.addEventListener('click', () => {
      colModules.classList.toggle('collapsed');
      btnToggleModules.classList.toggle('btn-active', !colModules.classList.contains('collapsed'));
      requestAnimationFrame(() => requestAnimationFrame(autoFitZoom));
    });
  }

  if (btnToggleEditor && colEditor) {
    btnToggleEditor.addEventListener('click', () => {
      const isCollapsed = colEditor.classList.toggle('collapsed');
      btnToggleEditor.classList.toggle('btn-active', !isCollapsed);
      const resizer = document.getElementById('editorResizer');
      if (resizer) resizer.style.display = isCollapsed ? 'none' : '';
      requestAnimationFrame(() => requestAnimationFrame(autoFitZoom));
    });
  }

  if (docTitleInput) {
    docTitleInput.addEventListener('change', (e) => {
      const val = e.target.value.trim();
      if (window.ResumeStore) {
        window.ResumeStore.setBasicField('target_position', val, false);
      } else if (window.resumeData) {
        if (!window.resumeData.meta) window.resumeData.meta = {};
        window.resumeData.meta.target_position = val;
        if (window.resumeData.basics) window.resumeData.basics.target_position = val;
      }
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof renderFormView === 'function' && !window.isMarkdownView) renderFormView();
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData(true);
    });
  }

  if (btnUndo) btnUndo.addEventListener('click', () => { if (typeof undo === 'function') undo(); });
  if (btnRedo) btnRedo.addEventListener('click', () => { if (typeof redo === 'function') redo(); });

  if (btnOpenTemplateGallery && templateGalleryModal) {
    btnOpenTemplateGallery.addEventListener('click', () => {
      if (typeof renderTemplateGallery === 'function') renderTemplateGallery();
      templateGalleryModal.classList.add('show');
    });
  }
  if (btnCloseTemplateModal && templateGalleryModal) {
    btnCloseTemplateModal.addEventListener('click', () => templateGalleryModal.classList.remove('show'));
  }
  if (btnCloseGalleryBtn && templateGalleryModal) {
    btnCloseGalleryBtn.addEventListener('click', () => templateGalleryModal.classList.remove('show'));
  }
  if (templateGalleryModal) {
    templateGalleryModal.addEventListener('click', (e) => {
      if (e.target === templateGalleryModal) templateGalleryModal.classList.remove('show');
    });
  }

  if (selectTemplate) {
    selectTemplate.addEventListener('change', (e) => {
      const val = e.target.value;
      if (window.resumeData && window.resumeData.meta) window.resumeData.meta.template = val;
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData(true);
    });
  }

  $$('.color-swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      applyThemeColor(sw.dataset.color, true, true);
      if (typeof recordHistory === 'function') recordHistory(true);
    });
  });

  if (customColorInput) {
    customColorInput.addEventListener('input', (e) => {
      applyThemeColor(e.target.value, false, true);
    });
    customColorInput.addEventListener('change', (e) => {
      applyThemeColor(e.target.value, true, false);
      if (typeof recordHistory === 'function') recordHistory(true);
    });
  }

  if (btnAutoOnePage) btnAutoOnePage.addEventListener('click', (e) => {
    e.stopPropagation();
    if (typeof runAutoOnePage === 'function') runAutoOnePage();
  });

  if (btnGrammarCheck) btnGrammarCheck.addEventListener('click', () => {
    if (typeof runTypographyAndGrammarCheck === 'function') runTypographyAndGrammarCheck();
  });

  const btnOpenLayoutCustomizer = document.getElementById('btnOpenLayoutCustomizer');
  if (btnOpenLayoutCustomizer) {
    btnOpenLayoutCustomizer.addEventListener('click', () => {
      if (typeof openLayoutCustomizer === 'function') openLayoutCustomizer();
    });
  }
  if (typeof bindLayoutCustomizerEvents === 'function') bindLayoutCustomizerEvents();

  // 工具箱与主题色彩下拉弹出层
  const btnToolsDropdown = document.getElementById('btnToolsDropdown');
  const toolsDropdownMenu = document.getElementById('toolsDropdownMenu');
  const btnThemeDropdown = document.getElementById('btnThemeDropdown');
  const themeDropdownMenu = document.getElementById('themeDropdownMenu');

  if (btnToolsDropdown && toolsDropdownMenu) {
    btnToolsDropdown.addEventListener('click', (e) => {
      e.stopPropagation();
      toolsDropdownMenu.classList.toggle('show');
      if (themeDropdownMenu) themeDropdownMenu.classList.remove('show');
    });
    toolsDropdownMenu.addEventListener('click', (e) => e.stopPropagation());
  }

  if (btnThemeDropdown && themeDropdownMenu) {
    btnThemeDropdown.addEventListener('click', (e) => {
      e.stopPropagation();
      themeDropdownMenu.classList.toggle('show');
      if (toolsDropdownMenu) toolsDropdownMenu.classList.remove('show');
    });
    themeDropdownMenu.addEventListener('click', (e) => e.stopPropagation());
  }

  document.addEventListener('click', () => {
    if (toolsDropdownMenu) toolsDropdownMenu.classList.remove('show');
    if (themeDropdownMenu) themeDropdownMenu.classList.remove('show');
  });

  if (btnCopyMd) btnCopyMd.addEventListener('click', () => {
    if (toolsDropdownMenu) toolsDropdownMenu.classList.remove('show');
    copyMarkdownToClipboard();
  });
  if (btnExportJson) btnExportJson.addEventListener('click', () => {
    if (toolsDropdownMenu) toolsDropdownMenu.classList.remove('show');
    exportJSON();
  });
  if (btnPrintPdf) btnPrintPdf.addEventListener('click', () => {
    if (typeof exportResumeViaIframe === 'function') exportResumeViaIframe();
  });
  if (btnConnectFolder) btnConnectFolder.addEventListener('click', () => {
    if (toolsDropdownMenu) toolsDropdownMenu.classList.remove('show');
    if (typeof connectDirectoryPicker === 'function') connectDirectoryPicker();
  });

  if (tabForm) tabForm.addEventListener('click', () => { if (typeof switchEditorTab === 'function') switchEditorTab(false); });
  if (tabMarkdown) tabMarkdown.addEventListener('click', () => { if (typeof switchEditorTab === 'function') switchEditorTab(true); });

  const btnExpandAll = document.getElementById('btnExpandAllCards');
  const btnCollapseAll = document.getElementById('btnCollapseAllCards');
  if (btnExpandAll) btnExpandAll.addEventListener('click', () => { if (typeof expandAllCards === 'function') expandAllCards(); });
  if (btnCollapseAll) btnCollapseAll.addEventListener('click', () => { if (typeof collapseAllCards === 'function') collapseAllCards(); });

  if (markdownTextarea) {
    markdownTextarea.addEventListener('input', debounce(() => {
      if (typeof parseMarkdownToData === 'function') parseMarkdownToData(markdownTextarea.value);
    }, 400));
  }
}

function bindTuningEvents() {
  const selectFontFamily = document.getElementById('selectFontFamily');
  const selectFontSize = document.getElementById('selectFontSize');
  const selectLineHeight = document.getElementById('selectLineHeight');
  const selectSectionMargin = document.getElementById('selectSectionMargin');
  const selectPadding = document.getElementById('selectPadding');
  const btnToggleLogos = document.getElementById('btnToggleLogos');
  const btnFitWidth = document.getElementById('btnFitWidth');
  const btnFitPage = document.getElementById('btnFitPage');
  const btnFit100 = document.getElementById('btnFit100');
  const btnZoomIn = document.getElementById('btnZoomIn');
  const btnZoomOut = document.getElementById('btnZoomOut');
  const btnToggleFocus = document.getElementById('btnToggleFocus');
  const fillRadar = document.getElementById('fillRadar');

  if (selectFontFamily) {
    selectFontFamily.addEventListener('change', (e) => {
      document.documentElement.style.setProperty('--font-family-base', e.target.value);
      if (window.resumeData && window.resumeData.meta) window.resumeData.meta.font_family = e.target.value;
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData();
    });
  }

  if (selectFontSize) {
    selectFontSize.addEventListener('change', (e) => {
      document.documentElement.style.setProperty('--font-size-base', e.target.value);
      if (window.resumeData && window.resumeData.meta) window.resumeData.meta.font_size = e.target.value;
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData();
    });
  }

  if (selectLineHeight) {
    selectLineHeight.addEventListener('change', (e) => {
      document.documentElement.style.setProperty('--line-height-base', e.target.value);
      if (window.resumeData && window.resumeData.meta) window.resumeData.meta.line_height = Number(e.target.value);
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData();
    });
  }

  if (selectSectionMargin) {
    selectSectionMargin.addEventListener('change', (e) => {
      document.documentElement.style.setProperty('--section-margin-base', e.target.value);
      if (window.resumeData && window.resumeData.meta) window.resumeData.meta.section_margin = parseInt(e.target.value);
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData();
    });
  }

  if (selectPadding) {
    selectPadding.addEventListener('change', (e) => {
      const pad = e.target.value;
      document.documentElement.style.setProperty('--a4-pad-lr', pad);
      if (pad === '14mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '12mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '10mm');
      } else if (pad === '12mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '10mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '8mm');
      } else if (pad === '10mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '8mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '6mm');
      } else if (pad === '16mm') {
        document.documentElement.style.setProperty('--a4-pad-top', '14mm');
        document.documentElement.style.setProperty('--a4-pad-bot', '12mm');
      }
      if (window.resumeData) {
        if (!window.resumeData.meta) window.resumeData.meta = {};
        if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
        window.resumeData.meta.style.padding = pad;
        window.resumeData.meta.padding = pad;
      }
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData();
    });
  }

  if (btnToggleLogos) {
    btnToggleLogos.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      window.resumeData.meta.show_logos = !(window.resumeData.meta.show_logos !== false);
      btnToggleLogos.classList.toggle('btn-active', window.resumeData.meta.show_logos !== false);
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
      showToast(window.resumeData.meta.show_logos !== false ? '校企 Logo 已开启' : '校企 Logo 已隐藏');
    });
  }

  if (btnFitWidth) btnFitWidth.addEventListener('click', () => {
    setViewportMode('width');
    fitWidth();
    showToast('已自适应视口宽度：横向 100% 贴合，右侧 0 截断');
  });

  if (btnFitPage) btnFitPage.addEventListener('click', () => {
    setViewportMode('page');
    fitPage();
    showToast('已进入整页全貌模式：一屏看全整张 A4，无需滚动');
  });

  if (btnFit100) btnFit100.addEventListener('click', () => {
    setViewportMode('100');
    applyZoom(1.0);
    showToast('已恢复 100% 原始打印比例');
  });

  if (btnZoomIn) btnZoomIn.addEventListener('click', () => {
    setViewportMode('custom');
    applyZoom(currentZoomScale + 0.05);
  });

  if (btnZoomOut) btnZoomOut.addEventListener('click', () => {
    setViewportMode('custom');
    applyZoom(currentZoomScale - 0.05);
  });

  if (btnToggleFocus) btnToggleFocus.addEventListener('click', toggleFocusMode);

  if (fillRadar) {
    fillRadar.style.cursor = 'pointer';
    fillRadar.title = '点击查看单页容量分析与溢出诊断解决方案';
    fillRadar.addEventListener('click', () => {
      const actualH = getActualContentHeight();
      const geom = window.DESIGN_TOKENS?.geometry || { a4BaseHeightPx: 1123 };
      const pageTarget = Number(window.resumeData?.meta?.page_target) === 2 ? 2 : 1;
      const targetH = geom.a4BaseHeightPx * pageTarget;
      if (actualH > targetH + 1) {
        const line = document.querySelector('.page-break-line');
        if (line) line.scrollIntoView({ behavior: 'smooth', block: 'center' });
        openOverflowDiagnosisModal(actualH - targetH);
      } else if (pageTarget === 1) {
        runAutoOnePage(true);
      } else {
        showToast(`当前双页排版正常（${Math.round((actualH / targetH) * 100)}%）`);
      }
    });
  }

  const viewportScrollEl = document.getElementById('viewportScroll');
  if (viewportScrollEl && window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        if (currentViewportMode === 'page') fitPage();
        else if (currentViewportMode === 'width') fitWidth();
      });
    });
    ro.observe(viewportScrollEl);
  }
}

function bindModalEvents() {
  const btnOpenAddModal = document.getElementById('btnOpenAddModal');
  const btnHeaderAddModule = document.getElementById('btnHeaderAddModule');
  const addModuleModal = document.getElementById('addModuleModal');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const btnCloseGrammarModal = document.getElementById('btnCloseGrammarModal');
  const btnCancelGrammar = document.getElementById('btnCancelGrammar');
  const grammarModal = document.getElementById('grammarModal');
  const btnApplyGrammarFixes = document.getElementById('btnApplyGrammarFixes');

  if (btnOpenAddModal && addModuleModal) btnOpenAddModal.addEventListener('click', () => addModuleModal.classList.add('show'));
  if (btnHeaderAddModule && addModuleModal) btnHeaderAddModule.addEventListener('click', () => addModuleModal.classList.add('show'));
  if (btnCloseModal && addModuleModal) btnCloseModal.addEventListener('click', () => addModuleModal.classList.remove('show'));
  if (addModuleModal) {
    addModuleModal.addEventListener('click', (e) => {
      if (e.target === addModuleModal) addModuleModal.classList.remove('show');
    });
  }

  $$('.module-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      const title = btn.dataset.title;
      if (typeof addNewSection === 'function') addNewSection(type, title);
      if (addModuleModal) addModuleModal.classList.remove('show');
    });
  });

  if (btnCloseGrammarModal && grammarModal) btnCloseGrammarModal.addEventListener('click', () => grammarModal.classList.remove('show'));
  if (btnCancelGrammar && grammarModal) btnCancelGrammar.addEventListener('click', () => grammarModal.classList.remove('show'));
  if (grammarModal) {
    grammarModal.addEventListener('click', (e) => {
      if (e.target === grammarModal) grammarModal.classList.remove('show');
    });
  }
  if (btnApplyGrammarFixes) btnApplyGrammarFixes.addEventListener('click', () => {
    if (typeof applyAllGrammarFixes === 'function') applyAllGrammarFixes();
  });

  if (typeof bindIconPickerEvents === 'function') bindIconPickerEvents();
  if (typeof bindOverflowModalEvents === 'function') bindOverflowModalEvents();
}

function bindDropEvents() {
  const fileInput = document.getElementById('fileInput');
  const dropBox = document.getElementById('dropBox');
  if (!fileInput || !dropBox) return;

  fileInput.addEventListener('change', (e) => {
    const toolsDropdownMenu = document.getElementById('toolsDropdownMenu');
    if (toolsDropdownMenu) toolsDropdownMenu.classList.remove('show');
    if (e.target.files[0] && typeof loadFile === 'function') loadFile(e.target.files[0]);
    e.target.value = '';
  });
  dropBox.addEventListener('click', () => fileInput.click());
  dropBox.addEventListener('dragover', (e) => { e.preventDefault(); dropBox.classList.add('drag-over'); });
  dropBox.addEventListener('dragleave', () => dropBox.classList.remove('drag-over'));
  dropBox.addEventListener('drop', (e) => {
    e.preventDefault(); dropBox.classList.remove('drag-over');
    if (e.dataTransfer.files[0] && typeof loadFile === 'function') loadFile(e.dataTransfer.files[0]);
  });
}

// 可拖拽调节编辑器分栏宽度
(function initEditorResizer() {
  const resizer = document.getElementById('editorResizer');
  const colEditor = document.getElementById('colEditor');
  if (!resizer || !colEditor) return;

  try {
    const savedWidth = localStorage.getItem('workbench_editor_width');
    if (savedWidth) {
      const w = parseInt(savedWidth, 10);
      if (!isNaN(w) && w >= 380 && w <= 900) {
        colEditor.style.width = w + 'px';
      }
    }
  } catch (e) {}

  let isDragging = false;
  let startX = 0;
  let startWidth = 0;

  resizer.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startWidth = colEditor.getBoundingClientRect().width;
    colEditor.classList.add('resizing');
    resizer.classList.add('resizing');
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const delta = e.clientX - startX;
    const newWidth = Math.max(400, Math.min(840, startWidth + delta));
    colEditor.style.width = newWidth + 'px';
    if (typeof autoFitZoom === 'function') autoFitZoom();
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      colEditor.classList.remove('resizing');
      resizer.classList.remove('resizing');
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      try {
        localStorage.setItem('workbench_editor_width', Math.round(colEditor.getBoundingClientRect().width));
      } catch (e) {}
      if (typeof autoFitZoom === 'function') autoFitZoom();
    }
  });
})();

// 全局 Esc 与遮罩蒙层退出
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
  }
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('show');
    }
  });
});

// ==========================================
// 应用主启动入口 (Bootstrap)
// ==========================================
(async function init() {
  const colModules = document.getElementById('colModules');
  const btnToggleModules = document.getElementById('btnToggleModules');

  /**
   * 统一初始化激活器：无论通过哪级容灾管道成功获取到 resumeData，均幂等执行标准启动流程
   */
  function activateLoadedData(data, sourceUrl, bridgeBase) {
    window.resumeData = data;
    window.bridgeUrl = bridgeBase;

    if (typeof initHistory === 'function') {
      initHistory(window.resumeData);
    } else if (typeof recordHistory === 'function') {
      recordHistory(true);
    }

    // 宽屏下默认展开模块选择侧栏，对标主流简历编辑器
    if (window.innerWidth > 1100) {
      if (colModules) colModules.classList.remove('collapsed');
      if (btnToggleModules) btnToggleModules.classList.add('btn-active');
    } else {
      if (colModules) colModules.classList.add('collapsed');
      if (btnToggleModules) btnToggleModules.classList.remove('btn-active');
    }

    renderAll();
    if (typeof setViewportMode === 'function') setViewportMode('page');
    if (typeof fitPage === 'function') fitPage();
    setTimeout(autoFitZoom, 120);

    // 挂接本地实时热更新同步 (SSE)
    if (typeof startSSE === 'function') startSSE();
  }

  const isHttp = /^https?:$/i.test(window.location.protocol);
  const runtimeOrigin = isHttp ? window.location.origin : '';
  // 多版本：?v=versions/xxx.json 指定当前版本；未带参数时回退到「上次打开的版本」，
  // 都未指定才读主版本 resume.json（避免每次进来都回到主简历）
  const LAST_VERSION_KEY = 'workbench_last_version';
  let versionFile = new URLSearchParams(window.location.search).get('v') || '';
  if (versionFile) {
    try { localStorage.setItem(LAST_VERSION_KEY, versionFile); } catch (e) {}
  } else {
    try {
      const saved = localStorage.getItem(LAST_VERSION_KEY);
      if (saved && saved !== 'resume.json') versionFile = saved;
    } catch (e) {}
  }
  window.resumeFile = versionFile || 'resume.json';
  const versionQuery = versionFile ? '?file=' + encodeURIComponent(versionFile) : '';
  // 地址栏回填当前版本，方便刷新/分享时不再丢版本
  if (versionFile && !new URLSearchParams(window.location.search).get('v') && window.history && history.replaceState) {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('v', versionFile);
      history.replaceState(null, '', u.toString());
    } catch (e) {}
  }
  let loaded = false;

  // -------------------------------------------------------------------------
  // 第一级容灾防御：同源相对路径优先加载 (Primary Channel)
  // 适合场景：通过本地 Bridge 服务、静态 Web 容器或同源反向代理托管
  // -------------------------------------------------------------------------
  try {
    const res = await fetch('./resume.json' + versionQuery, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      activateLoadedData(data, './resume.json' + versionQuery, isHttp ? '.' : '');
      loaded = true;
    }
  } catch (errPrimary) {
    // 捕获网络中断、CORS 阻断或 file:// 协议限制，自动平滑切入下一级容灾
  }

  // -------------------------------------------------------------------------
  // 第二级容灾防御：动态本地 Bridge 服务跨端口嗅探 (Disaster Recovery Channel)
  // 适合场景：以 file:// 离线双击打开网页，或后端 Bridge 运行在独立端口/Host
  // 零固定写死：自动探测当前运行时 Origin 以及本地标准端口，不绑定单一 IP
  // -------------------------------------------------------------------------
  if (!loaded) {
    const probeTargets = [];
    if (runtimeOrigin) {
      probeTargets.push({ url: `${runtimeOrigin}/resume.json${versionQuery}`, bridge: runtimeOrigin });
      probeTargets.push({ url: '/resume.json' + versionQuery, bridge: runtimeOrigin });
    }
    // 本地回环备用端口探测（双击静态打开时的本地服务探测）
    probeTargets.push({ url: 'http://127.0.0.1:3456/resume.json' + versionQuery, bridge: 'http://127.0.0.1:3456' });
    probeTargets.push({ url: 'http://localhost:3456/resume.json' + versionQuery, bridge: 'http://localhost:3456' });

    for (const target of probeTargets) {
      try {
        const res = await fetch(target.url, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          activateLoadedData(data, target.url, target.bridge);
          loaded = true;
          break;
        }
      } catch (errProbe) {
        // 继续探测备用端点
      }
    }
  }

  // -------------------------------------------------------------------------
  // 静态容器兜底：纯静态托管 resources/ 时若还没有本地 resume.json，
  // 直接读仓库附带的脱敏示例，让画布不至于空白。示例文件只读，保存仍写 resume.json。
  // -------------------------------------------------------------------------
  if (!loaded && !versionFile) {
    try {
      const res = await fetch('./resume.example.json', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        activateLoadedData(data, './resume.example.json', isHttp ? '.' : '');
        loaded = true;
      }
    } catch (e) {
      // 继续进入离线兜底
    }
  }

  // -------------------------------------------------------------------------
  // 第三级容灾防御：纯离线运行与本地文件持久化恢复 (Offline Fallback Channel)
  // 适合场景：未启动任何 Python 后端，纯静态打开，直接唤醒本地文件系统授权或拖拽引导
  // -------------------------------------------------------------------------
  if (!loaded) {
    if (isHttp && !window.bridgeUrl) {
      window.bridgeUrl = '.';
      if (typeof startSSE === 'function') startSSE();
    }
    // 自动唤醒 IndexedDB 文件系统句柄恢复机制
    if (typeof tryInitDirectoryHandle === 'function') {
      tryInitDirectoryHandle();
    }
  }

  // 2. 检查 IndexedDB 直连目录
  if (typeof tryInitDirectoryHandle === 'function') tryInitDirectoryHandle();

  // 3. 绑定核心交互事件
  bindHeaderEvents();
  bindTuningEvents();
  bindModalEvents();
  bindDropEvents();

  // 窗口与视口 resize 观察
  window.addEventListener('resize', debounce(autoFitZoom, 80));
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(debounce(autoFitZoom, 60));
    const previewBox = document.querySelector('.col-preview');
    if (previewBox) ro.observe(previewBox);
  }

  // 全局快捷键
  window.addEventListener('keydown', (e) => {
    const isEditingText = e.target && (
      e.target.tagName === 'INPUT' ||
      e.target.tagName === 'TEXTAREA' ||
      e.target.isContentEditable
    );
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      if (isEditingText) return; // 文本输入框中保留原生文字级撤销/重做
      e.preventDefault();
      if (e.shiftKey) { if (typeof redo === 'function') redo(); }
      else { if (typeof undo === 'function') undo(); }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      if (isEditingText) return;
      e.preventDefault();
      if (typeof redo === 'function') redo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (typeof saveData === 'function') {
        Promise.resolve(saveData(true)).then(() => {
          const badge = document.getElementById('saveBadge');
          if (!badge || !badge.classList.contains('save-error')) {
            showToast('已保存到本地文件');
          }
        });
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (typeof exportResumeViaIframe === 'function') {
        exportResumeViaIframe();
      } else {
        window.print();
      }
    }
  });
})();

window.renderAll = renderAll;
window.applyThemeColor = applyThemeColor;
window.showToast = showToast;
window.debounce = debounce;
window.copyMarkdownToClipboard = copyMarkdownToClipboard;
window.exportJSON = exportJSON;
