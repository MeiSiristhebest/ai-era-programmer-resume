/**
 * AI 时代现代化程序员简历工作台 — 弹窗控制器（官方微标选择器 & 智能纠错巡检）
 */
let currentIconPickerTarget = null; // { si, ei }
let activeIconCategory = 'all';
let iconSearchQuery = '';

function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  // 严禁 javascript: / vbscript: / data:text/html 等危险 XSS 伪协议
  if (/^\s*(?:javascript|vbscript|data:text\/html):/i.test(trimmed)) return '';
  // 允许 http/https、各类 data:image 数据、本地绝对/相对图片路径 (支持深层目录与非拉丁字符)
  if (/^(?:https?:\/\/|data:image\/[a-z0-9.+-]+(?:;[^,]*)*,|(?:\/|\.\/|\.\\|[^\0\r\n:<>"]+[\\/])[^\0\r\n:<>"]+\.(?:png|jpe?g|webp|svg|gif|bmp|ico)|[^\0\r\n:<>"]+\.(?:png|jpe?g|webp|svg|gif|bmp|ico))/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function sanitizeSvg(svgStr) {
  if (!svgStr || typeof svgStr !== 'string') return '';
  let safe = svgStr.replace(/<script[\s\S]*?<\/script>/gi, '');
  safe = safe.replace(/\son\w+\s*=\s*(['"]).*?\1/gi, '');
  safe = safe.replace(/\son\w+\s*=[^\s>]+/gi, '');
  safe = safe.replace(/(?:href|src|xlink:href)\s*=\s*(['"])\s*javascript:.*?\1/gi, '');
  return safe;
}

function getEntryIconSvg(entry, sectionType = '') {
  // 单一真相源：微标解析统一交给 icons.js 的 resolveOfficialEntryIcon，
  // 这里只做转发，避免两套逻辑各写一份、改一处漏一处。
  if (typeof window !== 'undefined' && typeof window.resolveOfficialEntryIcon === 'function') {
    return window.resolveOfficialEntryIcon(entry, sectionType);
  }
  return '';
}

/** 本地上传：把图片压到 256px 内再转 data URI，避免 resume.json 被几 MB 原图撑爆 */
function downscaleLogoDataUrl(dataUrl, maxSize) {
  maxSize = maxSize || 256;
  return new Promise(function (resolve) {
    if (typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0) return resolve('');
    // SVG 是矢量，必须原样直通，绝不栅格化
    if (dataUrl.indexOf('data:image/svg') === 0) return resolve(dataUrl);
    var img = new Image();
    img.onload = function () {
      var longest = Math.max(img.width, img.height);
      var scale = longest > maxSize ? maxSize / longest : 1;
      if (scale === 1 && dataUrl.length <= 80 * 1024) return resolve(dataUrl);
      var canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      var ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        resolve(dataUrl);
      }
    };
    img.onerror = function () { resolve(''); };
    img.src = dataUrl;
  });
}

/** 呼起文件选择器：input 独立于按钮，先清空 value 再 click，避免 Chromium 静默吞掉点击 */
function triggerLogoUpload() {
  var input = document.getElementById('customLogoFileInput');
  if (!input) return;
  try { input.value = ''; } catch (err) {}
  input.click();
}

function openIconPicker(si, ei) {
  currentIconPickerTarget = { si, ei };
  const iconPickerModal = document.getElementById('iconPickerModal');
  const officialQueryInput = document.getElementById('officialQueryInput');
  const customLogoUrlInput = document.getElementById('customLogoUrlInput');

  const entry = window.resumeData?.sections[si]?.entries[ei];
  if (officialQueryInput) officialQueryInput.value = '';
  if (customLogoUrlInput) {
    customLogoUrlInput.value = (entry?.logo_url || entry?.custom_logo || '');
  }

  // 智能推断最适合的分类选项卡（分类收敛为：互联网与科技 / 国内高校 / 海外院校）
  const entryTitle = ((entry?.title || '') + ' ' + (entry?.subtitle || '')).toLowerCase();
  // 海外院校判断：出现非中文校名，或命中「海外/留学/交换」等词
  if (/[a-z]{3,}/.test(entryTitle) && !/大学|学院|科大|工大/.test(entryTitle)) {
    activeIconCategory = 'university_global';
  } else if (entryTitle.includes('大学') || entryTitle.includes('学院') || entryTitle.includes('科大') || entryTitle.includes('工大')) {
    activeIconCategory = 'university_cn';
  } else {
    activeIconCategory = 'tech';
  }

  iconSearchQuery = '';
  renderIconCategoryTabs();
  renderOfficialRecommendedGrid();
  if (iconPickerModal) iconPickerModal.classList.add('show');
}

function renderIconCategoryTabs() {
  const container = document.getElementById('iconCategoryTabs');
  if (!container || typeof OfficialLogoService === 'undefined') return;

  let html = '';
  OfficialLogoService.CATEGORIES.forEach(cat => {
    const isActive = activeIconCategory === cat.id;
    html += `
      <button type="button" class="tab-chip ${isActive ? 'active' : ''}" onclick="switchIconCategory('${cat.id}')" style="flex-shrink:0;padding:5px 12px;font-size:11px;font-weight:600;border-radius:14px;border:1px solid ${isActive ? 'var(--brand)' : 'var(--border)'};background:${isActive ? 'var(--brand)' : '#ffffff'};color:${isActive ? '#ffffff' : 'var(--text-secondary)'};cursor:pointer;white-space:nowrap;transition:all 0.15s ease;display:inline-flex;align-items:center;gap:5px;">
        ${cat.iconSvg || ''} <span>${esc(cat.name)}</span>
      </button>
    `;
  });
  container.innerHTML = html;
}

function switchIconCategory(catId) {
  activeIconCategory = catId;
  renderIconCategoryTabs();
  renderOfficialRecommendedGrid();
}

function renderOfficialRecommendedGrid() {
  const grid = document.getElementById('officialRecommendedGrid');
  if (!grid || typeof OfficialLogoService === 'undefined') return;

  const currentEntry = currentIconPickerTarget && window.resumeData?.sections[currentIconPickerTarget.si]?.entries[currentIconPickerTarget.ei];
  const currentUrl = currentEntry?.logo_url || currentEntry?.custom_logo;

  let list = OfficialLogoService.BRAND_MATRICES || [];

  if (iconSearchQuery) {
    const q = iconSearchQuery.toLowerCase();
    list = list.filter(item => 
      item.name.toLowerCase().includes(q) ||
      item.sub.toLowerCase().includes(q) ||
      item.keywords.some(k => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()))
    );
  } else if (activeIconCategory !== 'all') {
    list = list.filter(item => item.category === activeIconCategory);
  }

  const countBadge = document.getElementById('iconCountBadge');
  if (countBadge) countBadge.textContent = `${list.length} 个官方资产`;

  if (list.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;padding:22px 18px;background:#ffffff;border:1px dashed var(--border);border-radius:10px;text-align:center;">
        <div style="font-size:13px;font-weight:700;color:var(--text-primary);margin-bottom:6px;">精选库里没有「${esc(iconSearchQuery || '该机构')}」</div>
        <div style="font-size:11px;color:var(--text-secondary);line-height:1.7;max-width:430px;margin:0 auto 12px;">精选库只收录简历里最常出现的机构，避免堆一批对不上名字的图标。这种情况直接上传自己的 logo 最稳妥：PNG / SVG / JPG 都行，会自动压到合适尺寸。</div>
        <div style="display:inline-flex;gap:8px;flex-wrap:wrap;justify-content:center;">
          <button type="button" class="btn btn-primary btn-sm" onclick="triggerLogoUpload()" style="height:32px;padding:0 16px;">上传 logo 图片</button>
          <button type="button" class="btn btn-sm" onclick="var el=document.getElementById('customLogoUrlInput');if(el){el.focus();el.select();}" style="height:32px;padding:0 14px;">粘贴图片链接</button>
        </div>
      </div>
    `;
    return;
  }

  let html = '';
  list.forEach(item => {
    const isActive = currentUrl === item.logo_url;
    html += `
      <div class="icon-grid-item ${isActive ? 'active' : ''}" data-logo-url="${esc(item.logo_url)}" data-name="${esc(item.name)}" onclick="applyOfficialLogoUrl(this.dataset.logoUrl, this.dataset.name)" title="${esc(item.sub)} (${esc(item.source)})" style="display:flex;align-items:flex-start;gap:10px;padding:9px 12px;border:1.5px solid ${isActive ? 'var(--brand)' : 'var(--border)'};border-radius:8px;background:${isActive ? 'var(--brand-light)' : '#ffffff'};cursor:pointer;transition:all 0.15s ease;box-shadow:${isActive ? '0 0 0 2px var(--brand-ring)' : 'none'};">
        <div style="width:52px;height:36px;display:flex;align-items:center;justify-content:center;flex-shrink:0;background:#ffffff;border:1px solid #e2e8f0;border-radius:7px;padding:3px;margin-top:1px;">
          <img src="${esc(item.logo_url)}" alt="${esc(item.name)}" loading="lazy" style="width:100%;height:100%;object-fit:contain;border-radius:2px;" onerror="this.onerror=null;this.style.display='none';">
        </div>
        <div style="overflow:hidden;flex:1;min-width:0;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
            <span style="font-size:12px;font-weight:700;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.name)}</span>
            ${isActive ? '<span style="font-size:10px;color:var(--brand);font-weight:bold;background:#dbeafe;padding:1px 6px;border-radius:4px;flex-shrink:0;display:inline-flex;align-items:center;gap:3px;"><svg class="ui-svg" style="width:10px;height:10px;" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>当前</span>' : ''}
          </div>
          <div style="font-size:10px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;line-height:1.3;">${esc(item.sub)}</div>
          <div style="font-size:9px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${esc(item.source)}</div>
        </div>
      </div>
    `;
  });

  grid.innerHTML = html;
}

/** 搜索框回车 / 点「应用」：命中精选库直接绑定，没命中就引导用户自己上传 */
function applySearchedLogo() {
  const input = document.getElementById('officialQueryInput');
  const val = input ? input.value.trim() : '';
  if (!val) {
    if (typeof showToast === 'function') showToast('输入机构名称，或直接上传 logo 图片');
    return;
  }
  const resolved = OfficialLogoService.resolveQueryToOfficialUrl(val);
  if (resolved) {
    applyOfficialLogoUrl(resolved, val);
    return;
  }
  if (typeof showToast === 'function') showToast('精选库没有这个机构，请点「上传 logo 图片」自行添加');
}

function applyOfficialLogoUrl(url, label) {
  if (!currentIconPickerTarget || !url) return;
  const { si, ei } = currentIconPickerTarget;
  if (!window.resumeData?.sections[si]?.entries[ei]) return;

  let cleanUrl = url;
  if (cleanUrl.startsWith('<svg')) {
    cleanUrl = sanitizeSvg(cleanUrl);
  } else {
    const sUrl = sanitizeUrl(cleanUrl);
    if (!sUrl && !cleanUrl.startsWith('/logos/')) {
      if (typeof showToast === 'function') showToast('网址格式不安全，仅允许 http/https/data:image 格式');
      return;
    }
    cleanUrl = sUrl || cleanUrl;
  }

  const entry = window.resumeData.sections[si].entries[ei];
  entry.logo_url = cleanUrl;
  delete entry.custom_logo;
  delete entry.icon_id;

  if (typeof recordHistory === 'function') recordHistory(true);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof renderFormView === 'function') renderFormView();
  if (typeof saveData === 'function') saveData();

  const iconPickerModal = document.getElementById('iconPickerModal');
  if (iconPickerModal) iconPickerModal.classList.remove('show');
  if (typeof showToast === 'function') showToast(`已成功绑定官方微标：${label || '官方直连'}`);
}

function bindIconPickerEvents() {
  const iconPickerModal = document.getElementById('iconPickerModal');
  const btnCloseIconModal = document.getElementById('btnCloseIconModal');
  const btnConfirmIconModal = document.getElementById('btnConfirmIconModal');
  const btnClearIcon = document.getElementById('btnClearIcon');
  const btnFetchOfficialLogo = document.getElementById('btnFetchOfficialLogo');
  const officialQueryInput = document.getElementById('officialQueryInput');
  const btnApplyCustomLogoUrl = document.getElementById('btnApplyCustomLogoUrl');
  const customLogoUrlInput = document.getElementById('customLogoUrlInput');
  const customLogoFileInput = document.getElementById('customLogoFileInput');

  if (btnCloseIconModal) btnCloseIconModal.addEventListener('click', () => iconPickerModal.classList.remove('show'));
  if (btnConfirmIconModal) btnConfirmIconModal.addEventListener('click', () => iconPickerModal.classList.remove('show'));
  if (iconPickerModal) {
    iconPickerModal.addEventListener('click', (e) => {
      if (e.target === iconPickerModal) iconPickerModal.classList.remove('show');
    });
  }

  if (officialQueryInput) {
    officialQueryInput.addEventListener('input', (e) => {
      iconSearchQuery = e.target.value.trim();
      renderOfficialRecommendedGrid();
    });
    officialQueryInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && btnFetchOfficialLogo) {
        btnFetchOfficialLogo.click();
      }
    });
  }

  if (btnFetchOfficialLogo) {
    btnFetchOfficialLogo.addEventListener('click', applySearchedLogo);
  }

  if (btnApplyCustomLogoUrl && customLogoUrlInput) {
    btnApplyCustomLogoUrl.addEventListener('click', () => {
      const val = customLogoUrlInput.value.trim();
      if (!val) {
        if (typeof showToast === 'function') showToast('请输入有效的图片网址或 SVG 源码');
        return;
      }
      applyOfficialLogoUrl(val, '自定义官方链接');
    });
  }

  if (customLogoFileInput) {
    customLogoFileInput.addEventListener('change', (e) => {
      const input = e.target;
      const file = input.files && input.files[0];
      if (!file || !currentIconPickerTarget) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        downscaleLogoDataUrl(ev.target.result, 256).then((optimized) => {
          if (!optimized) {
            if (typeof showToast === 'function') showToast('这个文件读不出来，换张 PNG / SVG / JPG 试试');
            return;
          }
          applyOfficialLogoUrl(optimized, '本地上传');
        });
      };
      reader.onloadend = () => {
        try { input.value = ''; } catch (err) {}
      };
      reader.readAsDataURL(file);
    });
  }

  if (btnClearIcon) {
    btnClearIcon.addEventListener('click', () => {
      if (!currentIconPickerTarget) return;
      const { si, ei } = currentIconPickerTarget;
      if (window.resumeData?.sections[si]?.entries[ei]) {
        window.resumeData.sections[si].entries[ei].icon_id = 'none';
        delete window.resumeData.sections[si].entries[ei].logo_url;
        delete window.resumeData.sections[si].entries[ei].custom_logo;
        if (typeof recordHistory === 'function') recordHistory(true);
        if (typeof renderCanvas === 'function') renderCanvas();
        if (typeof renderFormView === 'function') renderFormView();
        if (typeof saveData === 'function') saveData();
      }
      if (iconPickerModal) iconPickerModal.classList.remove('show');
      if (typeof showToast === 'function') showToast('已清除图标');
    });
  }
}

// 智能排版规范与专有名词纠错引擎 (委派至纯函数核 TypographyLinter)
const TECH_TERMS = (typeof window !== 'undefined' ? window.TypographyLinter?.TECH_TERMS : {}) || {};

function fixTypographyAndTerms(text) {
  if (typeof window !== 'undefined' && window.TypographyLinter && typeof window.TypographyLinter.lintTypography === 'function') {
    return window.TypographyLinter.lintTypography(text).formatted;
  }
  return text || '';
}

function runTypographyAndGrammarCheck() {
  if (!window.resumeData) return;
  window.detectedGrammarFixes = [];

  function checkField(path, location, orig) {
    if (!orig || typeof orig !== 'string') return;
    if (!window.TypographyLinter || typeof window.TypographyLinter.lintTypography !== 'function') return;
    const res = window.TypographyLinter.lintTypography(orig);
    if (res.hasChanged) {
      const isTerm = res.fixes && res.fixes.length > 0;
      window.detectedGrammarFixes.push({
        path: path,
        location: location,
        orig: orig,
        fixed: res.formatted,
        badgeType: isTerm ? 'term' : 'pangu',
        badgeText: isTerm ? '术语纠错' : '中英空格'
      });
    }
  }

  // 1. 基本信息检查 (求职意向、个人简介、高亮标签)
  if (window.resumeData.basics) {
    if (window.resumeData.basics.target_position) {
      checkField('basics.target_position', '基本信息 / 求职意向', window.resumeData.basics.target_position);
    }
    if (window.resumeData.basics.summary) {
      checkField('basics.summary', '基本信息 / 个人简介', window.resumeData.basics.summary);
    }
    (window.resumeData.basics.tags || []).forEach((tag, ti) => {
      if (typeof tag === 'object' && tag !== null && tag.text) {
        checkField(`basics.tags.${ti}.text`, `基本信息 / 标签 #${ti + 1}`, tag.text);
      } else if (typeof tag === 'string') {
        checkField(`basics.tags.${ti}`, `基本信息 / 标签 #${ti + 1}`, tag);
      }
    });
  }

  // 2. 各模块经历条目检查 (主标题、副标题、标签、要点列表)
  (window.resumeData.sections || []).forEach((sec, si) => {
    (sec.entries || []).forEach((entry, ei) => {
      if (entry.title) {
        checkField(`sections.${si}.entries.${ei}.title`, `${sec.title} / 条目 #${ei + 1} / 标题`, entry.title);
      }
      if (entry.subtitle) {
        checkField(`sections.${si}.entries.${ei}.subtitle`, `${sec.title} / 条目 #${ei + 1} / 副标题`, entry.subtitle);
      }
      (entry.tags || []).forEach((tag, ti) => {
        if (typeof tag === 'object' && tag !== null && tag.text) {
          checkField(`sections.${si}.entries.${ei}.tags.${ti}.text`, `${sec.title} / 条目 #${ei + 1} / 标签 #${ti + 1}`, tag.text);
        } else if (typeof tag === 'string') {
          checkField(`sections.${si}.entries.${ei}.tags.${ti}`, `${sec.title} / 条目 #${ei + 1} / 标签 #${ti + 1}`, tag);
        }
      });
      (entry.bullets || []).forEach((bul, bi) => {
        checkField(`sections.${si}.entries.${ei}.bullets.${bi}.text`, `${sec.title} / 条目 #${ei + 1} / 要点 #${bi + 1}`, bul.text);
      });
    });
  });

  const grammarModal = document.getElementById('grammarModal');
  const grammarSummaryText = document.getElementById('grammarSummaryText');
  const grammarResultsList = document.getElementById('grammarResultsList');
  const btnApplyGrammarFixes = document.getElementById('btnApplyGrammarFixes');

  if (grammarModal) grammarModal.classList.add('show');
  if (window.detectedGrammarFixes.length === 0) {
    if (grammarSummaryText) grammarSummaryText.textContent = '检测完成：规范良好';
    if (grammarResultsList) {
      grammarResultsList.innerHTML = `
        <div style="text-align:center;padding:32px;color:var(--success);">
          <div style="margin-bottom:10px;color:var(--success);display:flex;justify-content:center;"><svg class="ui-svg" style="width:36px;height:36px;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></div>
          <div style="font-weight:700;font-size:14px;">未发现排版与专有名词拼写问题</div>
        </div>
      `;
    }
    if (btnApplyGrammarFixes) btnApplyGrammarFixes.style.display = 'none';
  } else {
    if (grammarSummaryText) grammarSummaryText.textContent = `共发现 ${window.detectedGrammarFixes.length} 处排版与术语优化项`;
    if (btnApplyGrammarFixes) btnApplyGrammarFixes.style.display = 'inline-flex';
    let html = '';
    window.detectedGrammarFixes.forEach((item) => {
      html += `
        <div class="grammar-item">
          <div class="grammar-item-header">
            <span style="font-weight:600;color:var(--text-secondary);">${esc(item.location)}</span>
            <span class="grammar-badge ${item.badgeType === 'term' ? 'badge-term' : 'badge-pangu'}">${esc(item.badgeText)}</span>
          </div>
          <div class="grammar-diff">
            <span class="diff-orig">${esc(item.orig)}</span>
            <span class="diff-arrow">→</span>
            <span class="diff-fixed">${esc(item.fixed)}</span>
          </div>
        </div>
      `;
    });
    if (grammarResultsList) grammarResultsList.innerHTML = html;
  }
}

function applyAllGrammarFixes() {
  if (!window.detectedGrammarFixes || !window.detectedGrammarFixes.length) return;
  window.detectedGrammarFixes.forEach(item => {
    if (item.path === 'basics.target_position' && window.ResumeStore) {
      window.ResumeStore.setBasicField('target_position', item.fixed, false);
      return;
    }
    setByPath(window.resumeData, item.path, item.fixed);

    const m = item.path.match(/^sections\.(\d+)\.entries\.(\d+)\.(title|subtitle)$/);
    if (m) {
      const sec = window.resumeData?.sections?.[Number(m[1])];
      const entry = sec?.entries?.[Number(m[2])];
      if (sec && entry) {
        if (sec.type === 'education') {
          if (m[3] === 'title') {
            const p = item.fixed.split(/[｜|]/).map(s => s.trim());
            entry.school = p[0] || '';
            entry.major = p.slice(1).join(' ｜ ');
          } else entry.degree = item.fixed;
        } else if (sec.type === 'experience') {
          if (m[3] === 'title') {
            const p = item.fixed.split(/[·•｜|]/).map(s => s.trim());
            entry.company = p[0] || '';
            entry.department = p.slice(1).join(' · ');
          } else entry.position = item.fixed;
        } else if (sec.type === 'projects') {
          if (m[3] === 'title') entry.project_name = item.fixed;
          else entry.role = item.fixed;
        }
      }
    }
  });
  if (typeof recordHistory === 'function') recordHistory(true);
  if (typeof renderAll === 'function') renderAll();
  if (typeof saveData === 'function') saveData(true);
  const grammarModal = document.getElementById('grammarModal');
  if (grammarModal) grammarModal.classList.remove('show');
  if (typeof showToast === 'function') {
    showToast(`已成功自动修复 ${window.detectedGrammarFixes.length} 处规范！`);
  }
}

if (typeof window !== 'undefined') {
  window.getEntryIconSvg = getEntryIconSvg;
  window.openIconPicker = openIconPicker;
  window.renderIconCategoryTabs = renderIconCategoryTabs;
  window.switchIconCategory = switchIconCategory;
  window.renderOfficialRecommendedGrid = renderOfficialRecommendedGrid;
  window.applySearchedLogo = applySearchedLogo;
  window.triggerLogoUpload = triggerLogoUpload;
  window.downscaleLogoDataUrl = downscaleLogoDataUrl;
  window.applyOfficialLogoUrl = applyOfficialLogoUrl;
  window.bindIconPickerEvents = bindIconPickerEvents;
  window.runTypographyAndGrammarCheck = runTypographyAndGrammarCheck;
  window.applyAllGrammarFixes = applyAllGrammarFixes;
}

// ===== 版式与排版自由定制模态框控制器 (Layout Customizer Controller) =====
function openLayoutCustomizer() {
  const modal = document.getElementById('layoutCustomizerModal');
  if (!modal || !window.resumeData) return;

  if (!window.resumeData.meta) window.resumeData.meta = {};
  if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
  const style = window.resumeData.meta.style;

  const currentDivider = style.divider_style || '';
  const currentPrefix = style.title_prefix || '';
  const currentBullet = style.bullet_style || '';

  // 1. 同步分割线选项状态
  document.querySelectorAll('#optGridDivider .layout-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.divider === currentDivider);
  });

  // 2. 同步标题前缀选项状态
  document.querySelectorAll('#optGridPrefix .layout-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.prefix === currentPrefix);
  });

  // 3. 同步列表符选项状态
  document.querySelectorAll('#optGridBullet .layout-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.bullet === currentBullet);
  });

  // 4. 同步色彩控制器
  const themeColor = window.resumeData.meta?.theme_color || '#1e40af';
  const ctrlTitleColor = document.getElementById('ctrlTitleColor');
  const titleColorHex = document.getElementById('titleColorHex');
  const ctrlDividerColor = document.getElementById('ctrlDividerColor');
  const dividerColorHex = document.getElementById('dividerColorHex');
  const ctrlBulletColor = document.getElementById('ctrlBulletColor');
  const bulletColorHex = document.getElementById('bulletColorHex');

  if (ctrlTitleColor) {
    ctrlTitleColor.value = style.title_color || themeColor;
    if (titleColorHex) titleColorHex.textContent = style.title_color || '跟随主题';
  }
  if (ctrlDividerColor) {
    ctrlDividerColor.value = style.divider_color || '#e2e8f0';
    if (dividerColorHex) dividerColorHex.textContent = style.divider_color || '跟随默认';
  }
  if (ctrlBulletColor) {
    ctrlBulletColor.value = style.bullet_color || themeColor;
    if (bulletColorHex) bulletColorHex.textContent = style.bullet_color || '跟随主题';
  }

  modal.classList.add('show');
}

function bindLayoutCustomizerEvents() {
  const modal = document.getElementById('layoutCustomizerModal');
  if (!modal) return;

  const btnClose = document.getElementById('btnCloseLayoutModal');
  const btnConfirm = document.getElementById('btnConfirmLayoutModal');
  const btnResetDefaults = document.getElementById('btnResetLayoutDefaults');

  const closeFn = () => modal.classList.remove('show');
  if (btnClose) btnClose.addEventListener('click', closeFn);
  if (btnConfirm) btnConfirm.addEventListener('click', () => {
    closeFn();
    if (typeof showToast === 'function') showToast('排版定制已保存');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeFn();
  });

  // 分割线点击
  document.querySelectorAll('#optGridDivider .layout-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
      const divider = btn.dataset.divider;
      window.resumeData.meta.style.divider_style = divider;
      document.querySelectorAll('#optGridDivider .layout-opt-btn').forEach(b => b.classList.toggle('active', b === btn));
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  });

  // 标题前缀点击
  document.querySelectorAll('#optGridPrefix .layout-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
      const prefix = btn.dataset.prefix;
      window.resumeData.meta.style.title_prefix = prefix;
      document.querySelectorAll('#optGridPrefix .layout-opt-btn').forEach(b => b.classList.toggle('active', b === btn));
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  });

  // 列表符号点击
  document.querySelectorAll('#optGridBullet .layout-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
      const bullet = btn.dataset.bullet;
      window.resumeData.meta.style.bullet_style = bullet;
      document.querySelectorAll('#optGridBullet .layout-opt-btn').forEach(b => b.classList.toggle('active', b === btn));
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  });

  // 色彩调节
  const ctrlTitleColor = document.getElementById('ctrlTitleColor');
  const titleColorHex = document.getElementById('titleColorHex');
  const btnResetTitleColor = document.getElementById('btnResetTitleColor');

  if (ctrlTitleColor) {
    ctrlTitleColor.addEventListener('input', (e) => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
      window.resumeData.meta.style.title_color = e.target.value;
      if (titleColorHex) titleColorHex.textContent = e.target.value;
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  }
  if (btnResetTitleColor) {
    btnResetTitleColor.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (window.resumeData.meta?.style) delete window.resumeData.meta.style.title_color;
      const themeColor = window.resumeData.meta?.theme_color || '#1e40af';
      if (ctrlTitleColor) ctrlTitleColor.value = themeColor;
      if (titleColorHex) titleColorHex.textContent = '跟随主题';
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  }

  const ctrlDividerColor = document.getElementById('ctrlDividerColor');
  const dividerColorHex = document.getElementById('dividerColorHex');
  const btnResetDividerColor = document.getElementById('btnResetDividerColor');

  if (ctrlDividerColor) {
    ctrlDividerColor.addEventListener('input', (e) => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
      window.resumeData.meta.style.divider_color = e.target.value;
      if (dividerColorHex) dividerColorHex.textContent = e.target.value;
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  }
  if (btnResetDividerColor) {
    btnResetDividerColor.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (window.resumeData.meta?.style) delete window.resumeData.meta.style.divider_color;
      if (ctrlDividerColor) ctrlDividerColor.value = '#e2e8f0';
      if (dividerColorHex) dividerColorHex.textContent = '跟随默认';
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  }

  const ctrlBulletColor = document.getElementById('ctrlBulletColor');
  const bulletColorHex = document.getElementById('bulletColorHex');
  const btnResetBulletColor = document.getElementById('btnResetBulletColor');

  if (ctrlBulletColor) {
    ctrlBulletColor.addEventListener('input', (e) => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (!window.resumeData.meta.style) window.resumeData.meta.style = {};
      window.resumeData.meta.style.bullet_color = e.target.value;
      if (bulletColorHex) bulletColorHex.textContent = e.target.value;
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  }
  if (btnResetBulletColor) {
    btnResetBulletColor.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (window.resumeData.meta?.style) delete window.resumeData.meta.style.bullet_color;
      const themeColor = window.resumeData.meta?.theme_color || '#1e40af';
      if (ctrlBulletColor) ctrlBulletColor.value = themeColor;
      if (bulletColorHex) bulletColorHex.textContent = '跟随主题';
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
    });
  }

  if (btnResetDefaults) {
    btnResetDefaults.addEventListener('click', () => {
      if (!window.resumeData) return;
      if (!window.resumeData.meta) window.resumeData.meta = {};
      if (window.resumeData.meta?.style) {
        delete window.resumeData.meta.style.divider_style;
        delete window.resumeData.meta.style.title_prefix;
        delete window.resumeData.meta.style.bullet_style;
        delete window.resumeData.meta.style.title_color;
        delete window.resumeData.meta.style.divider_color;
        delete window.resumeData.meta.style.bullet_color;
      }
      openLayoutCustomizer();
      recordHistory(true);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof saveData === 'function') saveData();
      if (typeof showToast === 'function') showToast('已恢复推荐版式');
    });
  }
}

