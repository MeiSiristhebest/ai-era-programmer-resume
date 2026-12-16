/**
 * AI 时代现代化程序员简历工作台 — A4 画布实时渲染、行内敏捷编辑与隔离 IFrame 高清打印引擎
 */
// 英文版用 Summary，中文版用「个人优势」——避免英文简历里蹦出中文标签
function summaryLabel() {
  const lang = (window.resumeData && window.resumeData.meta && window.resumeData.meta.language) || 'zh';
  return lang === 'en' ? 'Summary' : '个人优势';
}

function safeCssColor(val) {
  if (!val || typeof val !== 'string') return '';
  const v = val.trim();
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) return v;
  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(v)) return v;
  return '';
}

function safeFontFamily(val) {
  if (!val || typeof val !== 'string') return '';
  return val.replace(/[;{}<>"]/g, '').trim();
}

function renderAvatarHtml(b, pos = 'right') {
  if (!b.show_avatar) return '';
  const size = b.avatar_size || '1inch';
  const sizeCls = size === 'small-1inch' ? 'size-small-1inch' : (size === '2inch' ? 'size-2inch' : 'size-1inch');
  const sizeLabel = size === '2inch' ? '2寸照' : (size === 'small-1inch' ? '小1寸' : '1寸照');
  const sizeDims = size === '2inch' ? '35×45mm' : (size === 'small-1inch' ? '22×32mm' : '25×35mm');

  const safeAvatar = (typeof sanitizeUrl === 'function') ? sanitizeUrl(b.avatar) : (b.avatar ? esc(b.avatar) : '');
  if (safeAvatar) {
    return `
      <div class="r-avatar-box ${sizeCls} r-avatar-${pos} has-photo" title="点击更换照片或拖拽图片至此处"
        onclick="triggerAvatarUpload()"
        ondragover="event.preventDefault();event.stopPropagation();"
        ondrop="event.preventDefault();event.stopPropagation();if(event.dataTransfer&&event.dataTransfer.files[0])handleDirectAvatarUpload(event.dataTransfer.files[0]);"
        style="cursor:pointer;position:relative;display:inline-block;">
        <img src="${esc(safeAvatar)}" alt="avatar" style="width:100%;height:100%;object-fit:cover;border-radius:3px;display:block;">
        <div class="r-avatar-hover-tip" style="pointer-events:none;">更换照片</div>
      </div>
    `;
  } else {
    return `
      <div class="r-avatar-box ${sizeCls} r-avatar-${pos} r-avatar-placeholder" title="点击上传照片或拖拽图片至此处"
        onclick="triggerAvatarUpload()"
        ondragover="event.preventDefault();event.stopPropagation();"
        ondrop="event.preventDefault();event.stopPropagation();if(event.dataTransfer&&event.dataTransfer.files[0])handleDirectAvatarUpload(event.dataTransfer.files[0]);"
        style="cursor:pointer;border:1.5px dashed #94a3b8;background:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:3px;user-select:none;position:relative;">
        <svg class="ui-svg" viewBox="0 0 24 24" style="width:20px;height:20px;color:#94a3b8;fill:none;stroke:currentColor;stroke-width:2;"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
        <span style="font-size:8pt;color:#64748b;font-weight:600;line-height:1.1;">${sizeLabel}</span>
        <span style="font-size:7pt;color:#94a3b8;line-height:1.1;">${sizeDims}</span>
        <div class="r-avatar-hover-tip" style="pointer-events:none;">上传照片</div>
      </div>
    `;
  }
}

function getHeaderJobIntentHtml(b, targetBadgePath = 'meta.target_position', initialTargetText = '') {
  let targetText = initialTargetText || window.resumeData.meta?.target_position || b.target_position || '';
  if (!targetText && b.tags && b.tags.length) {
    const tItem = b.tags.find(t => {
      const text = (typeof t === 'object' && t !== null) ? (t.text || '') : String(t || '');
      return text.includes('求职意向') || text.includes('意向') || text.includes('目标岗位');
    });
    if (tItem) {
      targetText = (typeof tItem === 'object' && tItem !== null) ? (tItem.text || '') : String(tItem || '');
    }
  }

  if (!targetText) return '';
  const displayPos = targetText.startsWith('求职意向') ? targetText : `求职意向：${targetText}`;
  return `<span class="target-badge" contenteditable="true" data-path="${targetBadgePath}">${esc(displayPos)}</span>`;
}

function getHeaderContactsHtml(b, skipMeta = false) {
  let html = '';
  const renderedValues = new Set();

  // 1. 电话 (Lucide Phone)
  const phoneVal = b.phone || (b.contacts?.find(c => (c.icon || c.label || '').includes('phone'))?.value) || '';
  if (phoneVal) {
    renderedValues.add(phoneVal.trim().toLowerCase());
    const iconSvg = (typeof OFFICIAL_SVGS !== 'undefined' && OFFICIAL_SVGS.phone) ? OFFICIAL_SVGS.phone : '';
    html += `<span class="r-contact contact-cell"><span class="r-contact-icon">${iconSvg}</span><span class="r-contact-text" contenteditable="true" data-path="basics.phone">${esc(phoneVal)}</span></span>`;
  }

  // 2. 邮箱 (Lucide Mail)
  const emailVal = b.email || (b.contacts?.find(c => (c.icon || c.label || '').includes('mail') || (c.value || '').includes('@'))?.value) || '';
  if (emailVal) {
    renderedValues.add(emailVal.trim().toLowerCase());
    const iconSvg = (typeof OFFICIAL_SVGS !== 'undefined' && OFFICIAL_SVGS.mail) ? OFFICIAL_SVGS.mail : '';
    html += `<span class="r-contact contact-cell"><span class="r-contact-icon">${iconSvg}</span><span class="r-contact-text" contenteditable="true" data-path="basics.email">${esc(emailVal)}</span></span>`;
  }

  if (!skipMeta) {
    // 3. 城市 (Lucide MapPin)
    const cityVal = (b.city || b.expected_city || '').trim();
    if (cityVal && !renderedValues.has(cityVal.toLowerCase())) {
      renderedValues.add(cityVal.toLowerCase());
      const iconSvg = (typeof OFFICIAL_SVGS !== 'undefined' && OFFICIAL_SVGS.mapPin) ? OFFICIAL_SVGS.mapPin : '';
      html += `<span class="r-contact contact-cell"><span class="r-contact-icon">${iconSvg}</span><span class="r-contact-text" contenteditable="true" data-path="basics.city">${esc(cityVal)}</span></span>`;
    }

    // 4. 求职状态 / 经验状态 (Lucide Briefcase)
    const statusVal = (b.job_status || '').trim();
    if (statusVal && !renderedValues.has(statusVal.toLowerCase())) {
      renderedValues.add(statusVal.toLowerCase());
      const iconSvg = (typeof OFFICIAL_SVGS !== 'undefined' && OFFICIAL_SVGS.briefcase) ? OFFICIAL_SVGS.briefcase : '';
      html += `<span class="r-contact contact-cell"><span class="r-contact-icon">${iconSvg}</span><span class="r-contact-text" contenteditable="true" data-path="basics.job_status">${esc(statusVal)}</span></span>`;
    }

    // 5. 期望薪资 (Lucide Banknote)
    const salaryVal = (b.expected_salary || b.salary || '').trim();
    if (salaryVal && !renderedValues.has(salaryVal.toLowerCase())) {
      renderedValues.add(salaryVal.toLowerCase());
      const iconSvg = (typeof OFFICIAL_SVGS !== 'undefined' && OFFICIAL_SVGS.salary) ? OFFICIAL_SVGS.salary : '';
      const displaySalary = salaryVal.startsWith('薪资') || salaryVal.startsWith('期望薪资') ? salaryVal : `薪资：${salaryVal}`;
      html += `<span class="r-contact contact-cell"><span class="r-contact-icon">${iconSvg}</span><span class="r-contact-text" contenteditable="true" data-path="basics.expected_salary">${esc(displaySalary)}</span></span>`;
    }

    // 6. 最高学历 (Lucide GradCap)
    const degreeVal = (b.degree || '').trim();
    if (degreeVal && !renderedValues.has(degreeVal.toLowerCase())) {
      renderedValues.add(degreeVal.toLowerCase());
      const iconSvg = (typeof OFFICIAL_SVGS !== 'undefined' && OFFICIAL_SVGS.gradCap) ? OFFICIAL_SVGS.gradCap : '';
      html += `<span class="r-contact contact-cell"><span class="r-contact-icon">${iconSvg}</span><span class="r-contact-text" contenteditable="true" data-path="basics.degree">${esc(degreeVal)}</span></span>`;
    }
  }

  // 7. 其余已有 contacts (如 GitHub, 博客等)
  if (b.contacts && b.contacts.length) {
    b.contacts.forEach((c, ci) => {
      const val = (c.value || '').trim();
      if (!val) return;
      const lower = val.toLowerCase();
      if (renderedValues.has(lower)) return;
      // 避免重复电话邮箱
      if (lower.includes('@') || /^[\d\-\+\s]{7,}$/.test(val)) return;
      // 避免重复城市与薪资
      if ((c.icon || c.label || '').toLowerCase().includes('city') || (c.icon || c.label || '').toLowerCase().includes('mappin')) return;
      renderedValues.add(lower);

      const iconSvg = getContactIconSvg(c.icon || c.label || c.id);
      const iconHtml = iconSvg ? `<span class="r-contact-icon">${iconSvg}</span>` : '';
      const isLong = (val.length > 18 || val.includes('｜') || val.includes('|'));
      const cellCls = isLong ? 'r-contact contact-cell is-long-contact' : 'r-contact contact-cell';
      html += `<span class="${cellCls}">${iconHtml}<span class="r-contact-text" contenteditable="true" data-path="basics.contacts.${ci}.value">${esc(val)}</span></span>`;
    });
  }

  // 8. 个人网站 (Lucide Globe)
  const webVal = b.website || '';
  if (webVal && !renderedValues.has(webVal.trim().toLowerCase())) {
    renderedValues.add(webVal.trim().toLowerCase());
    const globIcon = (typeof OFFICIAL_SVGS !== 'undefined' && OFFICIAL_SVGS.globe) ? OFFICIAL_SVGS.globe : '';
    html += `<span class="r-contact contact-cell"><span class="r-contact-icon">${globIcon || ''}</span><span class="r-contact-text" contenteditable="true" data-path="basics.website">${esc(webVal)}</span></span>`;
  }

  return html;
}

// ── 模板渲染策略注册表 (Template Strategy Registry — 符合开闭原则 OCP) ──
const TEMPLATE_REGISTRY = {
  sidebar: {
    render({ b, sections, showAvatar, showLogos }) {
      let html = `<div class="r-sidebar-col">`;
      if (showAvatar) {
        html += renderAvatarHtml(b, 'center');
      }
      html += `<div class="r-sidebar-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;

      const intentHtml = getHeaderJobIntentHtml(b);
      if (intentHtml) {
        html += `<div class="r-sidebar-intent" style="display:flex;flex-direction:column;gap:4px;margin-bottom:6px;">${intentHtml}</div>`;
      }

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-sidebar-contacts">${contactsHtml}</div>`;
      }

      if (b.tags && b.tags.length) {
        html += renderBadgesHtml(b.tags);
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        if (sec.type === 'skills' || sec.type === 'languages') {
          html += renderSectionBlock(sec, si, showLogos);
        }
      });
      html += `</div>`; // .r-sidebar-col

      html += `<div class="r-main-col">`;
      if (b.summary) {
        html += `<div class="r-summary"><strong>${summaryLabel()}：</strong><span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span></div>`;
      }
      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        if (sec.type !== 'skills' && sec.type !== 'languages') {
          html += renderSectionBlock(sec, si, showLogos);
        }
      });
      html += `</div>`; // .r-main-col
      return html;
    }
  },

  flagship: {
    render({ b, sections, showAvatar, avatarPos, showLogos }) {
      let html = '';
      let targetText = window.resumeData?.meta?.target_position || '';
      let targetTagIndex = -1;
      let otherTags = [];

      if (b.tags && b.tags.length) {
        b.tags.forEach((t, ti) => {
          const text = (typeof t === 'object' && t !== null) ? (t.text || '') : String(t || '');
          if (targetTagIndex === -1 && (text.includes('求职意向') || text.includes('意向') || text.includes('目标岗位'))) {
            targetText = text;
            targetTagIndex = ti;
          } else {
            const tagItem = (typeof t === 'object' && t !== null) ? { ...t, _originalIndex: ti } : { text: String(t || ''), _originalIndex: ti };
            otherTags.push(tagItem);
          }
        });
      }

      if (!targetText && window.resumeData?.meta?.target_position) {
        targetText = window.resumeData.meta.target_position;
        if (!targetText.startsWith('求职意向')) {
          targetText = '求职意向：' + targetText;
        }
      }

      const targetBadgePath = targetTagIndex !== -1 ? `basics.tags.${targetTagIndex}` : `meta.target_position`;
      const hasTagsCls = otherTags.length === 0 ? 'has-no-tags' : 'has-tags';

      html += `<header class="r-header r-header-flagship ${showAvatar ? 'has-avatar' : 'no-avatar'} ${hasTagsCls} avatar-pos-${avatarPos}">`;
      if (showAvatar && avatarPos === 'left') {
        html += renderAvatarHtml(b, 'left');
      }
      html += `<div class="r-header-left ${otherTags.length === 0 ? 'no-tags' : ''}">`;
      html += `<div class="name-title-row">`;
      html += `<div class="candidate-name r-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;
      html += getHeaderJobIntentHtml(b, targetBadgePath, targetText);
      html += `</div>`;

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-contacts contact-row">${contactsHtml}</div>`;
      }

      if (otherTags.length) {
        html += renderBadgesHtml(otherTags);
      }
      html += `</div>`;

      if (showAvatar && avatarPos === 'right') {
        html += renderAvatarHtml(b, 'right');
      }
      html += `</header>`;

      html += `<div class="blue-divider r-divider"></div>`;

      if (b.summary) {
        html += `
          <div class="summary-card r-summary">
            <strong>个人简介：</strong>
            <span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span>
          </div>
        `;
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        html += renderSectionBlock(sec, si, showLogos);
      });
      return html;
    }
  },

  elegant: {
    render({ b, sections, showAvatar, showLogos }) {
      let html = `<header class="r-header r-header-elegant">`;
      if (showAvatar) {
        html += renderAvatarHtml(b, 'center');
      }
      html += `<div class="r-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;

      const intentHtml = getHeaderJobIntentHtml(b);
      if (intentHtml) {
        html += `<div class="name-title-row" style="justify-content:center;margin-top:2px;margin-bottom:4px;">${intentHtml}</div>`;
      }

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-contacts">${contactsHtml}</div>`;
      }

      if (b.tags && b.tags.length) {
        html += renderBadgesHtml(b.tags);
      }
      html += `</header>`;

      html += `<div class="r-divider"></div>`;

      if (b.summary) {
        html += `
          <div class="r-summary">
            <strong>${summaryLabel()}：</strong>
            <span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span>
          </div>
        `;
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        html += renderSectionBlock(sec, si, showLogos);
      });
      return html;
    }
  },

  classic: {
    render({ b, sections, showAvatar, avatarPos, showLogos }) {
      let html = `<header class="r-header avatar-pos-${avatarPos}">`;
      if (showAvatar && avatarPos === 'left') {
        html += renderAvatarHtml(b, 'left');
      }
      html += `<div class="r-header-left">`;
      html += `<div class="name-title-row">`;
      html += `<div class="r-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;
      html += getHeaderJobIntentHtml(b);
      html += `</div>`;

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-contacts">${contactsHtml}</div>`;
      }

      if (b.tags && b.tags.length) {
        html += renderBadgesHtml(b.tags);
      }
      html += `</div>`;

      if (showAvatar && avatarPos === 'right') {
        html += renderAvatarHtml(b, 'right');
      }
      html += `</header>`;

      html += `<div class="r-divider"></div>`;

      if (b.summary) {
        html += `
          <div class="r-summary">
            <strong>${summaryLabel()}：</strong>
            <span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span>
          </div>
        `;
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        html += renderSectionBlock(sec, si, showLogos);
      });
      return html;
    }
  },

  timeline: {
    render({ b, sections, showAvatar, avatarPos, showLogos }) {
      let html = `<header class="r-header r-header-timeline avatar-pos-${avatarPos}">`;
      if (showAvatar && avatarPos === 'left') {
        html += renderAvatarHtml(b, 'left');
      }
      html += `<div class="r-header-left">`;
      html += `<div class="name-title-row">`;
      html += `<div class="r-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;
      html += getHeaderJobIntentHtml(b);
      html += `</div>`;

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-contacts">${contactsHtml}</div>`;
      }

      if (b.tags && b.tags.length) {
        html += renderBadgesHtml(b.tags);
      }
      html += `</div>`;

      if (showAvatar && avatarPos === 'right') {
        html += renderAvatarHtml(b, 'right');
      }
      html += `</header>`;

      html += `<div class="r-divider"></div>`;

      if (b.summary) {
        html += `
          <div class="r-summary">
            <strong>个人简介：</strong>
            <span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span>
          </div>
        `;
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        html += renderSectionBlock(sec, si, showLogos);
      });
      return html;
    }
  },

  banner: {
    render({ b, sections, showAvatar, avatarPos, showLogos }) {
      let html = `<header class="r-header r-header-banner avatar-pos-${avatarPos}">`;
      if (showAvatar && avatarPos === 'left') {
        html += renderAvatarHtml(b, 'left');
      }
      html += `<div class="r-header-left">`;
      html += `<div class="name-title-row">`;
      html += `<div class="r-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;
      html += getHeaderJobIntentHtml(b);
      html += `</div>`;

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-contacts">${contactsHtml}</div>`;
      }

      if (b.tags && b.tags.length) {
        html += renderBadgesHtml(b.tags);
      }
      html += `</div>`;

      if (showAvatar && avatarPos === 'right') {
        html += renderAvatarHtml(b, 'right');
      }
      html += `</header>`;

      if (b.summary) {
        html += `
          <div class="r-summary" style="margin-top:10px;">
            <strong>个人简介：</strong>
            <span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span>
          </div>
        `;
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        html += renderSectionBlock(sec, si, showLogos);
      });
      return html;
    }
  },

  swiss: {
    render({ b, sections, showAvatar, avatarPos, showLogos }) {
      let html = `<header class="r-header r-header-swiss avatar-pos-${avatarPos}">`;
      if (showAvatar && avatarPos === 'left') {
        html += renderAvatarHtml(b, 'left');
      }
      html += `<div class="r-header-left">`;
      html += `<div class="name-title-row">`;
      html += `<div class="r-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;
      html += getHeaderJobIntentHtml(b);
      html += `</div>`;

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-contacts">${contactsHtml}</div>`;
      }

      if (b.tags && b.tags.length) {
        html += renderBadgesHtml(b.tags);
      }
      html += `</div>`;

      if (showAvatar && avatarPos === 'right') {
        html += renderAvatarHtml(b, 'right');
      }
      html += `</header>`;

      html += `<div class="r-divider"></div>`;

      if (b.summary) {
        html += `
          <div class="r-summary">
            <strong>个人简介：</strong>
            <span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span>
          </div>
        `;
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        html += renderSectionBlock(sec, si, showLogos);
      });
      return html;
    }
  },

  pill: {
    render({ b, sections, showAvatar, avatarPos, showLogos }) {
      let html = `<header class="r-header r-header-pill avatar-pos-${avatarPos}">`;
      if (showAvatar && avatarPos === 'left') {
        html += renderAvatarHtml(b, 'left');
      }
      html += `<div class="r-header-left">`;
      html += `<div class="name-title-row">`;
      html += `<div class="r-name" contenteditable="true" data-path="basics.name">${esc(b.name || '姓名')}</div>`;
      html += getHeaderJobIntentHtml(b);
      html += `</div>`;

      const contactsHtml = getHeaderContactsHtml(b);
      if (contactsHtml) {
        html += `<div class="r-contacts">${contactsHtml}</div>`;
      }

      if (b.tags && b.tags.length) {
        html += renderBadgesHtml(b.tags);
      }
      html += `</div>`;

      if (showAvatar && avatarPos === 'right') {
        html += renderAvatarHtml(b, 'right');
      }
      html += `</header>`;

      html += `<div class="r-divider"></div>`;

      if (b.summary) {
        html += `
          <div class="r-summary">
            <strong>个人简介：</strong>
            <span class="r-summary-text" contenteditable="true" data-path="basics.summary" data-raw="${esc(b.summary)}">${formatInline(b.summary)}</span>
          </div>
        `;
      }

      sections.forEach((sec, si) => {
        if (sec.visible === false) return;
        html += renderSectionBlock(sec, si, showLogos);
      });
      return html;
    }
  }
};

