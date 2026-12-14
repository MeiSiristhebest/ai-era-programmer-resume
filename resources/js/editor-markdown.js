/**
 * 简历工作台 — Markdown 双向转换与同步引擎 (Editor Markdown Subsystem)
 * 职责：
 * 1. 负责当前 resumeData 与标准 Markdown 格式之间的无损互相解析与生成；
 * 2. 负责编辑器 Tab（表单视图 / Markdown 源码视图）的无缝切换与数据重绘。
 */

function switchEditorTab(toMarkdown) {
  window.isMarkdownView = toMarkdown;
  const tabForm = document.getElementById('tabForm');
  const tabMarkdown = document.getElementById('tabMarkdown');
  const formView = document.getElementById('formView');
  const markdownView = document.getElementById('markdownView');
  const markdownTextarea = document.getElementById('markdownTextarea');

  if (tabForm) tabForm.classList.toggle('active', !toMarkdown);
  if (tabMarkdown) tabMarkdown.classList.toggle('active', toMarkdown);
  if (formView) formView.style.display = toMarkdown ? 'none' : 'flex';
  if (markdownView) markdownView.classList.toggle('active', toMarkdown);

  if (toMarkdown) {
    if (markdownTextarea) markdownTextarea.value = generateMarkdownFromData();
  } else {
    if (markdownTextarea && typeof parseMarkdownToData === 'function') {
      parseMarkdownToData(markdownTextarea.value);
    }
    if (typeof renderFormView === 'function') renderFormView();
  }
}

function _getContactExportLabel(c) {
  if (c.label) return c.label;
  const icon = (c.icon || c.id || '').toLowerCase();
  if (icon.includes('phone') || icon.includes('tel')) return '电话';
  if (icon.includes('mail')) return '邮箱';
  if (icon.includes('github')) return 'GitHub';
  if (icon.includes('wechat')) return '微信';
  if (icon.includes('leetcode')) return '力扣';
  if (icon.includes('zhihu')) return '知乎';
  if (icon.includes('global') || icon.includes('web')) return '主页';
  return '';
}

function generateMarkdownFromData(options = {}) {
  const { forExport = false } = options;
  const data = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData) || {};
  const b = data.basics || {};
  let md = `# ${b.name || '姓名'}\n\n`;

  if (b.tags && b.tags.length) {
    const tagTexts = b.tags
      .map(t => (typeof t === 'object' && t !== null) ? (t.text || '') : String(t || ''))
      .filter(Boolean);
    if (tagTexts.length) md += `**亮点标签**：${tagTexts.join(' ｜ ')}\n\n`;
  }
  if (b.contacts && b.contacts.length) {
    const contactParts = b.contacts
      .filter(c => (c.value || '').trim())
      .map(c => {
        if (forExport) {
          const lbl = _getContactExportLabel(c);
          return lbl ? `${lbl}：${c.value}` : c.value;
        }
        return `${c.icon || 'link'} ${c.value}`;
      });
    if (contactParts.length) md += contactParts.join(' ｜ ') + '\n\n';
  }
  if (b.summary) md += `> **个人总结**：${b.summary}\n\n`;

  (data.sections || []).forEach(sec => {
    if (sec.visible === false) return;
    md += `## ${sec.title}\n\n`;
    const isSkills = (sec.type || '').toLowerCase() === 'skills' || (sec.title || '').includes('技能');

    (sec.entries || []).forEach(entry => {
      if (isSkills) {
        const heading = entry.subtitle || entry.title || '核心技术';
        md += `### ${heading}\n\n`;
      } else {
        const parts = [];
        if (entry.title) parts.push(entry.title);
        if (entry.subtitle) parts.push(entry.subtitle);
        if (entry.date) parts.push(entry.date);
        if (parts.length) md += `### ${parts.join(' ｜ ')}\n\n`;
      }

      if (entry.tags && entry.tags.length) md += `*技术栈*：\`${entry.tags.join('`, `')}\`\n\n`;
      if (entry.bullets && entry.bullets.length) {
        entry.bullets.forEach(bul => {
          md += `- ${bul.text}\n`;
        });
        md += '\n';
      }
    });
  });
  return md;
}