if (typeof window !== 'undefined') {
  window.openLayoutCustomizer = openLayoutCustomizer;
  window.bindLayoutCustomizerEvents = bindLayoutCustomizerEvents;
}

// ===== 官方校企微标横向滑动平滑滚动控制器 =====
function scrollIconTabs(delta) {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('iconCategoryTabs');
  if (container) {
    container.scrollBy({ left: delta, behavior: 'smooth' });
  }
}
if (typeof window !== 'undefined') {
  window.scrollIconTabs = scrollIconTabs;
}

// ===== 开发者公认权威开源矢量图标库微弹窗控制器 =====
let currentLucideTarget = null; // { type: 'badge' | 'contact', index: number, currentIcon: string }
let activeLucideLib = 'all';     // 'all' | 'china' | 'lucide' | 'remix' | 'heroicons' | 'devicon' | 'tabler'
let activeLucideCat = 'all';     // 'all' | 'china' | 'contact' | 'tech' | 'edu' | 'career' | 'honor' | 'badge'
let activeLucideVariant = 'all'; // 'all' | 'line' | 'fill' | 'color'
let selectedEntityKey = 'phone';
let selectedIconId = 'phone';
const selectedVariantMap = {};    // 记录每个实体当前选中的变体 ID，支持原位形态秒切