function renderCanvas() {
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!resumeCanvas || !window.resumeData) return;

  const b = window.resumeData.basics || {};
  const sections = window.resumeData.sections || [];
  const showAvatar = !!b.show_avatar;
  const avatarPos = b.avatar_position || 'right';
  const showLogos = window.resumeData.meta?.show_logos !== false;
  const tpl = window.resumeData.meta?.template || 'flagship';
  const isMultiPage = Number(window.resumeData.meta?.page_target) === 2;

  const globalStyle = window.resumeData.meta?.style || {};
  const styleClasses = [];
  if (isMultiPage) styleClasses.push('multi-page');
  if (globalStyle.divider_style) styleClasses.push(`divider-${globalStyle.divider_style}`);
  if (globalStyle.title_prefix) styleClasses.push(`prefix-${globalStyle.title_prefix}`);
  if (globalStyle.bullet_style) styleClasses.push(`bullet-${globalStyle.bullet_style}`);

  resumeCanvas.className = `resume-page tpl-${tpl}${styleClasses.length ? ' ' + styleClasses.join(' ') : ''}`;
  resumeCanvas.style.minHeight = isMultiPage ? 'calc(var(--a4-height) * 2)' : '';
  const themeColor = window.resumeData.meta?.theme_color || '#1e40af';
  const effectiveTitleColor = globalStyle.title_color || themeColor;
  resumeCanvas.style.setProperty('--brand', themeColor);
  resumeCanvas.style.setProperty('--title-color', effectiveTitleColor);
  if (globalStyle.divider_color) {
    resumeCanvas.style.setProperty('--divider-color', globalStyle.divider_color);
  } else {
    resumeCanvas.style.removeProperty('--divider-color');
  }
  if (globalStyle.bullet_color) {
    resumeCanvas.style.setProperty('--bullet-color', globalStyle.bullet_color);
  } else {
    resumeCanvas.style.removeProperty('--bullet-color');
  }

  // 策略分发渲染，若无指定模板策略则降级至经典极简 (classic)
  const strategy = TEMPLATE_REGISTRY[tpl] || TEMPLATE_REGISTRY['classic'];
  const renderCtx = { b, sections, showAvatar, avatarPos, showLogos, tpl, globalStyle };
  resumeCanvas.innerHTML = strategy.render(renderCtx);

  bindInlineEditing();
  if (typeof updateFillRadar === 'function') {
    updateFillRadar();
  }
}

