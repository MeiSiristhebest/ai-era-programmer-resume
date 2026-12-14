/**
 * 简历工作台 — 编辑器业务操作引擎 (Editor Actions Subsystem)
 * 职责：
 * 1. 负责模块 (Section)、经历条目 (Entry)、打点 (Bullet) 的增删改查、排序与拖拽；
 * 2. 负责联系方式 (Contacts) 与微标/标签 (Badges) 的动态定制与快捷预设；
 * 3. 负责模块专属样式条 (Section Style Bar) 与富文本排版交互。
 */

// ===== 模块管理与排序 =====
function enableExistingSection(idx) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.sections?.[idx]) return;
  data.sections[idx].visible = true;
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
  if (typeof scrollToModule === 'function') scrollToModule(`card-sec-${data.sections[idx]?.id || idx}`);
  if (typeof showToast === 'function') showToast('模块已启用');
}

function quickEnableCandidate(type, title) {
  addNewSection(type, title);
}

function setupModuleDrag() {
  const modulesList = document.getElementById('modulesList');
  if (!modulesList) return;

  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.sections) return;

  let draggedIdx = null;
  modulesList.querySelectorAll('.module-card[draggable]').forEach(card => {
    card.addEventListener('dragstart', () => {
      draggedIdx = Number(card.dataset.index);
      card.style.opacity = '0.4';
    });
    card.addEventListener('dragend', () => {
      card.style.opacity = '1';
      draggedIdx = null;
    });
    card.addEventListener('dragover', (e) => e.preventDefault());
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      const targetIdx = Number(card.dataset.index);
      if (draggedIdx !== null && draggedIdx !== targetIdx) {
        const [moved] = data.sections.splice(draggedIdx, 1);
        data.sections.splice(targetIdx, 0, moved);
        if (window.ResumeStore) {
          window.ResumeStore.notifyChange(true);
        } else {
          recordHistory(true);
          if (typeof renderAll === 'function') renderAll();
          saveData();
        }
      }
    });
  });
}

function addNewSection(type, title) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data) return;
  if (!data.sections) data.sections = [];
  const newSec = {
    id: 'sec-' + Date.now(),
    type: type,
    title: title,
    visible: true,
    entries: [
      {
        id: 'entry-' + Date.now(),
        title: '',
        subtitle: '',
        date: '',
        bullets: [
          { id: 'b-' + Date.now(), text: '' }
        ]
      }
    ]
  };
  data.sections.push(newSec);
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
  if (typeof showToast === 'function') showToast(`已添加模块：${title}`);
}

function moveSection(si, delta) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.sections) return;
  const target = si + delta;
  if (target < 0 || target >= data.sections.length) return;
  const [moved] = data.sections.splice(si, 1);
  data.sections.splice(target, 0, moved);
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function removeSection(si) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.sections?.[si]) return;
  const title = data.sections[si].title || '模块';
  const doHide = () => {
    data.sections[si].visible = false;
    if (window.ResumeStore) {
      window.ResumeStore.notifyChange(true);
    } else {
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
    }
    if (typeof showToast === 'function') showToast(`已隐藏「${title}」（Ctrl+Z 可撤销）`);
  };

  if (typeof showConfirmModal === 'function') {
    showConfirmModal({
      title: '隐藏模块',
      message: `确定要隐藏「${title}」吗？可在左侧模块管理重新启用。`,
      confirmText: '确认隐藏',
      isDanger: false,
      onConfirm: doHide
    });
  } else if (confirm(`确定要隐藏「${title}」吗？可在左侧模块管理重新启用。`)) {
    doHide();
  }
}

// ===== 经历条目 CRUD =====
function _resolveSecIdx(si, data) {
  if (typeof si === 'number') return si;
  if (!data?.sections) return -1;
  return data.sections.findIndex(s => s.id === si || s.name === si || s.title === si);
}

function addEntryToSection(si) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  si = _resolveSecIdx(si, data);
  if (!data?.sections?.[si]) return;
  if (!data.sections[si].entries) data.sections[si].entries = [];
  const newEntry = {
    id: 'entry-' + Date.now(),
    title: '',
    subtitle: '',
    date: '',
    bullets: [{ id: 'b-' + Date.now(), text: '' }]
  };
  data.sections[si].entries.push(newEntry);
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function duplicateEntry(si, ei) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  si = _resolveSecIdx(si, data);
  if (!data?.sections?.[si]?.entries?.[ei]) return;
  const clone = JSON.parse(JSON.stringify(data.sections[si].entries[ei]));
  clone.id = 'entry-' + Date.now();
  data.sections[si].entries.splice(ei + 1, 0, clone);
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
  if (typeof showToast === 'function') showToast('已复制条目');
}