const LIB_DISPLAY_NAMES = {
  all: '全部官方库',
  lucide: 'Lucide (国际标准 24×24)',
  china: '中国专属生态 (官方正版 24×24)'
};

const VARIANT_DISPLAY_NAMES = {
  all: '全部形态',
  line: '极简线性 (Line)',
  fill: '实底填充 (Fill)',
  color: '品牌双色/原色 (Color)'
};

function openLucidePicker(type, index, currentIcon) {
  currentLucideTarget = { type, index, currentIcon: currentIcon || '' };

  // 逆向查找或默认实体与变体
  const curStr = (currentIcon || '').toLowerCase();
  const ent = typeof findEntityByIconId === 'function' ? findEntityByIconId(curStr) : null;
  if (ent) {
    selectedEntityKey = ent.key;
    selectedVariantMap[ent.key] = currentIcon;
    selectedIconId = currentIcon;
  } else {
    selectedEntityKey = 'phone';
    selectedIconId = 'phone';
    selectedVariantMap['phone'] = 'phone';
  }

  activeLucideCat = 'all';
  const catPills = document.querySelectorAll('#lucideCatTabs .cat-pill');
  catPills.forEach(p => {
    const fnStr = p.getAttribute('onclick') || '';
    p.classList.toggle('active', fnStr.includes("'all'"));
  });

  const searchInput = document.getElementById('lucideSearchInput');
  if (searchInput) searchInput.value = '';

  renderLucideGrid('');
  updateSelectedBarUI();

  const modal = document.getElementById('lucideIconPickerModal');
  if (modal) modal.classList.add('show');
}