function renderBadgesHtml(tags) {
  if (!tags || !tags.length) return '';
  let html = `<div class="r-tags">`;
  tags.forEach((t, ti) => {
    let text = '';
    let iconName = '';
    let variant = 'solid';
    let customColor = '';
    const realIndex = (typeof t === 'object' && t !== null && t._originalIndex !== undefined) ? t._originalIndex : ti;

    if (typeof t === 'object' && t !== null) {
      text = t.text || '';
      iconName = t.icon || '';
      variant = t.variant || 'solid';
      customColor = t.color || '';
    } else {
      text = String(t || '');
      iconName = '';
    }

    if (!text.trim()) return;

    const iconSvg = (typeof getBadgeIconSvg === 'function') ? getBadgeIconSvg(iconName, text) : '';
    const iconHtml = iconSvg ? `<span class="r-tag-icon">${iconSvg}</span>` : '';
    const safeTagColor = safeCssColor(customColor);
    let styleAttr = '';
    if (safeTagColor) {
      const tok = typeof window.deriveColorTokens === 'function' ? window.deriveColorTokens(safeTagColor) : null;
      styleAttr = tok
        ? `style="--tag-color:${tok.brandHex};--tag-border:${tok.brandBorder};--tag-bg:${tok.brandLight};"`
        : `style="--tag-color:${safeTagColor};"`;
    }

    html += `
      <span class="r-tag r-tag-${variant}" ${styleAttr}>
        ${iconHtml}
        <span class="r-tag-text" contenteditable="true" data-path="basics.tags.${realIndex}">${esc(text)}</span>
      </span>
    `;
  });
  html += `</div>`;
  return html;
}