function deleteEntry(si, ei, force = false) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  si = _resolveSecIdx(si, data);
  if (!data?.sections?.[si]?.entries?.[ei]) return;
  const title = data.sections[si].entries[ei].title || '条目';
  const doDelete = () => {
    data.sections[si].entries.splice(ei, 1);
    if (window.ResumeStore) {
      window.ResumeStore.notifyChange(true);
    } else {
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
    }
    if (typeof showToast === 'function') showToast(`已删除「${title}」（Ctrl+Z 可撤销）`);
  };

  if (force || window.__SKIP_CONFIRM__) {
    doDelete();
    return;
  }

  if (typeof showConfirmModal === 'function') {
    showConfirmModal({
      title: '删除经历条目',
      message: `确定要删除「${title}」吗？删除后可在历史记录中撤销。`,
      confirmText: '确认删除',
      isDanger: true,
      onConfirm: doDelete
    });
  } else if (confirm(`确定要删除「${title}」吗？`)) {
    doDelete();
  }
}

// ===== Bullet 点 CRUD =====
function addBullet(si, ei) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  si = _resolveSecIdx(si, data);
  if (!data?.sections?.[si]?.entries?.[ei]) return;
  if (!data.sections[si].entries[ei].bullets) {
    data.sections[si].entries[ei].bullets = [];
  }
  data.sections[si].entries[ei].bullets.push({ id: 'b-' + Date.now(), text: '' });
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function moveBullet(si, ei, bi, delta) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  si = _resolveSecIdx(si, data);
  const bullets = data?.sections?.[si]?.entries?.[ei]?.bullets;
  if (!bullets) return;
  const targetIndex = bi + delta;
  if (targetIndex < 0 || targetIndex >= bullets.length) return;
  const temp = bullets[bi];
  bullets[bi] = bullets[targetIndex];
  bullets[targetIndex] = temp;
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function deleteBullet(si, ei, bi) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  si = _resolveSecIdx(si, data);
  if (!data?.sections?.[si]?.entries?.[ei]?.bullets) return;
  data.sections[si].entries[ei].bullets.splice(bi, 1);
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
  if (typeof showToast === 'function') showToast('已删除要点（Ctrl+Z 可撤销）');
}