function switchLucideCat(cat) {
  activeLucideCat = cat;
  const pills = document.querySelectorAll('#lucideCatTabs .cat-pill');
  pills.forEach(p => {
    const fnStr = p.getAttribute('onclick') || '';
    p.classList.toggle('active', fnStr.includes(`'${cat}'`));
  });
  const searchInput = document.getElementById('lucideSearchInput');
  renderLucideGrid(searchInput ? searchInput.value : '');
}

function filterLucideIcons(query) {
  renderLucideGrid(query);
}

function renderLucideGrid(query) {
  const grid = document.getElementById('lucideGridContainer');
  const countBadge = document.getElementById('lucideCountBadge');
  if (!grid || typeof ICON_ENTITIES === 'undefined') return;

  const q = (query || '').trim().toLowerCase();
  let list = ICON_ENTITIES.slice();

  // 1. 业务功能分类筛选 (全部 / 联系方式 / 中国平台 / 荣誉亮点 / 开发技术)
  if (activeLucideCat !== 'all') {
    list = list.filter(ent => ent.cat === activeLucideCat);
  }

  // 2. 即时搜索检索
  if (q) {
    list = list.filter(ent => 
      (ent.name && ent.name.toLowerCase().includes(q)) || 
      (ent.key && ent.key.toLowerCase().includes(q))
    );
  }

  if (countBadge) {
    countBadge.textContent = `${list.length} 个图标`;
  }

  // 若当前选中的实体不在过滤列表中，自动对焦至第一个可见实体
  if (list.length > 0 && !list.some(e => e.key === selectedEntityKey)) {
    selectedEntityKey = list[0].key;
  }

  let html = '';
  list.forEach(ent => {
    const isSelected = selectedEntityKey === ent.key;
    let curVarId = selectedVariantMap[ent.key] || ent.defaultVariant || ent.variants[0].id;
    let curVariant = ent.variants.find(v => v.id === curVarId) || ent.variants[0];

    html += `
      <div class="lucide-clean-card ${isSelected ? 'active' : ''}" 
        data-entity-key="${ent.key}"
        onclick="selectLucideEntity('${ent.key}')"
        ondblclick="confirmCurrentSelectedLucide()"
        title="${esc(ent.name)}">
        <div class="lucide-clean-icon">
          ${curVariant.svg}
        </div>
        <span class="lucide-clean-name">
          ${esc(ent.name)}
        </span>
      </div>
    `;
  });

  if (list.length === 0) {
    html = `<div style="grid-column:1/-1;padding:36px;text-align:center;color:var(--text-muted);font-size:12px;">未找到匹配图标</div>`;
  }

  grid.innerHTML = html;
  updateSelectedBarUI();
}