function renderSectionBlock(sec, si, showLogos) {
  const globalStyle = window.resumeData?.meta?.style || {};
  const secStyle = sec.style || {};

  const secClasses = ['r-section'];
  const divStyle = secStyle.divider_style || globalStyle.divider_style;
  const pfxStyle = secStyle.title_prefix || globalStyle.title_prefix;
  const bulStyle = secStyle.bullet_style || globalStyle.bullet_style;
  if (divStyle) secClasses.push(`divider-${divStyle}`);
  if (pfxStyle) secClasses.push(`prefix-${pfxStyle}`);
  if (bulStyle) secClasses.push(`bullet-${bulStyle}`);
  const fontFamily = safeFontFamily((secStyle.font_family || '').replace(/"/g, "'"));
  const titleColor = safeCssColor(secStyle.title_color || '');

  let secStyleStr = '';
  if (fontFamily) secStyleStr += `font-family:${fontFamily};`;
  if (titleColor) secStyleStr += `--title-color:${titleColor};`;

  let html = `<div class="${secClasses.join(' ')}" data-section-index="${si}" data-section-type="${sec.type || ''}" style="${secStyleStr}">`;
  html += `
    <div class="r-section-header">
      <div class="r-wing-line"></div>
      <span class="r-section-title" data-index="${String(si + 1).padStart(2, '0')}" style="${titleColor ? `color:${titleColor};` : ''}" contenteditable="true" data-path="sections.${si}.title">${esc(sec.title || '')}</span>
      <div class="r-section-line"></div>
    </div>
  `;

  html += `<div class="r-section-entries">`;

  const entries = sec.entries || sec.items || [];
  entries.forEach((entry, ei) => {
    html += `<div class="r-entry" data-entry-id="${esc(entry.id || '')}">`;

    const entryTitle = entry.title || entry.company || entry.school || entry.project || '';
    const entrySubtitle = entry.subtitle || entry.position || entry.role || entry.degree || '';
    const entryDate = entry.date || entry.period || entry.time || '';
    const bullets = entry.bullets || entry.details || entry.items || [];

    const hasHeader = entryTitle || entrySubtitle || entryDate;
    if (hasHeader) {
      html += `<div class="r-entry-header"><div>`;
      if (entryTitle) {
        const logoSvg = showLogos ? getEntryIconSvg(entry, sec.type) : '';
        const logoHtml = logoSvg ? `<span class="inst-logo">${logoSvg}</span>` : '';
        html += `${logoHtml}<span class="r-entry-title" contenteditable="true" data-path="sections.${si}.entries.${ei}.title">${esc(entryTitle)}</span>`;
      }
      if (entrySubtitle) {
        html += ` <span class="r-entry-subtitle" contenteditable="true" data-path="sections.${si}.entries.${ei}.subtitle">${esc(entrySubtitle)}</span>`;
      }
      if (entry.city) {
        const cleanCity = String(entry.city).replace(/^[（(]\s*|\s*[）)]$/g, '').trim();
        html += ` <span class="r-entry-city-wrap">（<span class="r-entry-city" contenteditable="true" data-path="sections.${si}.entries.${ei}.city">${esc(cleanCity)}</span>）</span>`;
      }
      html += `</div>`;
      if (entryDate) {
        html += `<span class="r-entry-date" contenteditable="true" data-path="sections.${si}.entries.${ei}.date">${esc(entryDate)}</span>`;
      }
      html += `</div>`;
    }

    if (entry.tags && entry.tags.length) {
      html += `<div class="r-entry-tags">`;
      entry.tags.forEach(t => { html += `<span class="r-tech-tag">${esc(t)}</span>`; });
      html += `</div>`;
    }

    if (bullets && bullets.length) {
      html += `<ul class="r-bullets">`;
      bullets.forEach((bul, bi) => {
        const bulText = (typeof bul === 'object' && bul !== null) ? (bul.text || '') : String(bul || '');
        html += `
          <li class="r-bullet">
            <span class="r-bullet-text" contenteditable="true"
              data-path="sections.${si}.entries.${ei}.bullets.${bi}.text"
              data-raw="${esc(bulText)}">${formatInline(bulText)}</span>
          </li>
        `;
      });
      html += `</ul>`;
    }

    html += `</div>`; // .r-entry
  });

  html += `</div>`; // .r-section-entries
  html += `</div>`; // .r-section
  return html;
}

function syncFormViewInput(path, val) {
  if (!path) return;
  const formView = document.getElementById('formView');
  if (!formView) return;

  const mappedPath = path === 'meta.target_position' ? 'basics.target_position' : path;
  let input = formView.querySelector(`[data-bind="${mappedPath}"]`);

  if (!input && mappedPath.startsWith('basics.contacts.')) {
    const ci = mappedPath.split('.')[2];
    input = formView.querySelector(`.contact-edit-item[data-contact-index="${ci}"] .contact-val-input`);
  } else if (!input && mappedPath.startsWith('basics.tags.')) {
    const ti = mappedPath.split('.')[2];
    input = formView.querySelector(`.badge-edit-item[data-badge-index="${ti}"] .badge-text-input`);
  }

  if (input && input.value !== val) {
    input.value = val;
  }
}

function bindInlineEditing() {
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!resumeCanvas) return;

  resumeCanvas.querySelectorAll('[contenteditable][data-path]').forEach(el => {
    el.addEventListener('focus', () => {
      if (el.dataset.raw !== undefined) el.textContent = el.dataset.raw;
    });

    el.addEventListener('input', () => {
      if (typeof updateFillRadar === 'function') {
        updateFillRadar();
      }
    });

    el.addEventListener('blur', () => {
      const path = el.dataset.path;
      let val = el.textContent.trim();
      if (el.classList.contains('r-contact')) {
        const textEl = el.querySelector('.r-contact-text');
        if (textEl) val = textEl.textContent.trim();
      }

      // 清理可能包含的外层括号 (如地点字段)
      if (path && (path.endsWith('.city') || path === 'basics.city' || path === 'basics.expected_city')) {
        val = val.replace(/^[（(]\s*|\s*[）)]$/g, '').trim();
        el.textContent = val;
      }

      if (el.dataset.raw !== undefined) {
        el.dataset.raw = val;
        el.innerHTML = formatInline(val);
      }

      if (path.startsWith('basics.tags.')) {
        const ti = parseInt(path.replace('basics.tags.', ''));
        if (typeof window.resumeData?.basics?.tags?.[ti] === 'object' && window.resumeData.basics.tags[ti] !== null) {
          window.resumeData.basics.tags[ti].text = val;
        } else {
          setByPath(window.resumeData, path, val);
        }
        if (val.includes('求职意向') || val.includes('意向') || val.includes('目标岗位')) {
          const cleanPos = val.replace(/^求职意向[：:]\s*/, '');
          if (window.resumeData?.meta) window.resumeData.meta.target_position = cleanPos;
          if (window.resumeData?.basics) window.resumeData.basics.target_position = cleanPos;
          const docTitleInput = document.getElementById('docTitleInput');
          if (docTitleInput) docTitleInput.value = cleanPos;
          syncFormViewInput('basics.target_position', cleanPos);
        }
      } else if (path === 'meta.target_position' || path === 'basics.target_position') {
        const cleanPos = val.replace(/^求职意向[：:]\s*/, '');
        if (window.ResumeStore) {
          window.ResumeStore.setBasicField('target_position', cleanPos, false);
        } else {
          if (window.resumeData?.meta) window.resumeData.meta.target_position = cleanPos;
          if (window.resumeData?.basics) window.resumeData.basics.target_position = cleanPos;
        }
        val = cleanPos;
        if (window.resumeData?.basics?.tags) {
          const tItem = window.resumeData.basics.tags.find(t => {
            const text = (typeof t === 'object' && t !== null) ? (t.text || '') : String(t || '');
            return text.includes('求职意向') || text.includes('意向') || text.includes('目标岗位');
          });
          if (tItem) {
            if (typeof tItem === 'object' && tItem !== null) tItem.text = '求职意向：' + cleanPos;
          }
        }
      } else if (path === 'basics.phone') {
        if (window.resumeData?.basics) {
          window.resumeData.basics.phone = val;
          if (Array.isArray(window.resumeData.basics.contacts)) {
            const ph = window.resumeData.basics.contacts.find(c => (c.icon || c.label || c.id || '').includes('phone'));
            if (ph) ph.value = val;
          }
        }
        const phoneInput = document.getElementById('basicPhoneInput');
        if (phoneInput && phoneInput.value !== val) phoneInput.value = val;
      } else if (path === 'basics.email') {
        if (window.resumeData?.basics) {
          window.resumeData.basics.email = val;
          if (Array.isArray(window.resumeData.basics.contacts)) {
            const em = window.resumeData.basics.contacts.find(c => (c.icon || c.label || c.id || '').includes('mail') || (c.value || '').includes('@'));
            if (em) em.value = val;
          }
        }
        const emailInput = document.getElementById('basicEmailInput');
        if (emailInput && emailInput.value !== val) emailInput.value = val;
      } else if (path.startsWith('basics.contacts.')) {
        setByPath(window.resumeData, path, val);
        const contactIdx = parseInt(path.replace('basics.contacts.', '').split('.')[0], 10);
        const c = window.resumeData?.basics?.contacts?.[contactIdx];
        if (c) {
          if ((c.icon || c.label || c.id || '').includes('phone')) {
            window.resumeData.basics.phone = val;
            const phoneInput = document.getElementById('basicPhoneInput');
            if (phoneInput && phoneInput.value !== val) phoneInput.value = val;
          } else if ((c.icon || c.label || c.id || '').includes('mail') || val.includes('@')) {
            window.resumeData.basics.email = val;
            const emailInput = document.getElementById('basicEmailInput');
            if (emailInput && emailInput.value !== val) emailInput.value = val;
          }
        }
      } else if (path === 'basics.city' || path === 'basics.expected_city') {
        if (window.ResumeStore) {
          window.ResumeStore.setBasicField('city', val, false);
        } else {
          if (window.resumeData?.basics) {
            window.resumeData.basics.city = val;
            window.resumeData.basics.expected_city = val;
          }
        }
      } else if (path === 'basics.expected_salary' || path === 'basics.salary') {
        const cleanSalary = val.replace(/^薪资[：:]\s*/, '').replace(/^期望薪资[：:]\s*/, '');
        if (window.ResumeStore) {
          window.ResumeStore.setBasicField('expected_salary', cleanSalary, false);
        } else if (window.resumeData?.basics) {
          window.resumeData.basics.expected_salary = cleanSalary;
          window.resumeData.basics.salary = cleanSalary;
        }
        val = cleanSalary;
      } else if (path === 'basics.degree') {
        if (window.ResumeStore) {
          window.ResumeStore.setBasicField('degree', val, false);
        } else {
          if (window.resumeData?.basics) window.resumeData.basics.degree = val;
        }
      } else {
        setByPath(window.resumeData, path, val);
      }

      // 同步更新 docTitleInput (若修改了求职意向，保持纯净职务名称，不重复叠加姓名)
      if (path === 'meta.target_position' || path === 'basics.target_position') {
        const docTitleInput = document.getElementById('docTitleInput');
        if (docTitleInput) {
          const pos = window.resumeData.meta?.target_position || window.resumeData.basics?.target_position || '';
          docTitleInput.value = pos;
        }
      }

      // 如果修改了经历/教育/项目标题或副标题，智能派生子字段并同步表单输入框
      const entryMatch = path.match(/^sections\.(\d+)\.entries\.(\d+)\.(title|subtitle)$/);
      if (entryMatch) {
        const si = parseInt(entryMatch[1], 10);
        const ei = parseInt(entryMatch[2], 10);
        const field = entryMatch[3];
        const sec = window.resumeData?.sections?.[si];
        const entry = sec?.entries?.[ei];
        if (sec && entry) {
          const type = sec.type || '';
          if (type === 'education') {
            if (field === 'title') {
              const parts = val.split(/[｜|]/).map(s => s.trim());
              entry.school = parts[0] || '';
              entry.major = parts[1] || '';
              syncFormViewInput(`sections.${si}.entries.${ei}.school`, entry.school);
              syncFormViewInput(`sections.${si}.entries.${ei}.major`, entry.major);
            } else if (field === 'subtitle') {
              entry.degree = val;
              syncFormViewInput(`sections.${si}.entries.${ei}.degree`, entry.degree);
            }
          } else if (type === 'experience') {
            if (field === 'title') {
              const parts = val.split(/[·•｜|]/).map(s => s.trim());
              entry.company = parts[0] || '';
              entry.department = parts[1] || '';
              syncFormViewInput(`sections.${si}.entries.${ei}.company`, entry.company);
              syncFormViewInput(`sections.${si}.entries.${ei}.department`, entry.department);
            } else if (field === 'subtitle') {
              entry.position = val;
              syncFormViewInput(`sections.${si}.entries.${ei}.position`, entry.position);
            }
          } else if (type === 'projects') {
            if (field === 'title') {
              entry.project_name = val;
              syncFormViewInput(`sections.${si}.entries.${ei}.project_name`, entry.project_name);
            } else if (field === 'subtitle') {
              entry.role = val;
              syncFormViewInput(`sections.${si}.entries.${ei}.role`, entry.role);
            }
          }
        }
      }

      if (typeof recordHistory === 'function') recordHistory(false);
      if (typeof updateFillRadar === 'function') updateFillRadar();
      if (typeof saveData === 'function') saveData();
      // 精确同步对应表单输入框，避免全量重建 DOM 导致焦点丢失
      syncFormViewInput(path, val);
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        el.blur();
      }
    });
  });

// canvasAvatarUpload is a native label with direct input
}