// ===== 标题与副标题联动同步 =====
function syncEducationTitle(si, ei) {
  const entry = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData)?.sections?.[si]?.entries?.[ei];
  if (!entry) return;
  if (!entry.school && entry.title) {
    const parts = entry.title.split(/[｜|]/).map(s => s.trim());
    entry.school = parts[0] || '';
    if (!entry.major && parts[1]) entry.major = parts[1];
  }
  const school = entry.school || '';
  const major = entry.major || '';
  entry.title = major ? `${school} ｜ ${major}` : school;
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function syncEducationSubtitle(si, ei) {
  const entry = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData)?.sections?.[si]?.entries?.[ei];
  if (!entry) return;
  entry.subtitle = entry.degree || '';
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function syncExperienceTitle(si, ei) {
  const entry = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData)?.sections?.[si]?.entries?.[ei];
  if (!entry) return;
  if (!entry.company && entry.title) {
    const parts = entry.title.split(/[·•｜|]/).map(s => s.trim());
    entry.company = parts[0] || '';
    if (!entry.department && parts[1]) entry.department = parts[1];
  }
  const company = entry.company || '';
  const dept = entry.department || '';
  entry.title = dept ? `${company} · ${dept}` : company;
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function syncExperienceSubtitle(si, ei) {
  const entry = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData)?.sections?.[si]?.entries?.[ei];
  if (!entry) return;
  entry.subtitle = entry.position || '';
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function syncProjectTitle(si, ei) {
  const entry = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData)?.sections?.[si]?.entries?.[ei];
  if (!entry) return;
  entry.title = entry.project_name || '';
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function syncProjectSubtitle(si, ei) {
  const entry = (window.ResumeStore ? window.ResumeStore.getData() : window.resumeData)?.sections?.[si]?.entries?.[ei];
  if (!entry) return;
  entry.subtitle = entry.role || '';
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

// ===== 联系方式管理 =====
function renderContactsEditorList(contacts) {
  if (!contacts || !contacts.length) return '';

  return contacts.map((c, idx) => {
    const ci = (c.originalIndex !== undefined) ? c.originalIndex : idx;
    const iconName = c.icon || c.id || 'link';
    const iconSvg = (typeof getContactIconSvg === 'function') ? getContactIconSvg(iconName) : (UI_ICONS[iconName] || UI_ICONS.link);

    return `
      <div class="contact-edit-item" data-contact-index="${ci}" style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
        <button type="button" class="badge-icon-trigger" title="选择图标" data-icon="${esc(iconName)}" onclick="openLucidePicker('contact', ${ci}, this.dataset.icon)" style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;border:1.5px solid var(--border);border-radius:6px;background:#ffffff;cursor:pointer;flex-shrink:0;color:var(--brand);transition:all 0.15s ease;">
          ${iconSvg}
        </button>
        <input class="form-input contact-val-input" style="flex:1;height:28px;font-size:12px;padding:2px 8px;"
          value="${esc(c.value || '')}" placeholder="电话 / 邮箱 / 链接"
          oninput="updateContactValue(${ci}, this.value)">
        <div style="display:flex;gap:2px;flex-shrink:0;">
          <button type="button" class="btn btn-ghost btn-sm" style="width:20px;height:26px;padding:0;color:var(--text-muted);" onclick="moveContact(${idx}, -1)" title="上移">${UI_ICONS.chevronUp}</button>
          <button type="button" class="btn btn-ghost btn-sm" style="width:20px;height:26px;padding:0;color:var(--text-muted);" onclick="moveContact(${idx}, 1)" title="下移">${UI_ICONS.chevronDown}</button>
          <button type="button" class="btn btn-ghost btn-sm" style="width:20px;height:26px;padding:0;color:var(--danger);" onclick="deleteContact(${ci})" title="删除">${UI_ICONS.trash}</button>
        </div>
      </div>
    `;
  }).join('');
}

function updateContactValue(ci, val) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.basics?.contacts?.[ci]) return;
  const item = data.basics.contacts[ci];
  item.value = val;
  const icon = (item.icon || item.id || '').toLowerCase();
  if (icon.includes('phone') || item.id === 'phone' || /^[1][3-9]\d{9}$/.test(val.replace(/[-\s]/g, ''))) {
    data.basics.phone = val;
    const phoneInput = document.getElementById('basicPhoneInput');
    if (phoneInput && phoneInput.value !== val) phoneInput.value = val;
  } else if (icon.includes('mail') || item.id === 'email' || val.includes('@')) {
    data.basics.email = val;
    const emailInput = document.getElementById('basicEmailInput');
    if (emailInput && emailInput.value !== val) emailInput.value = val;
  }
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function addContactItem() {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data) return;
  if (!data.basics) data.basics = {};
  if (!data.basics.contacts) data.basics.contacts = [];
  data.basics.contacts.push({
    id: 'c-' + Date.now(),
    icon: 'link',
    value: ''
  });
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function addContactPreset(icon, defaultValue) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data) return;
  if (!data.basics) data.basics = {};
  if (!data.basics.contacts) data.basics.contacts = [];
  data.basics.contacts.push({
    id: 'c-' + Date.now(),
    icon: icon || 'link',
    value: defaultValue || ''
  });
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
  if (typeof showToast === 'function') showToast(`已添加联系项`);
}