function selectLucideEntity(entityKey) {
  selectedEntityKey = entityKey;

  const ent = typeof findEntityByKey === 'function' ? findEntityByKey(entityKey) : null;
  if (!ent) return;

  const curVarId = selectedVariantMap[ent.key] || ent.defaultVariant || ent.variants[0].id;
  selectedIconId = curVarId;

  const grid = document.getElementById('lucideGridContainer');
  if (grid) {
    grid.querySelectorAll('.lucide-clean-card').forEach(card => {
      card.classList.toggle('active', card.dataset.entityKey === entityKey);
    });
  }

  updateSelectedBarUI();
}

function switchEntityVariant(entityKey, variantId) {
  selectedVariantMap[entityKey] = variantId;
  selectedIconId = variantId;

  const ent = typeof findEntityByKey === 'function' ? findEntityByKey(entityKey) : null;
  if (!ent) return;

  const v = ent.variants.find(x => x.id === variantId);
  if (!v) return;

  // 原地更新网格卡片内的 SVG 图标
  const card = document.querySelector(`.lucide-clean-card[data-entity-key="${entityKey}"]`);
  if (card) {
    const iconEl = card.querySelector('.lucide-clean-icon');
    if (iconEl) {
      iconEl.innerHTML = v.svg;
    }
  }

  updateSelectedBarUI();
}