function parseMarkdownToData(md) {
  const data = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData);
  if (!data) return;
  if (!data.basics) data.basics = {};

  const lines = (md || '').split('\n');
  const newSections = [];
  const existingSections = data.sections || [];
  const existingMap = new Map();
  existingSections.forEach(s => {
    if (s.title) existingMap.set(s.title, s);
    if (s.id) existingMap.set(s.id, s);
  });

  let currentSection = null;
  let currentEntry = null;
  let idCounter = 1;
  let sawTagsLine = false;
  let sawSummaryLine = false;

  function genId(prefix) {
    return `${prefix}-${Date.now()}-${idCounter++}`;
  }

  function isDateString(str) {
    if (!str) return false;
    return /(?:\d{4}|\d{2}\.\d{2}|至今|现在|Present|今)/i.test(str);
  }

  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('# ')) {
      data.basics.name = trimmed.replace('# ', '').trim();
    } else if (trimmed.startsWith('**亮点标签**：') || trimmed.startsWith('**亮点标签**:')) {
      sawTagsLine = true;
      const tagStr = trimmed.replace(/^\*\*亮点标签\*\*[：:]\s*/, '');
      const tags = tagStr.split(/[｜|]/).map(t => t.trim()).filter(Boolean);
      const existingTags = data.basics.tags || [];
      data.basics.tags = tags.map((t, idx) => {
        const matched = existingTags.find(et => (typeof et === 'object' ? et.text : et) === t) || existingTags[idx];
        if (matched && typeof matched === 'object') {
          return { ...matched, text: t };
        }
        return { text: t, icon: 'tag', variant: 'solid' };
      });
    } else if (trimmed.startsWith('> **个人简介**：') || trimmed.startsWith('> **个人简介**:') || trimmed.startsWith('> **个人总结**：') || trimmed.startsWith('> **个人总结**:')) {
      sawSummaryLine = true;
      data.basics.summary = trimmed.replace(/^>\s*\*\*个人(简介|总结)\*\*[：:]\s*/, '').trim();
    } else if (trimmed.startsWith('## ')) {
      const title = trimmed.replace('## ', '').trim();
      const existing = existingMap.get(title);
      currentSection = {
        id: existing?.id || genId('sec'),
        type: existing?.type || ((title.includes('技能') ? 'skills' : (title.includes('教育') ? 'education' : (title.includes('实习') || title.includes('工作') ? 'experience' : (title.includes('项目') ? 'projects' : 'custom'))))),
        title: title,
        visible: existing?.visible !== undefined ? existing.visible : true,
        style: existing?.style ? { ...existing.style } : {},
        entries: []
      };
      newSections.push(currentSection);
      currentEntry = null;
    } else if (trimmed.startsWith('### ')) {
      if (!currentSection) return;
      const headerContent = trimmed.replace('### ', '').trim();
      const isSkills = (currentSection.type || '').toLowerCase() === 'skills' || (currentSection.title || '').includes('技能');
      const existingEntries = existingMap.get(currentSection.title)?.entries || [];

      if (isSkills) {
        const matchEntry = existingEntries.find(e => e.subtitle === headerContent || e.title === headerContent);
        currentEntry = {
          id: matchEntry?.id || genId('entry'),
          title: '',
          subtitle: headerContent,
          date: matchEntry?.date || '',
          bullets: []
        };
        currentSection.entries.push(currentEntry);
      } else {
        const parts = headerContent.split(/[｜|]/).map(s => s.trim()).filter(Boolean);
        let entryTitle = '';
        let entrySubtitle = '';
        let entryDate = '';

        if (parts.length === 1) {
          entryTitle = parts[0];
        } else if (parts.length === 2) {
          if (isDateString(parts[1])) {
            entryTitle = parts[0];
            entryDate = parts[1];
          } else {
            entryTitle = parts[0];
            entrySubtitle = parts[1];
          }
        } else if (parts.length === 3) {
          if (isDateString(parts[2])) {
            entryTitle = parts[0];
            entrySubtitle = parts[1];
            entryDate = parts[2];
          } else {
            entryTitle = `${parts[0]} ｜ ${parts[1]}`;
            entrySubtitle = parts[2];
          }
        } else if (parts.length >= 4) {
          entryDate = parts[parts.length - 1];
          entrySubtitle = parts[parts.length - 2];
          entryTitle = parts.slice(0, parts.length - 2).join(' ｜ ');
        }

        const matchEntry = existingEntries.find(e => e.title && e.title === entryTitle) || null;

        let school = '';
        let major = '';
        let degree = entrySubtitle || '';
        let company = '';
        let department = '';
        let position = entrySubtitle || '';
        let project_name = entryTitle;
        let role = entrySubtitle || '';

        if (currentSection.type === 'education') {
          const tParts = entryTitle.split(/[｜|]/).map(s => s.trim());
          if (tParts.length > 1) {
            school = tParts[0] || '';
            major = tParts.slice(1).join(' ｜ ');
            degree = entrySubtitle || '';
          } else {
            school = tParts[0] || '';
            if (/(?:学士|硕士|博士|本科|专科|研究生|Honors|Master|Bachelor|PhD|Doctor)/i.test(entrySubtitle)) {
              degree = entrySubtitle;
              major = '';
            } else {
              major = entrySubtitle || '';
              degree = '';
            }
          }
          if (school && major) {
            entryTitle = `${school} ｜ ${major}`;
          }
        } else if (currentSection.type === 'experience') {
          const tParts = entryTitle.split(/[·•｜|]/).map(s => s.trim());
          company = tParts[0] || '';
          department = tParts.length > 1 ? tParts.slice(1).join(' · ') : '';
          position = entrySubtitle || '';
        } else if (currentSection.type === 'projects') {
          project_name = entryTitle || '';
          role = entrySubtitle || '';
        }

        currentEntry = {
          id: matchEntry?.id || genId('entry'),
          title: entryTitle,
          subtitle: entrySubtitle,
          date: entryDate,
          city: matchEntry?.city || '',
          school,
          major,
          degree,
          company,
          department,
          position,
          project_name,
          role,
          logo_url: matchEntry?.logo_url || '',
          icon_id: matchEntry?.icon_id || '',
          tags: [],
          bullets: []
        };
        currentSection.entries.push(currentEntry);
      }
    } else if (trimmed.startsWith('*技术栈*：') || trimmed.startsWith('*技术栈*:')) {
      if (currentEntry) {
        const rawTags = trimmed.replace(/^\*技术栈\*[：:]\s*/, '');
        const tags = Array.from(rawTags.matchAll(/`([^`]+)`/g)).map(m => m[1].trim());
        if (tags.length) {
          currentEntry.tags = tags;
        } else {
          currentEntry.tags = rawTags.split(/[,，;；]/).map(s => s.trim()).filter(Boolean);
        }
      }
    } else if (trimmed.startsWith('- ')) {
      const text = trimmed.replace('- ', '').trim();
      if (!currentEntry) {
        if (!currentSection) {
          currentSection = {
            id: genId('sec'),
            type: 'custom',
            title: '经历要点',
            visible: true,
            style: {},
            entries: []
          };
          newSections.push(currentSection);
        }
        currentEntry = {
          id: genId('entry'),
          title: '',
          subtitle: (currentSection.type === 'skills' ? '技能清单' : ''),
          date: '',
          bullets: []
        };
        currentSection.entries.push(currentEntry);
      }
      currentEntry.bullets.push({ id: genId('b'), text: text });
    } else if (!currentSection && (trimmed.includes(' ｜ ') || trimmed.includes('|') || trimmed.includes('@') || /[\d\-\+\s]{7,}/.test(trimmed))) {
      const cleanLine = trimmed.replace(/^>\s*/, '');
      const rawItems = cleanLine.split(/[｜|]/).map(s => s.trim()).filter(Boolean);
      const parsedContacts = [];
      const existingContacts = data.basics.contacts || [];

      rawItems.forEach((c, cIdx) => {
        let icon = '';
        let val = c.trim();

        // 1. 先剥离行首可能存在的开源图标 ID 前缀（如 ip_phone_line / github_line / ad_global_line）或中文标签前缀（如 电话：、邮箱：、GitHub：）
        const zhPrefix = val.match(/^(电话|手机|邮箱|微信|GitHub|主页|博客|力扣|知乎)[：:]\s*(.+)$/i);
        if (zhPrefix) {
          val = zhPrefix[2].trim();
        }
        const spaceIdx = val.indexOf(' ');
        if (spaceIdx > 0) {
          const head = val.slice(0, spaceIdx).trim();
          const rest = val.slice(spaceIdx + 1).trim();
          if (rest && /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(head) && !head.includes('.') && !head.includes('@') && !/^https?:/i.test(head)) {
            icon = head;
            val = rest;
          }
        }

        // 2. 基于纯净值识别类型并同步基础字段
        if (val.includes('@')) {
          const m = val.match(/[\w.-]+@[\w.-]+\.\w+/);
          if (m) val = m[0];
          icon = icon || 'mail';
          data.basics.email = val;
        } else if (val.toLowerCase().includes('github.com') || /^(?:github|gh)[:：]/i.test(val)) {
          val = val.replace(/^(?:github|gh)[:：\s]*/i, '').trim() || val;
          icon = icon || 'github';
        } else if (/^https?:\/\//i.test(val)) {
          icon = icon || 'globe';
        } else if (/^[+\d\s\-()]{7,20}$/.test(val) && !/[a-zA-Z/.]/.test(val)) {
          icon = icon || 'phone';
          data.basics.phone = val;
        }

        const matched = existingContacts.find(ec => ec.value === val) || existingContacts[cIdx];
        parsedContacts.push({
          id: matched?.id || genId('c'),
          icon: icon || matched?.icon || 'link',
          label: matched?.label || '',
          value: val
        });
      });

      if (parsedContacts.length) {
        data.basics.contacts = parsedContacts;
      }
    }
  });

  if (!sawTagsLine) data.basics.tags = [];
  if (!sawSummaryLine) data.basics.summary = '';

  if (newSections.length > 0) {
    const parsedTitles = new Set(newSections.map(s => s.title));
    const hiddenPreserved = existingSections.filter(s => s.visible === false && !parsedTitles.has(s.title));
    data.sections = [...newSections, ...hiddenPreserved];
  }

  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(false);
  } else {
    if (typeof recordHistory === 'function') recordHistory(false);
    if (typeof renderCanvas === 'function') renderCanvas();
    if (typeof updateFillRadar === 'function') updateFillRadar();
    if (typeof saveData === 'function') saveData();
  }
  return data;
}

// 暴露至全局
window.switchEditorTab = switchEditorTab;
window.generateMarkdownFromData = generateMarkdownFromData;
window.parseMarkdownToData = parseMarkdownToData;