// 全局统一的照片上传通道 (100% 呼起系统文件选择框，无缝压缩并写入 Base64，实时重绘)
function handleDirectAvatarUpload(inputOrFile) {
  let file = null;
  let input = null;
  if (typeof File !== 'undefined' && inputOrFile instanceof File) {
    file = inputOrFile;
  } else if (inputOrFile && inputOrFile.files && inputOrFile.files[0]) {
    input = inputOrFile;
    file = input.files[0];
  } else if (inputOrFile && inputOrFile.name) {
    file = inputOrFile;
  }
  if (!file) return;

  const fileName = (file.name || '').toLowerCase();
  const isSvg = file.type === 'image/svg+xml' || fileName.endsWith('.svg');
  const isImage = file.type.startsWith('image/') || /\.(?:png|jpe?g|webp|gif|bmp|svg|ico)$/i.test(fileName);

  if (!isImage) {
    if (typeof showToast === 'function') showToast('请选择有效的图片文件 (JPG/PNG/WebP/SVG/BMP)');
    try { if (input) input.value = ''; } catch (err) {}
    return;
  }

  const applyAvatarData = (dataUrl) => {
    if (!window.resumeData) window.resumeData = {};
    if (!window.resumeData.basics) window.resumeData.basics = {};
    window.resumeData.basics.avatar = dataUrl;
    window.resumeData.basics.show_avatar = true;

    // 联动同步开关 UI
    const chk = document.getElementById('chkShowAvatar');
    if (chk) chk.checked = true;

    if (typeof recordHistory === 'function') recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    if (typeof saveData === 'function') saveData(true);
    if (typeof showToast === 'function') showToast('照片上传成功！');
  };

  const reader = new FileReader();
  reader.onload = (e) => {
    const rawData = e.target.result;
    // 矢量 SVG 无损直通放行，不走位图栅格化
    if (isSvg) {
      applyAvatarData(rawData);
      return;
    }

    // 位图采用 Canvas 等比压缩为标准寸照尺寸（最大边 480px，高质量 JPEG 0.88），防止多兆超大图片导致同步失败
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
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        applyAvatarData(compressed);
      } catch (err) {
        applyAvatarData(rawData);
      }
    };
    img.onerror = () => {
      applyAvatarData(rawData);
    };
    img.src = rawData;
  };
  reader.onerror = () => {
    if (typeof showToast === 'function') showToast('文件读取失败，请检查文件权限');
  };
  reader.onloadend = () => {
    try { if (input) input.value = ''; } catch (err) {}
  };
  reader.readAsDataURL(file);
}