function selectLucideIcon(iconId, autoConfirm = false) {
  const ent = typeof findEntityByIconId === 'function' ? findEntityByIconId(iconId) : null;
  if (ent) {
    selectedEntityKey = ent.key;
    switchEntityVariant(ent.key, iconId);
    selectLucideEntity(ent.key);
  } else {
    selectedIconId = iconId;
  }

  if (autoConfirm) {
    confirmCurrentSelectedLucide();
  }
}

function updateSelectedBarUI() {
  const previewBox = document.getElementById('lucideSelectedIconPreview');
  const nameEl = document.getElementById('lucideSelectedName');
  const metaEl = document.getElementById('lucideSelectedMeta');
  const variantsGroup = document.getElementById('lucideSelectedVariantsGroup');

  if (!selectedEntityKey || typeof ICON_ENTITIES === 'undefined') return;

  const ent = typeof findEntityByKey === 'function' ? findEntityByKey(selectedEntityKey) : null;
  if (!ent) return;

  const curVarId = selectedVariantMap[ent.key] || ent.defaultVariant || ent.variants[0].id;
  const curVariant = ent.variants.find(v => v.id === curVarId) || ent.variants[0];
  selectedIconId = curVariant.id;

  if (previewBox) {
    previewBox.innerHTML = curVariant.svg;
  }
  if (nameEl) {
    nameEl.textContent = ent.name;
  }
  if (metaEl) {
    metaEl.textContent = curVariant.name || '默认';
  }

  // 联动该实体的形态变体（原色 / 线性 / 填充）
  if (variantsGroup) {
    if (ent.variants.length > 1) {
      let html = '';
      ent.variants.forEach(v => {
        const isActive = v.id === curVariant.id;
        html += `
          <button type="button" class="btn btn-sm ${isActive ? 'btn-primary' : 'btn-ghost'}" 
            onclick="switchEntityVariant('${ent.key}', '${v.id}')"
            style="height:24px;padding:0 8px;font-size:11px;"
            title="${esc(v.name)}">
            ${esc(v.name)}
          </button>
        `;
      });
      variantsGroup.innerHTML = html;
    } else {
      variantsGroup.innerHTML = '';
    }
  }
}

function confirmCurrentSelectedLucide() {
  if (!selectedIconId) {
    closeLucidePickerModal();
    return;
  }
  applySelectedLucideIcon(selectedIconId);
}

function closeLucidePickerModal() {
  const modal = document.getElementById('lucideIconPickerModal');
  if (modal) modal.classList.remove('show');
  currentLucideTarget = null;
}

function applySelectedLucideIcon(iconId) {
  if (!currentLucideTarget || !window.resumeData) {
    closeLucidePickerModal();
    return;
  }

  const { type, index } = currentLucideTarget;

  if (type === 'badge') {
    if (!window.resumeData.basics) window.resumeData.basics = {};
    if (!window.resumeData.basics.tags) window.resumeData.basics.tags = [];
    const item = window.resumeData.basics.tags[index];
    if (typeof item === 'object' && item !== null) {
      item.icon = iconId;
    } else {
      window.resumeData.basics.tags[index] = { text: String(item || ''), icon: iconId, variant: 'solid' };
    }
  } else if (type === 'contact') {
    if (!window.resumeData.basics) window.resumeData.basics = {};
    if (!window.resumeData.basics.contacts) window.resumeData.basics.contacts = [];
    if (window.resumeData.basics.contacts[index]) {
      window.resumeData.basics.contacts[index].icon = iconId;
    }
  }

  closeLucidePickerModal();
  if (typeof recordHistory === 'function') recordHistory(true);
  if (typeof renderAll === 'function') renderAll();
  if (typeof saveData === 'function') saveData();
  if (typeof showToast === 'function') showToast(iconId === 'none' ? '已移除图标' : '已应用图标');
}

function promptCustomIconInput() {
  if (typeof prompt !== 'function') return;
  const val = prompt('请输入自定义 SVG 源码、在线图片 URL 或简写图标名：');
  if (!val || !val.trim()) return;
  applySelectedLucideIcon(val.trim());
}

// ══════════════════════════════════════════════════════════════════
// 证件照与形象照无原生弹窗设置体系 (In-Page Modal, Drag&Drop, Paste, URL/Path)
// ══════════════════════════════════════════════════════════════════
let tempModalAvatarData = '';
let tempModalAvatarSize = '1inch';
let tempModalAvatarPos = 'right';
let tempModalShowAvatar = true;

function openAvatarUploadModal() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('avatarUploadModal');
  if (!modal) return;

  const b = (typeof window !== 'undefined' && window.resumeData?.basics) ? window.resumeData.basics : {};
  tempModalAvatarData = b.avatar || '';
  tempModalAvatarSize = b.avatar_size || '1inch';
  tempModalAvatarPos = b.avatar_position || 'right';
  tempModalShowAvatar = b.show_avatar !== false;

  updateModalAvatarPreviewUI();

  const urlInput = document.getElementById('modalAvatarUrlInput');
  if (urlInput) {
    urlInput.value = (tempModalAvatarData && !tempModalAvatarData.startsWith('data:')) ? tempModalAvatarData : '';
  }

  const chk = document.getElementById('modalChkShowAvatar');
  if (chk) chk.checked = tempModalShowAvatar;

  modal.classList.add('show');

  // 全局激活剪贴板粘贴监听
  window.removeEventListener('paste', handleGlobalAvatarPaste);
  window.addEventListener('paste', handleGlobalAvatarPaste);
}