function moveContact(visibleIdx, dir) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  const list = data?.basics?.contacts;
  if (!list) return;

  let skippedPhone = false;
  let skippedEmail = false;
  const otherIndices = [];
  list.forEach((c, idx) => {
    const icon = (c.icon || c.label || c.id || '').toLowerCase();
    const val = c.value || '';
    if (!skippedPhone && (icon.includes('phone') || icon.includes('tel') || icon.includes('电话') || /^[1][3-9]\d{9}$/.test(val.replace(/[-\s]/g, '')))) {
      skippedPhone = true;
      return;
    }
    if (!skippedEmail && (icon.includes('mail') || icon.includes('email') || icon.includes('邮箱') || val.includes('@'))) {
      skippedEmail = true;
      return;
    }
    otherIndices.push(idx);
  });

  const targetVisibleIdx = visibleIdx + dir;
  if (targetVisibleIdx < 0 || targetVisibleIdx >= otherIndices.length) return;

  const realIdxA = otherIndices[visibleIdx];
  const realIdxB = otherIndices[targetVisibleIdx];
  [list[realIdxA], list[realIdxB]] = [list[realIdxB], list[realIdxA]];

  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function deleteContact(ci) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.basics?.contacts?.[ci]) return;
  const item = data.basics.contacts[ci];
  const label = item?.value || '此项';
  const doDelete = () => {
    const icon = (item?.icon || item?.id || '').toLowerCase();
    if (icon.includes('phone') || item?.id === 'phone' || item?.value === data.basics.phone) {
      data.basics.phone = '';
      const phoneInput = document.getElementById('basicPhoneInput');
      if (phoneInput) phoneInput.value = '';
    }
    if (icon.includes('mail') || item?.id === 'email' || item?.value === data.basics.email) {
      data.basics.email = '';
      const emailInput = document.getElementById('basicEmailInput');
      if (emailInput) emailInput.value = '';
    }
    data.basics.contacts.splice(ci, 1);
    if (window.ResumeStore) {
      window.ResumeStore.notifyChange(true);
    } else {
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
    }
    if (typeof showToast === 'function') showToast('已删除联系方式');
  };

  if (typeof showConfirmModal === 'function') {
    showConfirmModal({
      title: '删除联系方式',
      message: `确定要删除联系方式「${label}」吗？`,
      confirmText: '确认删除',
      isDanger: true,
      onConfirm: doDelete
    });
  } else if (confirm(`确定要删除联系方式「${label}」吗？`)) {
    doDelete();
  }
}

function addBasicCustomField(icon, label) {
  if (icon === 'city') {
    const el = document.getElementById('basicCityInput');
    if (el) {
      el.focus();
      return;
    }
  }
  addContactPreset(icon, '');
}

// ===== 微标 (Badges) 管理系统 =====
function renderBadgesEditorList(tags) {
  if (!tags || !tags.length) return '';

  return tags.map((t, ti) => {
    let text = typeof t === 'object' && t !== null ? (t.text || '') : String(t || '');
    let iconName = typeof t === 'object' && t !== null ? (t.icon || '') : '';
    let variant = typeof t === 'object' && t !== null ? (t.variant || 'solid') : 'solid';
    const iconSvg = (typeof getBadgeIconSvg === 'function') ? getBadgeIconSvg(iconName, text) : '';

    return `
      <div class="badge-edit-item" data-badge-index="${ti}">
        <button type="button" class="badge-icon-trigger" title="选择图标" data-icon="${esc(iconName)}" onclick="openLucidePicker('badge', ${ti}, this.dataset.icon)">
          ${iconSvg || UI_ICONS.tag}
        </button>
        <input class="form-input badge-text-input" style="flex:1;height:28px;font-size:11.5px;padding:2px 8px;"
          value="${esc(text)}" placeholder="标签内容"
          oninput="updateBadgeText(${ti}, this.value)">
        <select class="badge-variant-select" onchange="updateBadgeVariant(${ti}, this.value)">
          <option value="solid" ${variant === 'solid' ? 'selected' : ''}>浅底</option>
          <option value="outline" ${variant === 'outline' ? 'selected' : ''}>线框</option>
          <option value="plain" ${variant === 'plain' ? 'selected' : ''}>素面</option>
          <option value="accent" ${variant === 'accent' ? 'selected' : ''}>高光</option>
        </select>
        <div style="display:flex;gap:2px;">
          <button type="button" class="btn btn-ghost btn-sm" style="width:20px;height:26px;padding:0;color:var(--text-muted);" onclick="moveBadge(${ti}, -1)" title="上移">${UI_ICONS.chevronUp}</button>
          <button type="button" class="btn btn-ghost btn-sm" style="width:20px;height:26px;padding:0;color:var(--text-muted);" onclick="moveBadge(${ti}, 1)" title="下移">${UI_ICONS.chevronDown}</button>
          <button type="button" class="btn btn-ghost btn-sm" style="width:20px;height:26px;padding:0;color:var(--danger);" onclick="deleteBadge(${ti})" title="删除">${UI_ICONS.trash}</button>
        </div>
      </div>
    `;
  }).join('');
}

function addBadgeItem() {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data) return;
  if (!data.basics) data.basics = {};
  if (!data.basics.tags) data.basics.tags = [];
  data.basics.tags.push({ text: '', icon: 'tag', variant: 'solid' });
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function addBadgePreset(text, icon, variant) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data) return;
  if (!data.basics) data.basics = {};
  if (!data.basics.tags) data.basics.tags = [];
  data.basics.tags.push({ text: text, icon: icon || 'tag', variant: variant || 'solid' });
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
  if (typeof showToast === 'function') showToast(`已添加标志：${text}`);
}