function applyAvatarUrl(url) {
  if (!url) return;
  const safe = (typeof sanitizeUrl === 'function') ? sanitizeUrl(url) : url;
  if (!safe) {
    if (typeof showToast === 'function') showToast('图片链接格式不安全，仅支持 http/https/data:image 格式');
    return;
  }
  if (typeof window !== 'undefined') {
    if (!window.resumeData) window.resumeData = {};
    if (!window.resumeData.basics) window.resumeData.basics = {};
    window.resumeData.basics.avatar = safe;
    window.resumeData.basics.show_avatar = true;
    const chk = document.getElementById('chkShowAvatar');
    if (chk) chk.checked = true;
    if (typeof recordHistory === 'function') recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    if (typeof saveData === 'function') saveData(true);
    if (typeof showToast === 'function') showToast('已成功设置证件照片链接');
  }
}

function promptAvatarUrl() {
  const current = (typeof window !== 'undefined' ? window.resumeData?.basics?.avatar : '') || '';
  const url = prompt('请输入证件照片网络链接 (http/https/data:image)：', current.startsWith('data:') ? '' : current);
  if (url !== null && url.trim()) {
    applyAvatarUrl(url.trim());
  }
}

function triggerAvatarUpload() {
  if (typeof openAvatarUploadModal === 'function') {
    openAvatarUploadModal();
    return;
  }
  if (typeof window !== 'undefined' && typeof window.openAvatarUploadModal === 'function') {
    window.openAvatarUploadModal();
    return;
  }
  if (typeof document === 'undefined') return;
  let globalInput = document.getElementById('globalAvatarInput');
  if (!globalInput) {
    globalInput = document.createElement('input');
    globalInput.type = 'file';
    globalInput.id = 'globalAvatarInput';
    globalInput.accept = 'image/*,.png,.jpg,.jpeg,.webp,.svg';
    globalInput.style.display = 'none';
    document.body.appendChild(globalInput);
  }
  globalInput.accept = 'image/*,.png,.jpg,.jpeg,.webp,.svg';
  globalInput.onchange = function() {
    handleDirectAvatarUpload(globalInput);
  };
  globalInput.value = '';
  globalInput.click();
}