function closeAvatarUploadModal() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('avatarUploadModal');
  if (modal) modal.classList.remove('show');
  window.removeEventListener('paste', handleGlobalAvatarPaste);
}

function updateModalAvatarPreviewUI() {
  const imgEl = document.getElementById('modalAvatarPreviewImg');
  const emptyEl = document.getElementById('modalAvatarPreviewEmpty');
  const specEl = document.getElementById('modalAvatarSpecLabel');
  const posEl = document.getElementById('modalAvatarPosLabel');

  if (imgEl && emptyEl) {
    if (tempModalAvatarData) {
      imgEl.src = tempModalAvatarData;
      imgEl.style.display = 'block';
      emptyEl.style.display = 'none';
    } else {
      imgEl.src = '';
      imgEl.style.display = 'none';
      emptyEl.style.display = 'flex';
    }
  }

  if (specEl) {
    const specMap = {
      '1inch': '1寸照 (25×35mm)',
      'small-1inch': '小1寸 (22×32mm)',
      '2inch': '2寸照 (35×45mm)'
    };
    specEl.textContent = specMap[tempModalAvatarSize] || '1寸照 (25×35mm)';
  }

  if (posEl) {
    posEl.textContent = tempModalAvatarPos === 'left' ? '左侧对齐' : '右侧对齐';
  }

  // 同步分段按钮高亮
  const sizeBtns = {
    '1inch': 'modalBtnSize1Inch',
    'small-1inch': 'modalBtnSizeSmall1',
    '2inch': 'modalBtnSize2Inch'
  };
  Object.keys(sizeBtns).forEach(k => {
    const el = document.getElementById(sizeBtns[k]);
    if (el) {
      el.className = `btn btn-sm ${k === tempModalAvatarSize ? 'btn-primary' : 'btn-ghost'}`;
    }
  });

  const posBtns = {
    'right': 'modalBtnPosRight',
    'left': 'modalBtnPosLeft'
  };
  Object.keys(posBtns).forEach(k => {
    const el = document.getElementById(posBtns[k]);
    if (el) {
      el.className = `btn btn-sm ${k === tempModalAvatarPos ? 'btn-primary' : 'btn-ghost'}`;
    }
  });
}

function setModalAvatarSize(size) {
  tempModalAvatarSize = size;
  updateModalAvatarPreviewUI();
}

function setModalAvatarPos(pos) {
  tempModalAvatarPos = pos;
  updateModalAvatarPreviewUI();
}

function toggleModalShowAvatar(val) {
  tempModalShowAvatar = !!val;
}

function clearModalAvatar() {
  tempModalAvatarData = '';
  updateModalAvatarPreviewUI();
  const urlInp = document.getElementById('modalAvatarUrlInput');
  if (urlInp) urlInp.value = '';
  if (typeof showToast === 'function') showToast('已清空当前照片');
}

function applyModalAvatarUrl() {
  const inp = document.getElementById('modalAvatarUrlInput');
  if (!inp || !inp.value.trim()) {
    if (typeof showToast === 'function') showToast('请输入有效的图片链接或相对路径');
    return;
  }
  const clean = sanitizeUrl(inp.value.trim());
  if (!clean) {
    if (typeof showToast === 'function') showToast('图片链接格式不安全，仅支持 http/https 或图片路径');
    return;
  }
  tempModalAvatarData = clean;
  tempModalShowAvatar = true;
  const chk = document.getElementById('modalChkShowAvatar');
  if (chk) chk.checked = true;
  updateModalAvatarPreviewUI();
  if (typeof showToast === 'function') showToast('已成功载入图片链接');
}

function handleAvatarDrop(event) {
  if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]) {
    handleModalAvatarFile(event.dataTransfer.files[0]);
  }
}

function handleGlobalAvatarPaste(event) {
  const modal = document.getElementById('avatarUploadModal');
  if (!modal || !modal.classList.contains('show')) return;

  const items = (event.clipboardData || window.clipboardData)?.items;
  if (!items) return;
  for (let i = 0; i < items.length; i++) {
    if (items[i].type.indexOf('image') !== -1) {
      const file = items[i].getAsFile();
      if (file) {
        event.preventDefault();
        event.stopPropagation();
        handleModalAvatarFile(file);
        return;
      }
    }
  }
}

async function pasteFromClipboard() {
  if (navigator.clipboard && navigator.clipboard.read) {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        for (const type of item.types) {
          if (type.startsWith('image/')) {
            const blob = await item.getType(type);
            const file = new File([blob], 'clipboard_image.png', { type });
            handleModalAvatarFile(file);
            return;
          }
        }
      }
      if (typeof showToast === 'function') showToast('剪贴板中未发现图片，请截图后重试');
    } catch (err) {
      if (typeof showToast === 'function') showToast('请直接在弹窗内按 Ctrl+V 快捷键粘贴');
    }
  } else {
    if (typeof showToast === 'function') showToast('请直接在弹窗内按 Ctrl+V 快捷键粘贴截图');
  }
}