function updateBadgeText(ti, val) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.basics?.tags) return;
  const current = data.basics.tags[ti];
  if (typeof current === 'object' && current !== null) {
    current.text = val;
  } else {
    data.basics.tags[ti] = { text: val, icon: 'tag', variant: 'solid' };
  }
  if (typeof recordHistory === 'function') recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function updateBadgeVariant(ti, variant) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.basics?.tags) return;
  const current = data.basics.tags[ti];
  if (typeof current === 'object' && current !== null) {
    current.variant = variant;
  } else {
    data.basics.tags[ti] = { text: String(current || ''), icon: 'tag', variant: variant };
  }
  if (typeof recordHistory === 'function') recordHistory(true);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function moveBadge(ti, dir) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  const tags = data?.basics?.tags;
  if (!tags) return;
  const target = ti + dir;
  if (target < 0 || target >= tags.length) return;
  const temp = tags[ti];
  tags[ti] = tags[target];
  tags[target] = temp;
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
}

function deleteBadge(ti) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.basics?.tags) return;
  const item = data.basics.tags[ti];
  const text = (typeof item === 'object' && item !== null) ? item.text : item;
  const doDelete = () => {
    data.basics.tags.splice(ti, 1);
    if (window.ResumeStore) {
      window.ResumeStore.notifyChange(true);
    } else {
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
    }
    if (typeof showToast === 'function') showToast('已删除标签');
  };

  if (typeof showConfirmModal === 'function') {
    showConfirmModal({
      title: '删除亮点标签',
      message: `确定要删除亮点标签「${text || '此项'}」吗？`,
      confirmText: '确认删除',
      isDanger: true,
      onConfirm: doDelete
    });
  } else if (confirm(`确定要删除亮点标签「${text || '此项'}」吗？`)) {
    doDelete();
  }
}