function removeAvatar() {
  const doRemove = () => {
    if (typeof window !== 'undefined') {
      if (!window.resumeData) window.resumeData = {};
      if (!window.resumeData.basics) window.resumeData.basics = {};
      window.resumeData.basics.avatar = '';
      if (typeof recordHistory === 'function') recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      if (typeof saveData === 'function') saveData(true);
      if (typeof showToast === 'function') showToast('已删除证件照片');
    }
  };

  if (typeof showConfirmModal === 'function') {
    showConfirmModal({
      title: '删除证件照片',
      message: '确定要删除当前证件照片吗？删除后将恢复为纯文字名片排版。',
      confirmText: '确认删除',
      isDanger: true,
      onConfirm: doRemove
    });
    return;
  }
  if (typeof confirm === 'function' && !confirm('确定要删除证件照片吗？')) return;
  doRemove();
}

if (typeof window !== 'undefined') {
  window.handleDirectAvatarUpload = handleDirectAvatarUpload;
  window.applyAvatarUrl = applyAvatarUrl;
  window.promptAvatarUrl = promptAvatarUrl;
  window.triggerAvatarUpload = triggerAvatarUpload;
  window.removeAvatar = removeAvatar;
}

// 高清矢量打印与 PDF 导出引擎（基于纯净沙箱 iframe 隔离，彻底消除缩放与侧边栏干扰，1:1 绝对保真还原大厂 Logo 与图文）
async function exportResumeViaIframe() {
  const resumeCanvas = document.getElementById('resumeCanvas');
  if (!resumeCanvas) return;

  const candidateName = window.resumeData?.basics?.name || '简历';
  const targetJob = window.resumeData?.meta?.target_position || '';
  const exportDocTitle = targetJob ? `${candidateName}_${targetJob}_定制简历` : `${candidateName}_个人简历`;
  const originalTitle = document.title;

  // 1. 创建或重用隐藏沙箱 iframe
  const existingFrame = document.getElementById('isolatedPrintFrame');
  if (existingFrame) existingFrame.remove();

  const printFrame = document.createElement('iframe');
  printFrame.id = 'isolatedPrintFrame';
  printFrame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(printFrame);

  const frameDoc = printFrame.contentWindow.document;
  frameDoc.open();

  // 2. 收集主页面当前引入的所有样式表
  let styleTags = '';
  document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
    styleTags += `<link rel="stylesheet" href="${link.href}">\n`;
  });
  document.querySelectorAll('style').forEach(st => {
    styleTags += `<style>${st.innerHTML}</style>\n`;
  });

  // 3. 克隆简历画布内容，净化占位符并保真所有大厂 Logo 图标
  const clone = resumeCanvas.cloneNode(true);
  const hasAvatar = !!(window.resumeData?.basics?.show_avatar && window.resumeData?.basics?.avatar);
  if (!hasAvatar) {
    clone.querySelectorAll('.r-avatar-placeholder').forEach(el => el.remove());
    clone.querySelectorAll('.r-header').forEach(hdr => {
      hdr.classList.remove('has-avatar');
      hdr.classList.add('no-avatar');
    });
    clone.querySelectorAll('.r-avatar-box').forEach(box => box.remove());
  }

  // 净化编辑态痕迹与浮动标记，确保打印 100% 干净
  clone.querySelectorAll('[contenteditable]').forEach(el => {
    el.removeAttribute('contenteditable');
    el.removeAttribute('data-path');
  });

  // 恢复联系方式中的可点击超链接 (GitHub / 个人主页 / 博客等，严密排除邮箱与点号术语)
  clone.querySelectorAll('.r-contact-text').forEach(ct => {
    const raw = ct.textContent.trim();
    if (ct.querySelector('a')) return;
    if (raw.includes('@') && /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/.test(raw)) {
      ct.innerHTML = `<a href="mailto:${esc(raw)}" style="color:inherit;text-decoration:none;">${esc(raw)}</a>`;
    } else if (!raw.includes('@') && /^(?:https?:\/\/[^\s]+|(?:www\.|github\.com\/|gitee\.com\/|[a-zA-Z0-9-]+\.(?:com|cn|org|net|io|me|dev|app|cc|top|tech|info))(?:\/[^\s]*)?)$/i.test(raw)) {
      const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      ct.innerHTML = `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none;">${esc(raw)}</a>`;
    }
  });

  // 针对主画布中已加载完成的所有大厂图标/校徽，将绝对地址与可见性固化到克隆 DOM 中
  const origImgs = resumeCanvas.querySelectorAll('img');
  const cloneImgs = clone.querySelectorAll('img');
  cloneImgs.forEach((cImg, idx) => {
    const oImg = origImgs[idx];
    if (oImg) {
      if (oImg.currentSrc) cImg.src = oImg.currentSrc;
      else if (oImg.src) cImg.src = oImg.src;
    }
    cImg.removeAttribute('loading'); // 移除懒加载，强制立刻同步渲染
    cImg.setAttribute('loading', 'eager');
    cImg.style.display = 'inline-block';
    cImg.style.visibility = 'visible';
    cImg.style.opacity = '1';
  });

  // 4. 精确同步主页面与画布的所有排版参数（1:1 绝对保真还原字号、行距、边距与色彩）
  const docComputed = window.getComputedStyle(document.documentElement);
  const canvasComputed = window.getComputedStyle(resumeCanvas);

  const brandVal = canvasComputed.getPropertyValue('--brand') || docComputed.getPropertyValue('--brand') || '#1e40af';
  const titleColorVal = canvasComputed.getPropertyValue('--title-color') || docComputed.getPropertyValue('--title-color') || brandVal;
  const brandLightVal = canvasComputed.getPropertyValue('--brand-light') || docComputed.getPropertyValue('--brand-light') || (brandVal + '18');
  const brandBorderVal = canvasComputed.getPropertyValue('--brand-border') || docComputed.getPropertyValue('--brand-border') || (brandVal + '3b');
  const brandHoverVal = canvasComputed.getPropertyValue('--brand-hover') || docComputed.getPropertyValue('--brand-hover') || (brandVal + 'ee');
  const brandRingVal = canvasComputed.getPropertyValue('--brand-ring') || docComputed.getPropertyValue('--brand-ring') || 'rgba(37, 99, 235, 0.18)';
  const dividerColorVal = canvasComputed.getPropertyValue('--divider-color') || '';
  const bulletColorVal = canvasComputed.getPropertyValue('--bullet-color') || '';

  const fontSizeVal = docComputed.getPropertyValue('--font-size-base') || '9.15pt';
  const lineHeightVal = docComputed.getPropertyValue('--line-height-base') || '1.40';
  const sectionMarginVal = docComputed.getPropertyValue('--section-margin-base') || '6px';
  const fontFamilyVal = docComputed.getPropertyValue('--font-family-base') || '';

  const padTopVal = docComputed.getPropertyValue('--a4-pad-top') || '10mm';
  const padBotVal = docComputed.getPropertyValue('--a4-pad-bot') || '8.5mm';
  const padLrVal = docComputed.getPropertyValue('--a4-pad-lr') || '13.5mm';

  let baseHref = './';
  try {
    baseHref = new URL('./', window.location.href).href;
  } catch (e) {
    baseHref = './';
  }

  const isMultiPage = clone.classList.contains('multi-page') || Number(window.resumeData?.meta?.page_target) === 2;
  if (isMultiPage) clone.classList.add('multi-page');
  const multiPageCls = isMultiPage ? ' class="is-multi-page"' : '';

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="zh-CN"${multiPageCls}>
    <head>
      <meta charset="UTF-8">
      <base href="${baseHref}">
      <title>${esc(exportDocTitle)}</title>
      ${styleTags}
      <style>
        @page {
          size: A4 portrait;
          margin: 0;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }
        :root {
          --brand: ${brandVal} !important;
          --title-color: ${titleColorVal} !important;
          --brand-light: ${brandLightVal} !important;
          --brand-border: ${brandBorderVal} !important;
          --brand-hover: ${brandHoverVal} !important;
          --brand-ring: ${brandRingVal} !important;
          ${dividerColorVal ? `--divider-color: ${dividerColorVal} !important;` : ''}
          ${bulletColorVal ? `--bullet-color: ${bulletColorVal} !important;` : ''}
          --font-size-base: ${fontSizeVal} !important;
          --line-height-base: ${lineHeightVal} !important;
          --section-margin-base: ${sectionMarginVal} !important;
          ${fontFamilyVal ? `--font-family-base: ${fontFamilyVal} !important;` : ''}
          --a4-pad-top: ${padTopVal} !important;
          --a4-pad-bot: ${padBotVal} !important;
          --a4-pad-lr: ${padLrVal} !important;
        }
        html, body {
          width: 210mm !important;
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .resume-page {
          zoom: 1 !important;
          -moz-transform: none !important;
          transform: none !important;
          width: 210mm !important;
          min-width: 210mm !important;
          max-width: 210mm !important;
          min-height: 297mm !important;
          box-shadow: none !important;
          margin: 0 auto !important;
          padding: var(--a4-pad-top, ${padTopVal}) var(--a4-pad-lr, ${padLrVal}) var(--a4-pad-bot, ${padBotVal}) var(--a4-pad-lr, ${padLrVal});
          box-sizing: border-box !important;
          background: #ffffff !important;
          font-size: var(--font-size-base, ${fontSizeVal});
          line-height: var(--line-height-base, ${lineHeightVal});
          --brand: ${brandVal} !important;
          --title-color: ${titleColorVal} !important;
        }
        /* 强制保障经历行中大厂图标与校徽的 1:1 打印输出 */
        .inst-logo, .inst-logo-img {
          display: inline-block !important;
          visibility: visible !important;
          opacity: 1 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .r-avatar-placeholder,
        .is-default-silhouette,
        .r-avatar-hover-tip {
          display: none !important;
        }
        [contenteditable] {
          outline: none !important;
          border: none !important;
          background: none !important;
        }
      </style>
    </head>
    <body${multiPageCls}>
      ${clone.outerHTML}
    </body>
    </html>
  `;

  frameDoc.write(htmlContent);
  frameDoc.close();

  // 4. 等待 iframe 渲染与资源就绪（极速流式就绪，绝不超过 60ms，确保浏览器瞬时用户手势有效）
  const triggerPrint = () => {
    try {
      document.title = exportDocTitle;
      printFrame.contentWindow.focus();
      printFrame.contentWindow.print();
    } catch (err) {
      console.warn('IFrame print fallback to window.print():', err);
      window.print();
    }
  };

  const cleanup = () => {
    document.title = originalTitle;
    setTimeout(() => {
      if (printFrame && printFrame.parentNode) {
        printFrame.remove();
      }
    }, 1000);
  };

  try {
    printFrame.contentWindow.addEventListener('afterprint', cleanup, { once: true });
    window.addEventListener('afterprint', cleanup, { once: true });
  } catch (e) {}

  // 绝大多数图片在主 DOM 已完成加载；如果有未完成的图片，设置极短的容忍时间（最多 60ms）
  const frameImgs = Array.from(frameDoc.images);
  const pendingImgs = frameImgs.filter(img => !img.complete);
  if (pendingImgs.length === 0) {
    setTimeout(triggerPrint, 30);
  } else {
    let triggered = false;
    const done = () => {
      if (triggered) return;
      triggered = true;
      triggerPrint();
    };
    setTimeout(done, 60);
    Promise.all(pendingImgs.map(img => new Promise(res => { img.onload = res; img.onerror = res; }))).then(done);
  }
}

// 辅助工具函数：行内格式化（中文粗括号、HTML 加粗、Markdown 加粗、代码、链接、斜体）
function formatInline(text) {
  if (!text) return '';
  let s = esc(text);

  // 1. 中文粗括号/书名号 【...】 自动高亮加粗
  s = s.replace(/【(.+?)】/g, '<strong>【$1】</strong>');

  // 2. HTML <b>...</b> / <strong>...</strong> 保留并转为加粗
  s = s.replace(/&lt;b&gt;([\s\S]*?)&lt;\/b&gt;/gi, '<strong>$1</strong>');
  s = s.replace(/&lt;strong&gt;([\s\S]*?)&lt;\/strong&gt;/gi, '<strong>$1</strong>');
  s = s.replace(/&lt;em&gt;([\s\S]*?)&lt;\/em&gt;/gi, '<em>$1</em>');
  s = s.replace(/&lt;i&gt;([\s\S]*?)&lt;\/i&gt;/gi, '<em>$1</em>');
  s = s.replace(/&lt;code&gt;([\s\S]*?)&lt;\/code&gt;/gi, '<code class="r-inline-code">$1</code>');

  // 3. Markdown **加粗**
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // 4. Markdown 行内代码 `code`
  s = s.replace(/`([^`]+?)`/g, '<code class="r-inline-code">$1</code>');

  // 5. Markdown [链接文本](url) - 严格校验安全协议，防御 javascript: 伪协议 XSS
  s = s.replace(/\[(.+?)\]\((.+?)\)/g, (match, linkText, url) => {
    const cleanUrl = (url || '').trim();
    if (/^(?:https?:\/\/|mailto:|\/(?!\/))/i.test(cleanUrl)) {
      return `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--brand);text-decoration:none;">${linkText}</a>`;
    }
    return linkText;
  });

  // 6. Markdown *斜体*
  s = s.replace(/(^|[^*])\*([^*]+?)\*/g, '$1<em>$2</em>');

  return s;
}

function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

if (typeof window !== 'undefined') {
  window.renderCanvas = renderCanvas;
  window.TEMPLATE_REGISTRY = TEMPLATE_REGISTRY;
  window.renderBadgesHtml = renderBadgesHtml;
  window.renderSectionBlock = renderSectionBlock;
  window.bindInlineEditing = bindInlineEditing;
  window.exportResumeViaIframe = exportResumeViaIframe;
  window.formatInline = formatInline;
  window.esc = esc;
  window.renderAvatarHtml = renderAvatarHtml;
  window.safeCssColor = safeCssColor;
  window.safeFontFamily = safeFontFamily;
  window.applyAvatarUrl = applyAvatarUrl;
  window.removeAvatar = removeAvatar;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    renderAvatarHtml,
    safeCssColor,
    safeFontFamily,
    formatInline,
    esc,
    TEMPLATE_REGISTRY
  };
}