function handleModalAvatarFile(file) {
  if (!file) return;
  const fileName = (file.name || '').toLowerCase();
  const isSvg = file.type === 'image/svg+xml' || fileName.endsWith('.svg');
  const isImage = file.type.startsWith('image/') || /\.(?:png|jpe?g|webp|gif|bmp|svg|ico)$/i.test(fileName);

  if (!isImage) {
    if (typeof showToast === 'function') showToast('请选择有效的图片文件 (JPG/PNG/WebP/SVG/BMP)');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const rawData = e.target.result;
    if (isSvg) {
      tempModalAvatarData = rawData;
      tempModalShowAvatar = true;
      const chk = document.getElementById('modalChkShowAvatar');
      if (chk) chk.checked = true;
      updateModalAvatarPreviewUI();
      if (typeof showToast === 'function') showToast('SVG 矢量图片加载成功');
      return;
    }

    const img = new Image();
    img.onload = () => {
      try {
        const MAX_DIM = 480;
        let w = img.width;
        let h = img.height;
        if (w > MAX_DIM || h > MAX_DIM) {
          if (w > h) {
            h = Math.round((h * MAX_DIM) / w);
            w = MAX_DIM;
          } else {
            w = Math.round((w * MAX_DIM) / h);
            h = MAX_DIM;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        tempModalAvatarData = canvas.toDataURL('image/jpeg', 0.88);
      } catch (err) {
        tempModalAvatarData = rawData;
      }
      tempModalShowAvatar = true;
      const chk = document.getElementById('modalChkShowAvatar');
      if (chk) chk.checked = true;
      updateModalAvatarPreviewUI();
      if (typeof showToast === 'function') showToast('图片加载成功，点击【保存并生效】应用');
    };
    img.onerror = () => {
      tempModalAvatarData = rawData;
      tempModalShowAvatar = true;
      updateModalAvatarPreviewUI();
    };
    img.src = rawData;
  };
  reader.readAsDataURL(file);
}

function confirmAndApplyAvatarModal() {
  if (typeof window === 'undefined') return;
  if (!window.resumeData) window.resumeData = {};
  if (!window.resumeData.basics) window.resumeData.basics = {};

  window.resumeData.basics.avatar = tempModalAvatarData;
  window.resumeData.basics.avatar_size = tempModalAvatarSize;
  window.resumeData.basics.avatar_position = tempModalAvatarPos;
  window.resumeData.basics.show_avatar = tempModalShowAvatar;

  const chkShowAvatar = document.getElementById('chkShowAvatar');
  if (chkShowAvatar) chkShowAvatar.checked = tempModalShowAvatar;

  closeAvatarUploadModal();

  if (typeof recordHistory === 'function') recordHistory(true);
  if (typeof renderAll === 'function') renderAll();
  if (typeof saveData === 'function') saveData(true);
  if (typeof showToast === 'function') showToast('证件照设置已成功保存');
}

// ══════════════════════════════════════════════════════════════════
// 自定义精致确认与输入弹窗系统 (彻底废除浏览器原生丑陋 confirm / prompt)
// ══════════════════════════════════════════════════════════════════
let currentConfirmCallback = null;
let currentPromptCallback = null;

function showConfirmModal(opts) {
  if (typeof document === 'undefined') return;
  const options = (typeof opts === 'string') ? { message: opts } : (opts || {});
  const title = options.title || '删除确认';
  const message = options.message || '确定要执行此操作吗？';
  const confirmText = options.confirmText || '确认删除';
  const cancelText = options.cancelText || '取消';
  const isDanger = options.isDanger !== false;
  const onConfirm = options.onConfirm;

  const modal = document.getElementById('customConfirmModal');
  if (!modal) {
    if (typeof onConfirm === 'function') onConfirm();
    return;
  }

  const titleEl = document.getElementById('confirmModalTitle');
  const msgEl = document.getElementById('confirmModalMessage');
  const okBtn = document.getElementById('confirmModalOkBtn');
  const cancelBtn = document.getElementById('confirmModalCancelBtn');
  const iconWrap = document.getElementById('confirmModalIconWrap');

  if (titleEl) titleEl.textContent = title;
  if (msgEl) msgEl.textContent = message;
  if (okBtn) {
    okBtn.textContent = confirmText;
    okBtn.style.background = isDanger ? '#ef4444' : 'var(--brand)';
  }
  if (cancelBtn) cancelBtn.textContent = cancelText;
  if (iconWrap) {
    iconWrap.style.background = isDanger ? '#fee2e2' : '#dbeafe';
    iconWrap.style.color = isDanger ? '#ef4444' : 'var(--brand)';
  }

  currentConfirmCallback = onConfirm;
  modal.classList.add('show');
}

function closeConfirmModal() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('customConfirmModal');
  if (modal) modal.classList.remove('show');
  currentConfirmCallback = null;
}

function handleConfirmModalOk() {
  const cb = currentConfirmCallback;
  closeConfirmModal();
  if (typeof cb === 'function') cb();
}

function showPromptModal(opts) {
  if (typeof document === 'undefined') return;
  const options = (typeof opts === 'string') ? { message: opts } : (opts || {});
  const title = options.title || '请输入';
  const message = options.message || '';
  const defaultValue = options.defaultValue || '';
  const placeholder = options.placeholder || '';
  const onConfirm = options.onConfirm;

  const modal = document.getElementById('customPromptModal');
  if (!modal) return;

  const titleEl = document.getElementById('promptModalTitle');
  const msgEl = document.getElementById('promptModalMessage');
  const inp = document.getElementById('promptModalInput');

  if (titleEl) titleEl.textContent = title;
  if (msgEl) msgEl.textContent = message;
  if (inp) {
    inp.value = defaultValue;
    inp.placeholder = placeholder;
    setTimeout(() => inp.focus(), 80);
  }

  currentPromptCallback = onConfirm;
  modal.classList.add('show');
}

function closePromptModal() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('customPromptModal');
  if (modal) modal.classList.remove('show');
  currentPromptCallback = null;
}

function confirmPromptModal() {
  const inp = document.getElementById('promptModalInput');
  const val = inp ? inp.value.trim() : '';
  const cb = currentPromptCallback;
  closePromptModal();
  if (typeof cb === 'function') cb(val);
}

if (typeof window !== 'undefined') {
  window.openAvatarUploadModal = openAvatarUploadModal;
  window.closeAvatarUploadModal = closeAvatarUploadModal;
  window.updateModalAvatarPreviewUI = updateModalAvatarPreviewUI;
  window.setModalAvatarSize = setModalAvatarSize;
  window.setModalAvatarPos = setModalAvatarPos;
  window.toggleModalShowAvatar = toggleModalShowAvatar;
  window.clearModalAvatar = clearModalAvatar;
  window.applyModalAvatarUrl = applyModalAvatarUrl;
  window.handleAvatarDrop = handleAvatarDrop;
  window.pasteFromClipboard = pasteFromClipboard;
  window.handleModalAvatarFile = handleModalAvatarFile;
  window.confirmAndApplyAvatarModal = confirmAndApplyAvatarModal;
  window.showConfirmModal = showConfirmModal;
  window.closeConfirmModal = closeConfirmModal;
  window.handleConfirmModalOk = handleConfirmModalOk;
  window.showPromptModal = showPromptModal;
  window.closePromptModal = closePromptModal;
  window.confirmPromptModal = confirmPromptModal;
}

// 导出全局与 CommonJS 规范 (前端与单测通用)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    sanitizeUrl,
    sanitizeSvg,
    openLucidePicker,
    closeLucidePickerModal,
    switchLucideCat,
    renderLucideGrid,
    selectLucideEntity,
    switchEntityVariant,
    selectLucideIcon,
    confirmCurrentSelectedLucide,
    applySelectedLucideIcon,
    promptCustomIconInput,
    openAvatarUploadModal,
    closeAvatarUploadModal,
    showConfirmModal,
    closeConfirmModal,
    showPromptModal,
    closePromptModal
  };
}
if (typeof window !== 'undefined') {
  window.sanitizeUrl = sanitizeUrl;
  window.sanitizeSvg = sanitizeSvg;
}

// 绑定弹窗关闭监听
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const btnClose = document.getElementById('btnCloseLucideModal');
    const modal = document.getElementById('lucideIconPickerModal');
    if (btnClose) btnClose.addEventListener('click', closeLucidePickerModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeLucidePickerModal();
      });
    }

    const btnCloseAvatar = document.getElementById('btnCloseAvatarModal');
    const avatarModal = document.getElementById('avatarUploadModal');
    if (btnCloseAvatar) btnCloseAvatar.addEventListener('click', closeAvatarUploadModal);
    if (avatarModal) {
      avatarModal.addEventListener('click', (e) => {
        if (e.target === avatarModal) closeAvatarUploadModal();
      });
    }

    const confirmModal = document.getElementById('customConfirmModal');
    if (confirmModal) {
      confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) closeConfirmModal();
      });
    }

    const promptModal = document.getElementById('customPromptModal');
    if (promptModal) {
      promptModal.addEventListener('click', (e) => {
        if (e.target === promptModal) closePromptModal();
      });
    }
  });
}