function escAttr(s) {
  if (!s) return '';
  return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// 快速预设药丸区
function renderContactQuickPills() {
  const presets = (typeof getCustomContactPresets === 'function') ? getCustomContactPresets() : [];
  return `
    <div class="custom-pills-row" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
      ${presets.map((p, idx) => `
        <span class="custom-preset-pill" onclick="addContactPreset('${escAttr(p.icon || 'link')}', '')" style="display:inline-flex;align-items:center;gap:4px;background:#f1f5f9;border:1px solid #cbd5e1;padding:2px 8px;border-radius:12px;font-size:11px;color:var(--text-primary);cursor:pointer;transition:all 0.15s ease;">
          <span>+ ${esc(p.label || '字段')}</span>
          <span class="pill-del-btn" onclick="event.stopPropagation();removeCustomContactPreset(${idx})" title="删除此快捷预设" style="color:#94a3b8;font-size:12px;line-height:1;margin-left:2px;cursor:pointer;">&times;</span>
        </span>
      `).join('')}
      <button type="button" class="btn btn-ghost btn-sm" style="height:20px;padding:0 6px;font-size:11px;border:1px dashed var(--border);border-radius:12px;" onclick="addCustomContactPresetPrompt()">+ 自定义</button>
    </div>
  `;
}

function addCustomContactPresetPrompt() {
  if (typeof showPromptModal === 'function') {
    showPromptModal({
      title: '新增自定义联系方式',
      message: '请输入新联系项名称（如：小红书、微信号、知乎等）：',
      placeholder: '小红书 / 微信 / 个人主页',
      onConfirm: (label) => {
        if (!label || !label.trim()) return;
        const presets = (typeof getCustomContactPresets === 'function') ? getCustomContactPresets() : [];
        presets.push({ label: label.trim(), icon: 'link' });
        if (typeof saveCustomContactPresets === 'function') saveCustomContactPresets(presets);
        if (typeof renderFormView === 'function') renderFormView();
      }
    });
    return;
  }
  const label = prompt('请输入新联系项名称（如：小红书、微信、博客等）：');
  if (!label || !label.trim()) return;
  const presets = (typeof getCustomContactPresets === 'function') ? getCustomContactPresets() : [];
  presets.push({ label: label.trim(), icon: 'link' });
  if (typeof saveCustomContactPresets === 'function') saveCustomContactPresets(presets);
  if (typeof renderFormView === 'function') renderFormView();
}

function removeCustomContactPreset(idx) {
  const presets = (typeof getCustomContactPresets === 'function') ? getCustomContactPresets() : [];
  presets.splice(idx, 1);
  if (typeof saveCustomContactPresets === 'function') saveCustomContactPresets(presets);
  if (typeof renderFormView === 'function') renderFormView();
}

function renderBadgeQuickPills() {
  const presets = (typeof getCustomBadgePresets === 'function') ? getCustomBadgePresets() : [];
  return `
    <div class="custom-pills-row" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;">
      <span style="font-size:11px;color:var(--text-muted);font-weight:600;">推荐预设:</span>
      ${presets.map((p, idx) => `
        <button type="button" class="btn btn-ghost btn-sm preset-pill-btn" onclick="addBadgePreset('${escAttr(p.text || '')}', '${escAttr(p.icon || 'tag')}', '${escAttr(p.style || 'solid')}')" title="点击添加「${escAttr(p.text || '')}」" style="height:22px;padding:0 8px;font-size:11px;border:1px dashed var(--border);border-radius:12px;background:#f8fafc;color:var(--text-secondary);cursor:pointer;transition:all 0.15s ease;">
          <span>+ ${esc(p.label || p.text || '亮点')}</span>
        </button>
      `).join('')}
      <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 6px;font-size:11px;border:1px dashed var(--border);border-radius:12px;color:var(--brand);" onclick="addCustomBadgePresetPrompt()">+ 自定义</button>
    </div>
  `;
}

function addCustomBadgePresetPrompt() {
  if (typeof showPromptModal === 'function') {
    showPromptModal({
      title: '新增自定义亮点标签',
      message: '请输入亮点标签文案（如：获得国家奖学金、前大厂核心骨干等）：',
      placeholder: '例如：连续两年国家奖学金（专业第 1）',
      onConfirm: (text) => {
        if (!text || !text.trim()) return;
        const presets = (typeof getCustomBadgePresets === 'function') ? getCustomBadgePresets() : [];
        presets.push({ text: text.trim(), label: text.trim(), icon: 'tag', style: 'solid' });
        if (typeof saveCustomBadgePresets === 'function') saveCustomBadgePresets(presets);
        if (typeof renderFormView === 'function') renderFormView();
      }
    });
    return;
  }
  const text = prompt('请输入亮点标签文案（如：获得国家奖学金、前大厂核心骨干等）：');
  if (!text || !text.trim()) return;
  const label = prompt('请输入标签显示短标题（可选，默认与文案相同）：') || text;
  const presets = (typeof getCustomBadgePresets === 'function') ? getCustomBadgePresets() : [];
  presets.push({ text: text.trim(), label: label.trim(), icon: 'tag', style: 'solid' });
  if (typeof saveCustomBadgePresets === 'function') saveCustomBadgePresets(presets);
  if (typeof renderFormView === 'function') renderFormView();
}

function removeCustomBadgePreset(idx) {
  const presets = (typeof getCustomBadgePresets === 'function') ? getCustomBadgePresets() : [];
  presets.splice(idx, 1);
  if (typeof saveCustomBadgePresets === 'function') saveCustomBadgePresets(presets);
  if (typeof renderFormView === 'function') renderFormView();
}

// ===== 模块样式条与排版微调 =====
window.openSectionStyleIds = window.openSectionStyleIds || new Set();
var openSectionStyleIds = window.openSectionStyleIds;

function toggleSectionStyleBar(cardId) {
  if (openSectionStyleIds.has(cardId)) {
    openSectionStyleIds.delete(cardId);
  } else {
    openSectionStyleIds.add(cardId);
    if (typeof collapsedCardIds !== 'undefined' && collapsedCardIds.has(cardId)) {
      collapsedCardIds.delete(cardId);
    }
  }
  if (typeof renderFormView === 'function') renderFormView();
}

function renderSectionStyleBar(sec, si) {
  const s = sec.style || {};
  return `
    <div class="sec-style-bar" onclick="event.stopPropagation()">
      <div class="sec-style-field">
        <label>字体</label>
        <select onchange="updateSectionStyle(${si}, 'font_family', this.value)">
          <option value="" ${!s.font_family ? 'selected' : ''}>继承全局</option>
          <option value="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', sans-serif" ${s.font_family?.includes('BlinkMac') ? 'selected' : ''}>标准黑体</option>
          <option value="'MiSans', -apple-system, sans-serif" ${s.font_family?.includes('MiSans') ? 'selected' : ''}>小米 MiSans</option>
          <option value="'HarmonyOS Sans SC', sans-serif" ${s.font_family?.includes('HarmonyOS') ? 'selected' : ''}>鸿蒙 HarmonyOS</option>
          <option value="'Noto Sans SC', sans-serif" ${s.font_family?.includes('Noto Sans') ? 'selected' : ''}>思源黑体</option>
          <option value="'JetBrains Mono', monospace" ${s.font_family?.includes('JetBrains') ? 'selected' : ''}>JetBrains Mono</option>
          <option value="'Fira Code', monospace" ${s.font_family?.includes('Fira Code') ? 'selected' : ''}>Fira Code</option>
          <option value="'Noto Serif SC', serif" ${s.font_family?.includes('Noto Serif') ? 'selected' : ''}>思源宋体</option>
          <option value="'Songti SC', 'SimSun', serif" ${s.font_family?.includes('Songti') ? 'selected' : ''}>雅宋体</option>
        </select>
      </div>
      <div class="sec-style-field">
        <label>颜色</label>
        <input type="color" value="${s.title_color || '#1e40af'}" onchange="updateSectionStyle(${si}, 'title_color', this.value)" title="选择标题颜色">
      </div>
      <div class="sec-style-field">
        <label>分割线</label>
        <select onchange="updateSectionStyle(${si}, 'divider_style', this.value)">
          <option value="" ${!s.divider_style ? 'selected' : ''}>继承全局</option>
          <option value="solid" ${s.divider_style === 'solid' ? 'selected' : ''}>经典实线</option>
          <option value="dashed" ${s.divider_style === 'dashed' ? 'selected' : ''}>虚线分割</option>
          <option value="dotted" ${s.divider_style === 'dotted' ? 'selected' : ''}>点状分割</option>
          <option value="gradient" ${s.divider_style === 'gradient' ? 'selected' : ''}>渐变线</option>
          <option value="double" ${s.divider_style === 'double' ? 'selected' : ''}>双实线</option>
          <option value="none" ${s.divider_style === 'none' ? 'selected' : ''}>隐藏</option>
        </select>
      </div>
      <div class="sec-style-field">
        <label>前缀标</label>
        <select onchange="updateSectionStyle(${si}, 'title_prefix', this.value)">
          <option value="" ${!s.title_prefix ? 'selected' : ''}>继承全局</option>
          <option value="bar" ${s.title_prefix === 'bar' ? 'selected' : ''}>竖条</option>
          <option value="dot" ${s.title_prefix === 'dot' ? 'selected' : ''}>圆点</option>
          <option value="square" ${s.title_prefix === 'square' ? 'selected' : ''}>方块</option>
          <option value="none" ${s.title_prefix === 'none' ? 'selected' : ''}>无前缀</option>
        </select>
      </div>
      <div class="sec-style-field">
        <label>要点符</label>
        <select onchange="updateSectionStyle(${si}, 'bullet_style', this.value)">
          <option value="" ${!s.bullet_style ? 'selected' : ''}>继承全局</option>
          <option value="disc" ${s.bullet_style === 'disc' ? 'selected' : ''}>实心圆点</option>
          <option value="dash" ${s.bullet_style === 'dash' ? 'selected' : ''}>短破折号</option>
          <option value="circle" ${s.bullet_style === 'circle' ? 'selected' : ''}>空心圆</option>
          <option value="square" ${s.bullet_style === 'square' ? 'selected' : ''}>方块</option>
          <option value="none" ${s.bullet_style === 'none' ? 'selected' : ''}>无符号</option>
        </select>
      </div>
    </div>
  `;
}

function updateSectionStyle(si, key, val) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data?.sections?.[si]) return;
  if (!data.sections[si].style) data.sections[si].style = {};
  if (val) {
    data.sections[si].style[key] = val;
  } else {
    delete data.sections[si].style[key];
  }
  if (typeof recordHistory === 'function') recordHistory(true);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof saveData === 'function') saveData();
}

function applyFormatting(targetOrFormat, beforeOrEvent, after) {
  if (typeof beforeOrEvent === 'string' && typeof after === 'string') {
    // 签名 1: applyFormatting(targetId, '**', '**')
    wrapSelection(targetOrFormat, beforeOrEvent, after);
    return;
  }
  // 签名 2: applyFormatting('bold', event)
  if (beforeOrEvent && typeof beforeOrEvent.preventDefault === 'function') {
    beforeOrEvent.preventDefault();
  }
  const activeEl = document.activeElement;
  if (!activeEl || (!activeEl.classList.contains('bullet-textarea') && activeEl.id !== 'basics-summary-textarea')) {
    if (typeof showToast === 'function') showToast('请先点击聚焦要编辑的输入框');
    return;
  }
  if (targetOrFormat === 'bold') wrapSelection(activeEl, '**', '**');
  else if (targetOrFormat === 'italic') wrapSelection(activeEl, '*', '*');
  else if (targetOrFormat === 'code') wrapSelection(activeEl, '`', '`');
  else if (targetOrFormat === 'bracket' || targetOrFormat === 'brackets') wrapSelection(activeEl, '【', '】');
}

function wrapSelection(target, before, after) {
  let el = typeof target === 'string' ? document.getElementById(target) : target;
  if (!el && document.activeElement && (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT')) {
    el = document.activeElement;
  }
  if (!el || typeof el.value !== 'string') return;

  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const text = el.value;
  const selected = text.substring(start, end);
  const replacement = before + (selected || '文本') + after;
  el.value = text.substring(0, start) + replacement + text.substring(end);
  el.selectionStart = start + before.length;
  el.selectionEnd = el.selectionStart + (selected || '文本').length;
  el.focus();
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

// ── 头像控制 ──
function setAvatarPosition(val) {
  const data = window.ResumeStore ? window.ResumeStore.getData() : window.resumeData;
  if (!data) return;
  if (!data.basics) data.basics = {};
  if (val === 'none') {
    data.basics.show_avatar = false;
  } else {
    data.basics.show_avatar = true;
    data.basics.avatar_position = val;
  }
  if (window.ResumeStore) {
    window.ResumeStore.notifyChange(true);
  } else {
    recordHistory(true);
    if (typeof renderAll === 'function') renderAll();
    saveData();
  }
  if (typeof showToast === 'function') {
    showToast(val === 'none' ? '已隐藏照片（全宽排版）' : `照片已切换为${val === 'right' ? '居右' : '居左'}`);
  }
}

// 导出至全局 window
window.enableExistingSection = enableExistingSection;
window.quickEnableCandidate = quickEnableCandidate;
window.setupModuleDrag = setupModuleDrag;
window.addNewSection = addNewSection;
window.moveSection = moveSection;
window.removeSection = removeSection;
window.addEntryToSection = addEntryToSection;
window.duplicateEntry = duplicateEntry;
window.deleteEntry = deleteEntry;
window.addBullet = addBullet;
window.moveBullet = moveBullet;
window.deleteBullet = deleteBullet;
window.syncEducationTitle = syncEducationTitle;
window.syncEducationSubtitle = syncEducationSubtitle;
window.syncExperienceTitle = syncExperienceTitle;
window.syncExperienceSubtitle = syncExperienceSubtitle;
window.syncProjectTitle = syncProjectTitle;
window.syncProjectSubtitle = syncProjectSubtitle;
window.renderContactsEditorList = renderContactsEditorList;
window.updateContactValue = updateContactValue;
window.addContactItem = addContactItem;
window.addContactPreset = addContactPreset;
window.moveContact = moveContact;
window.deleteContact = deleteContact;
window.addBasicCustomField = addBasicCustomField;
window.renderBadgesEditorList = renderBadgesEditorList;
window.addBadgeItem = addBadgeItem;
window.addBadgePreset = addBadgePreset;
window.updateBadgeText = updateBadgeText;
window.updateBadgeVariant = updateBadgeVariant;
window.cycleBadgeIcon = function(index) {
  if (typeof openLucidePicker === 'function') {
    openLucidePicker('badge', index);
  }
};
window.moveBadge = moveBadge;
window.deleteBadge = deleteBadge;
window.renderContactQuickPills = renderContactQuickPills;
window.addCustomContactPresetPrompt = addCustomContactPresetPrompt;
window.removeCustomContactPreset = removeCustomContactPreset;
window.renderBadgeQuickPills = renderBadgeQuickPills;
window.addCustomBadgePresetPrompt = addCustomBadgePresetPrompt;
window.removeCustomBadgePreset = removeCustomBadgePreset;
window.toggleSectionStyleBar = toggleSectionStyleBar;
window.renderSectionStyleBar = renderSectionStyleBar;
window.updateSectionStyle = updateSectionStyle;
window.applyFormatting = applyFormatting;
window.wrapSelection = wrapSelection;
window.setAvatarPosition = setAvatarPosition;
