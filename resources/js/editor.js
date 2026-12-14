/**
 * AI 时代现代化程序员简历工作台 — 结构化卡片表单与 Markdown 源码双向编辑器
 */
window.collapsedCardIds = window.collapsedCardIds || new Set();
window.collapsedEntryIds = window.collapsedEntryIds || new Set();
window.openSectionStyleIds = window.openSectionStyleIds || new Set();
var collapsedCardIds = window.collapsedCardIds;
var collapsedEntryIds = window.collapsedEntryIds;
var openSectionStyleIds = window.openSectionStyleIds;

function toggleCardCollapse(cardId, event) {
  if (event) {
    const target = event.target;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'BUTTON' ||
        target.closest('button') || target.closest('input') || target.closest('textarea') ||
        target.closest('.action-icon:not(.action-chevron)')) {
      return;
    }
  }
  const el = document.getElementById(cardId);
  if (!el) return;
  const willCollapse = !el.classList.contains('collapsed');
  el.classList.toggle('collapsed', willCollapse);
  if (willCollapse) {
    collapsedCardIds.add(cardId);
  } else {
    collapsedCardIds.delete(cardId);
  }
}

function toggleEntryCollapse(entryCardId, event) {
  if (event) {
    const target = event.target;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'BUTTON' ||
        target.closest('button') || target.closest('input') || target.closest('textarea') ||
        target.closest('.action-icon:not(.entry-chevron)')) {
      return;
    }
  }
  const el = document.getElementById(entryCardId);
  if (!el) return;
  const willCollapse = !el.classList.contains('entry-collapsed');
  el.classList.toggle('entry-collapsed', willCollapse);
  if (willCollapse) {
    collapsedEntryIds.add(entryCardId);
  } else {
    collapsedEntryIds.delete(entryCardId);
  }
  renderFormView();
}

function expandAllCards() {
  collapsedCardIds.clear();
  collapsedEntryIds.clear();
  document.querySelectorAll('.form-card').forEach(el => el.classList.remove('collapsed'));
  document.querySelectorAll('.entry-card').forEach(el => el.classList.remove('entry-collapsed'));
  renderFormView();
  if (typeof showToast === 'function') showToast('已全部展开所有模块与经历条目');
}

function collapseAllCards() {
  document.querySelectorAll('.form-card').forEach(el => {
    if (el.id) collapsedCardIds.add(el.id);
    el.classList.add('collapsed');
  });
  renderFormView();
  if (typeof showToast === 'function') showToast('已折叠所有模块卡片');
}

function syncBasicContact(type, val) {
  if (!window.resumeData) return;
  if (!window.resumeData.basics) window.resumeData.basics = {};
  if (!window.resumeData.basics.contacts) window.resumeData.basics.contacts = [];
  const contacts = window.resumeData.basics.contacts;

  if (type === 'phone') {
    window.resumeData.basics.phone = val;
    let item = contacts.find(c => {
      const icon = (c.icon || c.label || c.id || '').toLowerCase();
      return icon.includes('phone') || icon.includes('tel') || icon.includes('电话');
    });
    if (!item) {
      item = { id: 'c-phone', icon: 'phone', value: '' };
      contacts.unshift(item);
    }
    item.value = val;
  } else if (type === 'email') {
    window.resumeData.basics.email = val;
    let item = contacts.find(c => {
      const icon = (c.icon || c.label || c.id || '').toLowerCase();
      return icon.includes('mail') || icon.includes('email') || icon.includes('邮箱') || (c.value && c.value.includes('@'));
    });
    if (!item) {
      item = { id: 'c-email', icon: 'mail', value: '' };
      contacts.splice(contacts.length > 1 ? 1 : contacts.length, 0, item);
    }
    item.value = val;
  }
  recordHistory(false);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof updateFillRadar === 'function') updateFillRadar();
  saveData();
}

function syncBasicJobIntent(field, val) {
  if (window.ResumeStore) {
    window.ResumeStore.setBasicField(field, val);
  } else {
    if (!window.resumeData) window.resumeData = {};
    if (!window.resumeData.basics) window.resumeData.basics = {};
    window.resumeData.basics[field] = val;
    if (typeof recordHistory === 'function') recordHistory(false);
    if (typeof renderCanvas === 'function') renderCanvas();
    if (typeof updateFillRadar === 'function') updateFillRadar();
    if (typeof saveData === 'function') saveData();
  }
}
window.syncBasicJobIntent = syncBasicJobIntent;

function syncBasicOther(field, val) {
  if (window.ResumeStore) {
    window.ResumeStore.setBasicField(field, val);
  } else {
    if (!window.resumeData) window.resumeData = {};
    if (!window.resumeData.basics) window.resumeData.basics = {};
    window.resumeData.basics[field] = val;
    if (typeof recordHistory === 'function') recordHistory(false);
    if (typeof renderCanvas === 'function') renderCanvas();
    if (typeof updateFillRadar === 'function') updateFillRadar();
    if (typeof saveData === 'function') saveData();
  }
}
window.syncBasicOther = syncBasicOther;

function scrollToModule(cardId, event) {
  window.currentActiveModuleId = cardId;
  document.querySelectorAll('.module-card').forEach(c => c.classList.remove('active'));
  const clickedCard = event?.target?.closest('.module-card') || document.querySelector(`.module-card[data-card-id="${cardId}"]`);
  if (clickedCard) clickedCard.classList.add('active');

  const el = document.getElementById(cardId);
  if (!el) return;
  if (el.classList.contains('collapsed')) {
    el.classList.remove('collapsed');
    collapsedCardIds.delete(cardId);
  }
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.add('flash-highlight');
  setTimeout(() => el.classList.remove('flash-highlight'), 1200);
}

function renderFormView() {
  const formView = document.getElementById('formView');
  if (!formView || !window.resumeData) return;

  const b = window.resumeData.basics || {};
  const sections = window.resumeData.sections || [];

  // 提取电话、邮箱和其余联系方式
  let phoneVal = '';
  let emailVal = '';
  let skippedPhone = false;
  let skippedEmail = false;
  const otherContacts = [];

  if (b.contacts && Array.isArray(b.contacts)) {
    b.contacts.forEach((c, idx) => {
      const icon = (c.icon || c.label || c.id || '').toLowerCase();
      const val = c.value || '';
      if (!skippedPhone && (icon.includes('phone') || icon.includes('tel') || icon.includes('电话') || /^[1][3-9]\d{9}$/.test(val.replace(/[-\s]/g, '')))) {
        skippedPhone = true;
        phoneVal = val;
      } else if (!skippedEmail && (icon.includes('mail') || icon.includes('email') || icon.includes('邮箱') || val.includes('@'))) {
        skippedEmail = true;
        emailVal = val;
      } else {
        otherContacts.push({ ...c, originalIndex: idx });
      }
    });
  }

  const targetPos = window.resumeData.meta?.target_position || '';
  const finalJobStatus = b.job_status !== undefined ? b.job_status : '';
  const expectedCity = b.expected_city || '';
  const expectedSalary = b.expected_salary || '';
  const degree = b.degree || '';
  const website = b.website || '';

  let html = '';

  // 1. 基本信息卡片 (完全对标行业标杆高质感设计)
  const isBasicsCollapsed = collapsedCardIds.has('card-basics');
  if (b.phone) phoneVal = b.phone;
  if (!phoneVal) phoneVal = getContactValue(b, 'phone') || getContactValue(b, 'tel') || '';
  if (b.email) emailVal = b.email;
  if (!emailVal) emailVal = getContactValue(b, 'email') || getContactValue(b, 'mail') || '';
  const finalTargetPos = b.target_position || targetPos || '';
  const finalExpectedCity = b.city || expectedCity || '';
  const finalExpectedSalary = b.expected_salary || expectedSalary || '';
  const degreeVal = b.degree || degree || '';
  const websiteVal = b.website || website || b.github || '';

  html += `
    <div class="form-card ${isBasicsCollapsed ? 'collapsed' : ''}" id="card-basics">
      <div class="form-card-header" onclick="toggleCardCollapse('card-basics', event)" title="点击展开/收起基本信息">
        <div class="form-card-title" style="display:inline-flex;align-items:center;gap:6px;">
          ${UI_ICONS.user} <span style="font-weight:700;">基本信息</span>
        </div>
        <div class="form-card-actions" onclick="event.stopPropagation()">
          <span class="action-icon action-chevron" onclick="toggleCardCollapse('card-basics')">${UI_ICONS.chevronDown}</span>
        </div>
      </div>
      <div class="form-card-body">
        <!-- 区块 1：身份与照片 (姓名 + 目标岗位并排，头像微调紧凑内嵌) -->
        <div class="editor-sub-section" style="background:#f8fafc;border:1px solid var(--border);border-radius:6px;padding:12px;margin-bottom:12px;">
          <div style="display:grid;grid-template-columns: 1fr 1.6fr;gap:10px;margin-bottom:10px;">
            <div class="form-field">
              <label style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.user} <span>姓名</span>
              </label>
              <input class="form-input" data-bind="basics.name" value="${esc(b.name || '')}" placeholder="真实姓名" style="height:32px;font-size:13px;font-weight:700;">
            </div>
            <div class="form-field">
              <label style="font-size:12px;font-weight:700;color:var(--text-primary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.briefcase} <span>求职意向 / 目标岗位</span>
              </label>
              <input class="form-input" data-bind="basics.target_position" value="${esc(finalTargetPos)}" placeholder="例如：广告后端开发工程师 (Go/分布式)" style="height:32px;font-size:12.5px;font-weight:600;">
            </div>
          </div>

          <!-- 头像微调控制区 (还原直观熟悉的缩略图 + 控制栏布局) -->
          <div style="background:#fff;border:1px solid var(--border);border-radius:6px;padding:10px;margin-top:6px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <span style="font-size:12px;font-weight:700;color:var(--text-primary);display:inline-flex;align-items:center;gap:5px;">
                ${UI_ICONS.camera || UI_ICONS.user} <span>证件照设置</span>
              </span>
              <label class="switch" title="开启/关闭证件照" onclick="event.stopPropagation()">
                <input type="checkbox" id="chkShowAvatar" ${b.show_avatar ? 'checked' : ''}>
                <span class="slider"></span>
              </label>
            </div>

            <div style="display:flex;align-items:center;gap:12px;">
              <!-- 缩略图与点击直接上传 (调用全局 triggerAvatarUpload()，100% 呼起系统文件选择框，支持拖拽放置) -->
              <div class="avatar-preview-box" id="avatarPreviewBox" onclick="triggerAvatarUpload()" title="点击上传/更换照片或拖拽图片至此处"
                ondragover="event.preventDefault();event.stopPropagation();"
                ondrop="event.preventDefault();event.stopPropagation();if(event.dataTransfer&&event.dataTransfer.files[0])handleDirectAvatarUpload(event.dataTransfer.files[0]);"
                style="width:50px;height:65px;border:1.5px dashed var(--border);border-radius:4px;background:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;flex-shrink:0;position:relative;margin:0;">
                ${b.avatar ? `<img src="${esc(b.avatar)}" style="width:100%;height:100%;object-fit:cover;">` : `<span style="color:#94a3b8;">${UI_ICONS.camera || ''}</span>`}
              </div>

              <!-- 右侧控制项 -->
              <div style="display:flex;flex-direction:column;gap:8px;flex:1;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <!-- 对齐分段 -->
                  <div class="segmented-control" style="display:inline-flex;background:#f1f5f9;padding:2px;border-radius:5px;gap:2px;">
                    <button type="button" class="btn btn-sm ${(!b.avatar_position || b.avatar_position === 'right') ? 'btn-primary' : 'btn-ghost'}" id="btnAvatarPosRight" style="height:22px;padding:0 7px;font-size:11px;border-radius:3px;">右对齐</button>
                    <button type="button" class="btn btn-sm ${b.avatar_position === 'left' ? 'btn-primary' : 'btn-ghost'}" id="btnAvatarPosLeft" style="height:22px;padding:0 7px;font-size:11px;border-radius:3px;">左对齐</button>
                  </div>

                  <!-- 尺寸分段 -->
                  <div class="segmented-control" style="display:inline-flex;background:#f1f5f9;padding:2px;border-radius:5px;gap:2px;">
                    <button type="button" class="btn btn-sm ${(!b.avatar_size || b.avatar_size === '1inch') ? 'btn-primary' : 'btn-ghost'}" id="btnAvatarSize1Inch" title="25×35mm" style="height:22px;padding:0 6px;font-size:11px;border-radius:3px;">1寸</button>
                    <button type="button" class="btn btn-sm ${b.avatar_size === 'small-1inch' ? 'btn-primary' : 'btn-ghost'}" id="btnAvatarSizeSmall1" title="22×32mm" style="height:22px;padding:0 6px;font-size:11px;border-radius:3px;">小1寸</button>
                    <button type="button" class="btn btn-sm ${b.avatar_size === '2inch' ? 'btn-primary' : 'btn-ghost'}" id="btnAvatarSize2Inch" title="35×45mm" style="height:22px;padding:0 6px;font-size:11px;border-radius:3px;">2寸</button>
                  </div>
                </div>

                <!-- 动作按钮 (原生 button 显式绑定 triggerAvatarUpload()，100% 触发原生文件选择器) -->
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm btn-primary" id="btnTriggerAvatarUpload" onclick="triggerAvatarUpload()" style="height:24px;padding:0 9px;font-size:11px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;margin:0;">
                    ${UI_ICONS.upload} <span>${b.avatar ? '更换照片' : '上传照片'}</span>
                  </button>
                  <button type="button" class="btn btn-sm btn-ghost" onclick="promptAvatarUrl()" style="height:24px;padding:0 7px;font-size:11px;color:var(--text-secondary);" title="使用网络图片或相对路径链接">${UI_ICONS.link} <span>网络链接</span></button>
                  ${b.avatar ? `<button type="button" class="btn btn-sm btn-ghost" onclick="removeAvatar()" style="height:24px;padding:0 6px;font-size:11px;color:#ef4444;" title="删除当前照片">${UI_ICONS.trash} <span>删除</span></button>` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 区块 2：核心联系与求职属性 (4核心字段网格 + 2属性网格 + 社交主页列表) -->
        <div class="editor-sub-section" style="margin-bottom:12px;">
          <div class="sub-sec-title" style="margin-bottom:8px;display:flex;align-items:center;justify-content:flex-start;gap:6px;">
            <span style="font-size:12px;font-weight:700;color:var(--text-primary);display:inline-flex;align-items:center;gap:5px;">
              ${UI_ICONS.globe || UI_ICONS.user} <span>联系方式与求职属性</span>
            </span>
          </div>

          <!-- 4 核心网格：电话、邮箱、期望城市、期望薪资 -->
          <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:10px;margin-bottom:10px;">
            <div class="form-field">
              <label style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.phone} <span>电话</span>
              </label>
              <input class="form-input" id="basicPhoneInput" value="${esc(phoneVal)}" placeholder="联系电话" oninput="syncBasicContact('phone', this.value)" style="height:30px;font-size:12px;">
            </div>
            <div class="form-field">
              <label style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.mail} <span>邮箱</span>
              </label>
              <input class="form-input" id="basicEmailInput" value="${esc(emailVal)}" placeholder="电子邮箱" oninput="syncBasicContact('email', this.value)" style="height:30px;font-size:12px;">
            </div>
            <div class="form-field">
              <label style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.mapPin} <span>期望城市</span>
              </label>
              <div style="position:relative;display:flex;align-items:center;">
                <input class="form-input" id="basicCityInput" data-bind="basics.city" value="${esc(finalExpectedCity)}" placeholder="期望城市 (如北京/上海)" style="height:30px;font-size:12px;padding-right:20px;width:100%;">
                ${finalExpectedCity ? `<span onclick="syncBasicJobIntent('city', '');const inp=document.getElementById('basicCityInput');if(inp)inp.value='';if(typeof renderFormView==='function')renderFormView();" title="清空" style="position:absolute;right:6px;cursor:pointer;color:#94a3b8;font-size:14px;">&times;</span>` : ''}
              </div>
            </div>
            <div class="form-field">
              <label style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.salary} <span>期望薪资</span>
              </label>
              <div style="position:relative;display:flex;align-items:center;">
                <input class="form-input" id="basicSalaryInput" data-bind="basics.expected_salary" value="${esc(finalExpectedSalary)}" placeholder="面议 / 25k-35k" style="height:30px;font-size:12px;padding-right:20px;width:100%;">
                ${finalExpectedSalary ? `<span onclick="syncBasicJobIntent('expected_salary', '');const inp=document.getElementById('basicSalaryInput');if(inp)inp.value='';if(typeof renderFormView==='function')renderFormView();" title="清空" style="position:absolute;right:6px;cursor:pointer;color:#94a3b8;font-size:14px;">&times;</span>` : ''}
              </div>
            </div>
          </div>

          <!-- 2 属性网格：当前求职状态、最高学历 -->
          <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:10px;margin-bottom:10px;">
            <div class="form-field">
              <label style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.briefcase} <span>当前状态</span>
              </label>
              <input class="form-input" data-bind="basics.job_status" value="${esc(finalJobStatus)}" placeholder="应届毕业生 / 在职看机会" style="height:30px;font-size:12px;">
            </div>
            <div class="form-field">
              <label style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:4px;display:flex;align-items:center;gap:4px;">
                ${UI_ICONS.gradCap} <span>最高学历</span>
              </label>
              <input class="form-input" data-bind="basics.degree" value="${esc(degreeVal)}" placeholder="本科 / 硕士 / 博士" style="height:30px;font-size:12px;">
            </div>
          </div>

          <!-- 社交主页与拓展链接列表 (GitHub, 个人网站, 微信等) -->
          <div style="background:#f8fafc;border:1px solid var(--border);border-radius:6px;padding:8px 10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
              <span style="font-size:11.5px;font-weight:600;color:var(--text-secondary);display:inline-flex;align-items:center;gap:4px;">
                ${UI_ICONS.globe} <span>主页与拓展社交链接</span>
              </span>
              <button type="button" class="btn btn-ghost btn-sm" style="height:20px;padding:0 6px;font-size:11px;color:var(--brand);" onclick="addContactItem()">${UI_ICONS.plus} <span>添加链接</span></button>
            </div>
            <div class="contacts-editor-list" id="contactsEditorList" style="display:flex;flex-direction:column;gap:5px;">
              ${renderContactsEditorList(otherContacts)}
            </div>
            <!-- 快捷添加常用主页链接预设胶囊 -->
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;">
              <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 8px;font-size:11px;border:1px dashed var(--border);border-radius:12px;" onclick="addBasicCustomField('github', 'github.com/')">+ GitHub</button>
              <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 8px;font-size:11px;border:1px dashed var(--border);border-radius:12px;" onclick="addBasicCustomField('globe', 'https://')">+ 个人主页</button>
              <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 8px;font-size:11px;border:1px dashed var(--border);border-radius:12px;" onclick="addBasicCustomField('wechat', '微信号')">+ 微信号</button>
              <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 8px;font-size:11px;border:1px dashed var(--border);border-radius:12px;" onclick="addCustomContactPresetPrompt()">+ 自定义</button>
            </div>
          </div>
        </div>

        <!-- 区块 3：核心亮点标签 (专用于突出核心竞争优势、荣誉奖项、高并发实战与开源) -->
        <div class="editor-sub-section" style="margin-bottom:12px;">
          <div class="sub-sec-title" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <span style="font-size:12px;font-weight:700;color:var(--text-primary);display:inline-flex;align-items:center;gap:4px;">
              ${UI_ICONS.sparkles} <span>核心亮点标签 (面试吸睛徽标)</span>
            </span>
            <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 6px;font-size:11px;color:var(--brand);" onclick="addBadgeItem()">${UI_ICONS.plus} <span>添加标签</span></button>
          </div>
          <div class="badges-editor-list" id="badgesEditorList" style="display:flex;flex-direction:column;gap:6px;">
            ${renderBadgesEditorList(b.tags)}
          </div>
          ${renderBadgeQuickPills()}
        </div>

        <!-- 区块 4：个人优势与总结 -->
        <div class="editor-sub-section" style="margin-bottom:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <label style="font-size:12px;font-weight:700;color:var(--text-primary);">个人优势与技术亮点</label>
            <div style="display:inline-flex;gap:3px;">
              <button type="button" class="btn btn-ghost btn-sm" style="height:20px;padding:0 5px;font-size:10px;font-weight:bold;" onmousedown="event.preventDefault()" onclick="wrapSelection('basics-summary-textarea', '**', '**')">B</button>
              <button type="button" class="btn btn-ghost btn-sm" style="height:20px;padding:0 5px;font-size:10px;font-style:italic;" onmousedown="event.preventDefault()" onclick="wrapSelection('basics-summary-textarea', '*', '*')">I</button>
              <button type="button" class="btn btn-ghost btn-sm" style="height:20px;padding:0 5px;font-size:10px;" onmousedown="event.preventDefault()" onclick="wrapSelection('basics-summary-textarea', '\`', '\`')">${UI_ICONS.code}</button>
            </div>
          </div>
          <textarea class="form-textarea" id="basics-summary-textarea" data-bind="basics.summary" placeholder="突出 3,000+ QPS 高并发架构治理、大厂开源贡献与核心项目产出..." style="min-height:60px;">${esc(b.summary || '')}</textarea>
        </div>
      </div>
    </div>
  `;

  // 2. 各经历板块卡片
  sections.forEach((sec, si) => {
    if (sec.visible === false) return;
    const cardId = `card-sec-${sec.id || si}`;
    const icon = getModuleIcon(sec.type);
    const isCollapsed = collapsedCardIds.has(cardId);
    const isStyleOpen = openSectionStyleIds.has(cardId);

    html += `
      <div class="form-card ${isCollapsed ? 'collapsed' : ''}" id="${cardId}">
        <div class="form-card-header" onclick="toggleCardCollapse('${cardId}', event)" title="点击展开/收起此模块">
          <div class="form-card-title">
            <span>${icon}</span>
            <input type="text" class="form-input"
              style="flex:1;max-width:none;min-width:140px;height:26px;font-weight:700;padding:0 7px;font-size:12px;"
              data-bind="sections.${si}.title" value="${esc(sec.title)}"
              onclick="event.stopPropagation()">
          </div>
          <div class="form-card-actions" onclick="event.stopPropagation()">
            <button type="button" class="action-icon ${isStyleOpen ? 'active' : ''}" title="模块独立排版与字体微调" onclick="toggleSectionStyleBar('${cardId}')" style="background:none;border:none;cursor:pointer;">${UI_ICONS.sliders}</button>
            <span class="action-icon" title="上移" onclick="moveSection(${si}, -1)">${UI_ICONS.arrowUp}</span>
            <span class="action-icon" title="下移" onclick="moveSection(${si}, 1)">${UI_ICONS.arrowDown}</span>
            <span class="action-icon" title="添加条目" onclick="addEntryToSection(${si})">${UI_ICONS.plus}</span>
            <span class="action-icon danger" title="隐藏模块" onclick="removeSection(${si})">${UI_ICONS.trash}</span>
            <span class="action-icon action-chevron" title="展开/收起" onclick="toggleCardCollapse('${cardId}')">${UI_ICONS.chevronDown}</span>
          </div>
        </div>

        <div class="form-card-body">
          ${isStyleOpen ? renderSectionStyleBar(sec, si) : ''}
          ${(sec.entries || []).map((entry, ei) => renderEntryForm(sec, si, entry, ei)).join('')}
          <button class="btn btn-sm" style="align-self:flex-start;color:var(--brand);background:var(--brand-light);border-color:var(--brand-border);"
            onclick="addEntryToSection(${si})">${UI_ICONS.plus} <span>添加经历</span></button>
        </div>
      </div>
    `;
  });

  formView.innerHTML = html;
  bindFormInputs();
}

function renderBulletsList(si, ei, bullets) {
  return `
    <div class="bullets-editor-list" style="display:flex;flex-direction:column;gap:8px;">
      ${(bullets || []).map((bul, bi) => {
        const bulId = `bullet-textarea-${si}-${ei}-${bi}`;
        return `
        <div class="bullet-item-row" style="display:flex;flex-direction:column;gap:3px;margin-bottom:4px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:11px;color:var(--text-muted);font-weight:600;">要点 #${bi + 1}</span>
            <div class="format-toolbar" style="margin-bottom:0;" data-target="${bulId}">
              <button type="button" class="fmt-btn" title="加粗 (Ctrl+B)" onmousedown="event.preventDefault()" onclick="applyFormatting('${bulId}', '**', '**')">${UI_ICONS.bold}</button>
              <button type="button" class="fmt-btn" title="重点书名号 【】" onmousedown="event.preventDefault()" onclick="applyFormatting('${bulId}', '【', '】')">${UI_ICONS.brackets}</button>
              <button type="button" class="fmt-btn" title="斜体 (Ctrl+I)" onmousedown="event.preventDefault()" onclick="applyFormatting('${bulId}', '*', '*')">${UI_ICONS.italic}</button>
              <button type="button" class="fmt-btn" title="代码块" onmousedown="event.preventDefault()" onclick="applyFormatting('${bulId}', '\`', '\`')">${UI_ICONS.code}</button>
            </div>
          </div>
          <div style="display:flex;gap:6px;align-items:flex-start;min-width:0;">
            <span style="font-size:12px;color:var(--text-muted);margin-top:6px;user-select:none;flex-shrink:0;">•</span>
            <textarea class="form-input bullet-textarea" id="${bulId}" rows="2" style="flex:1;min-width:0;box-sizing:border-box;font-size:12px;line-height:1.45;padding:6px 8px;resize:vertical;min-height:46px;" data-bind="sections.${si}.entries.${ei}.bullets.${bi}.text" onclick="event.stopPropagation()">${esc(bul.text || '')}</textarea>
            <div style="display:flex;flex-direction:column;gap:2px;margin-top:2px;flex-shrink:0;">
              <button type="button" class="btn btn-ghost btn-sm" style="height:20px;width:20px;padding:0;color:var(--text-muted);" onclick="moveBullet(${si}, ${ei}, ${bi}, -1)" title="上移">${UI_ICONS.chevronUp}</button>
              <button type="button" class="btn btn-ghost btn-sm" style="height:20px;width:20px;padding:0;color:var(--text-muted);" onclick="moveBullet(${si}, ${ei}, ${bi}, 1)" title="下移">${UI_ICONS.chevronDown}</button>
              <button type="button" class="btn btn-ghost btn-sm" style="height:20px;width:20px;padding:0;color:var(--danger);" onclick="deleteBullet(${si}, ${ei}, ${bi})" title="删除">${UI_ICONS.trash}</button>
            </div>
          </div>
        </div>
      `;
      }).join('')}
    </div>
  `;
}

function renderEntryForm(sec, si, entry, ei) {
  const type = sec.type;
  const isSkills = type === 'skills';
  const isEducation = type === 'education';
  const isAwards = type === 'awards';
  const isExperience = type === 'experience';
  const isProjects = type === 'projects';
  const entryCardId = `entry-card-${entry.id || (si + '-' + ei)}`;
  const isEntryCollapsed = collapsedEntryIds.has(entryCardId);
  const entryIcon = getEntryIconSvg(entry, type);

  let typeBadge = `条目 ${ei + 1}`;
  if (isSkills) typeBadge = `技能组 ${ei + 1}`;
  else if (isEducation) typeBadge = `教育 ${ei + 1}`;
  else if (isAwards) typeBadge = `奖项 ${ei + 1}`;
  else if (isExperience) typeBadge = `经历 ${ei + 1}`;
  else if (isProjects) typeBadge = `项目 ${ei + 1}`;

  // 预先兜底拆分历史数据（仅当对应字段完全未定义时执行一次，切勿覆盖空字符串 ""）
  if (isEducation) {
    if (entry.school === undefined && entry.title) {
      const parts = entry.title.split(/[｜|]/).map(s => s.trim());
      entry.school = parts[0] || '';
      if (entry.major === undefined && parts[1]) entry.major = parts[1];
    }
    if (entry.degree === undefined && entry.subtitle) {
      entry.degree = entry.subtitle;
    }
  } else if (isExperience) {
    if (entry.company === undefined && entry.title) {
      const parts = entry.title.split(/[·•｜|]/).map(s => s.trim());
      entry.company = parts[0] || '';
      if (entry.department === undefined && parts[1]) entry.department = parts[1];
    }
    if (entry.position === undefined && entry.subtitle) {
      entry.position = entry.subtitle;
    }
  } else if (isProjects) {
    if (entry.project_name === undefined && entry.title) {
      entry.project_name = entry.title;
    }
    if (entry.role === undefined && entry.subtitle) {
      entry.role = entry.subtitle;
    }
  }

  let fieldsHtml = '';

  if (isEducation) {
    fieldsHtml = `
      <div class="form-grid-3" style="margin-bottom:10px;">
        <div class="form-field">
          <label>学校</label>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="entry-icon-trigger" title="选择校徽" onclick="openIconPicker(${si}, ${ei})" style="width:30px;height:30px;border:1px solid var(--border);border-radius:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;padding:2px;cursor:pointer;flex-shrink:0;">
              ${entryIcon || UI_ICONS.gradCap}
            </button>
            <input class="form-input" style="flex:1;min-width:0;height:30px;font-size:12px;font-weight:600;" 
              data-bind="sections.${si}.entries.${ei}.school" 
              value="${esc(entry.school !== undefined ? entry.school : (entry.title?.split(/[｜|]/)[0]?.trim() || ''))}" 
              placeholder="学校名称" 
              onclick="event.stopPropagation()">
          </div>
        </div>
        <div class="form-field">
          <label>专业</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind="sections.${si}.entries.${ei}.major" 
            value="${esc(entry.major || '')}" 
            placeholder="所学专业" 
            onclick="event.stopPropagation()">
        </div>
        <div class="form-field">
          <label>学历</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind="sections.${si}.entries.${ei}.degree" 
            value="${esc(entry.degree || entry.subtitle || '')}" 
            placeholder="本科 / 硕士 / 博士" 
            onclick="event.stopPropagation()">
        </div>
      </div>

      <div class="form-grid-2" style="margin-bottom:10px;">
        <div class="form-field">
          <label>在读时间</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;font-variant-numeric:tabular-nums;text-align:center;" 
            data-bind="sections.${si}.entries.${ei}.date" 
            value="${esc(entry.date || '')}" 
            placeholder="2022.09 – 2026.06" 
            onclick="event.stopPropagation()">
        </div>
        <div class="form-field">
          <label>院系与城市</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind="sections.${si}.entries.${ei}.city" 
            value="${esc(entry.city || entry.department || '')}" 
            placeholder="所属学院或所在城市" 
            onclick="event.stopPropagation()">
        </div>
      </div>

      <div class="form-field" style="margin-bottom:10px;">
        <label>教育荣誉标签</label>
        <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
          data-bind-entry-tags="${si}.${ei}" 
          value="${esc((entry.tags || []).join('; '))}" 
          placeholder="如：国家奖学金; GPA Top 1%; 优秀毕业生（分号分隔）" 
          onclick="event.stopPropagation()">
      </div>

      <div class="form-field">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <label>荣誉与要点</label>
          <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 6px;font-size:11px;color:var(--brand);" onclick="addBullet(${si}, ${ei})">${UI_ICONS.plus} <span>添加要点</span></button>
        </div>
        ${renderBulletsList(si, ei, entry.bullets)}
      </div>
    `;
  } else if (isExperience) {
    fieldsHtml = `
      <div class="form-grid-3" style="margin-bottom:10px;">
        <div class="form-field">
          <label>公司名称</label>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="entry-icon-trigger" title="选择企业 Logo" onclick="openIconPicker(${si}, ${ei})" style="width:30px;height:30px;border:1px solid var(--border);border-radius:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;padding:2px;cursor:pointer;flex-shrink:0;">
              ${entryIcon || UI_ICONS.briefcase}
            </button>
            <input class="form-input" style="flex:1;min-width:0;height:30px;font-size:12px;font-weight:600;" 
              data-bind="sections.${si}.entries.${ei}.company" 
              value="${esc(entry.company !== undefined ? entry.company : (entry.title?.split(/[·•｜|]/)[0]?.trim() || ''))}" 
              placeholder="公司或机构名称" 
              onclick="event.stopPropagation()">
          </div>
        </div>
        <div class="form-field">
          <label>所属部门</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind="sections.${si}.entries.${ei}.department" 
            value="${esc(entry.department || '')}" 
            placeholder="所属部门或业务线" 
            onclick="event.stopPropagation()">
        </div>
        <div class="form-field">
          <label>职位</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind="sections.${si}.entries.${ei}.position" 
            value="${esc(entry.position || entry.subtitle || '')}" 
            placeholder="担任职位" 
            onclick="event.stopPropagation()">
        </div>
      </div>

      <div class="form-grid-3" style="margin-bottom:10px;">
        <div class="form-field">
          <label>在职时间</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;font-variant-numeric:tabular-nums;text-align:center;" 
            data-bind="sections.${si}.entries.${ei}.date" 
            value="${esc(entry.date || '')}" 
            placeholder="2025.01 – 2025.03" 
            onclick="event.stopPropagation()">
        </div>
        <div class="form-field">
          <label>工作城市</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind="sections.${si}.entries.${ei}.city" 
            value="${esc(entry.city || '')}" 
            placeholder="工作城市" 
            onclick="event.stopPropagation()">
        </div>
        <div class="form-field">
          <label>核心技术栈</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind-entry-tags="${si}.${ei}" 
            value="${esc((entry.tags || []).join('; '))}" 
            placeholder="技术栈（分号分隔）" 
            onclick="event.stopPropagation()">
        </div>
      </div>

      <div class="form-field">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <label>工作业绩与要点</label>
          <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 6px;font-size:11px;color:var(--brand);" onclick="addBullet(${si}, ${ei})">${UI_ICONS.plus} <span>添加要点</span></button>
        </div>
        ${renderBulletsList(si, ei, entry.bullets)}
      </div>
    `;
  } else if (isProjects) {
    fieldsHtml = `
      <div class="form-grid-2" style="margin-bottom:10px;">
        <div class="form-field">
          <label>项目名称</label>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="entry-icon-trigger" title="选择项目图标" onclick="openIconPicker(${si}, ${ei})" style="width:30px;height:30px;border:1px solid var(--border);border-radius:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;padding:2px;cursor:pointer;flex-shrink:0;">
              ${entryIcon || UI_ICONS.folder}
            </button>
            <input class="form-input" style="flex:1;min-width:0;height:30px;font-size:12px;font-weight:600;" 
              data-bind="sections.${si}.entries.${ei}.project_name" 
              value="${esc(entry.project_name || entry.title || '')}" 
              placeholder="项目名称" 
              onclick="event.stopPropagation()">
          </div>
        </div>
        <div class="form-field">
          <label>担任角色</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind="sections.${si}.entries.${ei}.role" 
            value="${esc(entry.role || entry.subtitle || '')}" 
            placeholder="项目角色 / 级别" 
            onclick="event.stopPropagation()">
        </div>
      </div>

      <div class="form-grid-2" style="margin-bottom:10px;">
        <div class="form-field">
          <label>项目周期</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;font-variant-numeric:tabular-nums;text-align:center;" 
            data-bind="sections.${si}.entries.${ei}.date" 
            value="${esc(entry.date || '')}" 
            placeholder="2023.01 – 2023.02" 
            onclick="event.stopPropagation()">
        </div>
        <div class="form-field">
          <label>核心技术栈</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" 
            data-bind-entry-tags="${si}.${ei}" 
            value="${esc((entry.tags || []).join('; '))}" 
            placeholder="技术栈（分号分隔）" 
            onclick="event.stopPropagation()">
        </div>
      </div>

      <div class="form-field">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <label>项目业绩与要点</label>
          <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 6px;font-size:11px;color:var(--brand);" onclick="addBullet(${si}, ${ei})">${UI_ICONS.plus} <span>添加要点</span></button>
        </div>
        ${renderBulletsList(si, ei, entry.bullets)}
      </div>
    `;
  } else if (isSkills) {
    fieldsHtml = `
      <div class="form-field" style="margin-bottom:10px;">
        <label>技能类别</label>
        <input class="form-input" style="height:30px;font-size:12px;width:100%;font-weight:600;" data-bind="sections.${si}.entries.${ei}.subtitle" value="${esc(entry.subtitle || '')}" placeholder="技能类别名称" onclick="event.stopPropagation()">
      </div>
      <div class="form-field">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <label>技能要点</label>
          <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 6px;font-size:11px;color:var(--brand);" onclick="addBullet(${si}, ${ei})">${UI_ICONS.plus} <span>添加要点</span></button>
        </div>
        ${renderBulletsList(si, ei, entry.bullets)}
      </div>
    `;
  } else {
    fieldsHtml = `
      <div class="form-grid-2" style="margin-bottom:10px;">
        <div class="form-field">
          <label>名称</label>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="entry-icon-trigger" title="选择图标" onclick="openIconPicker(${si}, ${ei})" style="width:30px;height:30px;border:1px solid var(--border);border-radius:6px;background:#ffffff;display:flex;align-items:center;justify-content:center;padding:2px;cursor:pointer;flex-shrink:0;">
              ${entryIcon || UI_ICONS.sparkles}
            </button>
            <input class="form-input" style="flex:1;min-width:0;height:30px;font-size:12px;font-weight:600;" data-bind="sections.${si}.entries.${ei}.title" value="${esc(entry.title || '')}" placeholder="名称" onclick="event.stopPropagation()">
          </div>
        </div>
        <div class="form-field">
          <label>角色</label>
          <input class="form-input" style="height:30px;font-size:12px;width:100%;" data-bind="sections.${si}.entries.${ei}.subtitle" value="${esc(entry.subtitle || '')}" placeholder="角色或级别" onclick="event.stopPropagation()">
        </div>
      </div>

      <div class="form-field" style="margin-bottom:10px;">
        <label>起止时间</label>
        <input class="form-input" style="height:30px;font-size:12px;width:100%;font-variant-numeric:tabular-nums;text-align:center;" data-bind="sections.${si}.entries.${ei}.date" value="${esc(entry.date || '')}" placeholder="时间" onclick="event.stopPropagation()">
      </div>

      <div class="form-field">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <label>核心要点</label>
          <button type="button" class="btn btn-ghost btn-sm" style="height:22px;padding:0 6px;font-size:11px;color:var(--brand);" onclick="addBullet(${si}, ${ei})">${UI_ICONS.plus} <span>添加要点</span></button>
        </div>
        ${renderBulletsList(si, ei, entry.bullets)}
      </div>
    `;
  }

  return `
    <div class="entry-card ${isEntryCollapsed ? 'entry-collapsed' : ''}" id="${entryCardId}" data-entry-index="${ei}" style="margin-bottom:12px;border:1px solid var(--border);border-radius:8px;background:#ffffff;overflow:hidden;box-shadow:var(--shadow-xs);">
      <div class="entry-card-header" onclick="toggleEntryCollapse('${entryCardId}', event)" style="padding:8px 12px;background:#f8fafc;border-bottom:1px solid ${isEntryCollapsed ? 'transparent' : 'var(--border)'};display:flex;align-items:center;justify-content:space-between;cursor:pointer;user-select:none;">
        <div style="display:flex;align-items:center;gap:8px;flex:1;overflow:hidden;min-width:0;">
          <span class="action-icon entry-chevron" style="display:inline-flex;align-items:center;transition:transform 0.2s ease;transform:${isEntryCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)'};">${UI_ICONS.chevronDown}</span>
          <span style="font-weight:700;font-size:12px;color:var(--text-secondary);white-space:nowrap;flex-shrink:0;">${typeBadge}</span>
          ${isEntryCollapsed && entry.title ? `<span style="font-size:12px;color:var(--brand);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px;margin-left:4px;">${esc(entry.title)}</span>` : ''}
          ${isEntryCollapsed && entry.subtitle ? `<span style="font-size:11.5px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">(${esc(entry.subtitle)})</span>` : ''}
        </div>
        <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;" onclick="event.stopPropagation()">
          <button type="button" class="btn btn-ghost btn-sm" style="height:24px;padding:0 6px;" onclick="duplicateEntry(${si}, ${ei})" title="复制">${UI_ICONS.copy}</button>
          <button type="button" class="btn btn-ghost btn-sm" style="height:24px;padding:0 6px;color:var(--danger);" onclick="deleteEntry(${si}, ${ei})" title="删除">${UI_ICONS.trash}</button>
        </div>
      </div>

      <div class="entry-card-body" style="padding:${isEntryCollapsed ? '0px 12px' : '12px'};display:${isEntryCollapsed ? 'none' : 'block'};">
        ${fieldsHtml}
      </div>
    </div>
  `;
}

function bindFormInputs() {
  const formView = document.getElementById('formView');
  if (!formView) return;

  const BASIC_STORE_FIELDS = new Set([
    'basics.job_status',
    'basics.target_position',
    'basics.city',
    'basics.expected_salary',
    'basics.degree',
    'basics.website'
  ]);

  formView.querySelectorAll('[data-bind]').forEach(input => {
    input.addEventListener('input', () => {
      const path = input.dataset.bind;
      if (BASIC_STORE_FIELDS.has(path) && window.ResumeStore) {
        window.ResumeStore.setBasicField(path.replace('basics.', ''), input.value, true);
        return;
      }
      setByPath(window.resumeData, path, input.value);

      // 实时派生 title/subtitle，避免 inline oninput 导致的一字符滞后
      if (path.startsWith('sections.') && path.includes('.entries.')) {
        const parts = path.split('.');
        const si = parseInt(parts[1], 10);
        const ei = parseInt(parts[3], 10);
        const field = parts[4];
        const sec = window.resumeData.sections?.[si];
        const entry = sec?.entries?.[ei];
        if (entry && sec) {
          const type = (sec.type || '').toLowerCase();
          const secTitle = (sec.title || '').toLowerCase();
          const isEdu = type === 'education' || secTitle.includes('教育') || secTitle.includes('学历');
          const isExp = type === 'experience' || secTitle.includes('工作') || secTitle.includes('实习');
          const isProj = type === 'projects' || secTitle.includes('项目');

          if (isEdu) {
            if (entry.school === undefined && entry.title) {
              const tParts = entry.title.split(/[｜|]/).map(s => s.trim());
              entry.school = tParts[0] || '';
              if (entry.major === undefined && tParts[1]) entry.major = tParts[1];
            }
            if (field === 'school' || field === 'major') {
              entry.title = (entry.school || '') + (entry.major ? ' ｜ ' + entry.major : '');
            } else if (field === 'degree') {
              entry.subtitle = entry.degree || '';
            }
          } else if (isExp) {
            if (entry.company === undefined && entry.title) {
              const tParts = entry.title.split(/[·•｜|]/).map(s => s.trim());
              entry.company = tParts[0] || '';
              if (entry.department === undefined && tParts[1]) entry.department = tParts[1];
            }
            if (field === 'company' || field === 'department') {
              entry.title = (entry.company || '') + (entry.department ? ' · ' + entry.department : '');
            } else if (field === 'position') {
              entry.subtitle = entry.position || '';
            }
          } else if (isProj) {
            if (field === 'project_name') {
              entry.title = entry.project_name || '';
            } else if (field === 'role') {
              entry.subtitle = entry.role || '';
            }
          }
        }
      }

      recordHistory(false);
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof updateFillRadar === 'function') updateFillRadar();
      saveData();
    });

    if (input.dataset.bind && input.dataset.bind.includes('.entries.') && (
      input.dataset.bind.endsWith('.title') ||
      input.dataset.bind.endsWith('.school') ||
      input.dataset.bind.endsWith('.company') ||
      input.dataset.bind.endsWith('.project_name')
    )) {
      input.addEventListener('change', () => {
        const path = input.dataset.bind;
        const parts = path.split('.');
        const si = parseInt(parts[1], 10);
        const ei = parseInt(parts[3], 10);
        const entry = window.resumeData.sections[si]?.entries[ei];
        // 只做即时预览提示，不把匹配结果写死进数据：
        // 一旦用户把公司名改成别家，写死的 logo 就会变成错的。
        if (entry && !entry.logo_url && !entry.icon_id && typeof OfficialLogoService !== 'undefined') {
          const detectText = input.value || entry.title || entry.school || entry.company || entry.project_name || '';
          const match = OfficialLogoService.detectInstitutionMatch(detectText);
          if (match && typeof renderCanvas === 'function') {
            renderCanvas();
            if (typeof showToast === 'function') showToast(`已自动匹配微标：${match.name}（可在图标面板更换或上传）`);
          }
        }
      });
    }
  });

  formView.querySelectorAll('[data-bind-contact]').forEach(input => {
    input.addEventListener('input', () => {
      const cid = input.dataset.bindContact;
      setContactValue(window.resumeData.basics, cid, input.value);
      recordHistory(false);
      if (typeof renderCanvas === 'function') renderCanvas();
      saveData();
    });
  });

  const tagsInput = formView.querySelector('[data-bind-tags]');
  if (tagsInput) {
    tagsInput.addEventListener('input', () => {
      const parts = tagsInput.value.split(/[;,；，]/).map(s => s.trim()).filter(Boolean);
      window.resumeData.basics.tags = parts;
      recordHistory(false);
      if (typeof renderCanvas === 'function') renderCanvas();
      saveData();
    });
  }

  formView.querySelectorAll('[data-bind-entry-tags]').forEach(input => {
    input.addEventListener('input', () => {
      const [si, ei] = input.dataset.bindEntryTags.split('.').map(Number);
      const parts = input.value.split(/[;,；，]/).map(s => s.trim()).filter(Boolean);
      window.resumeData.sections[si].entries[ei].tags = parts;
      recordHistory(false);
      if (typeof renderCanvas === 'function') renderCanvas();
      saveData();
    });
  });

  // 全量绑定富文本快捷键 (Ctrl+B 加粗, Ctrl+I 斜体)
  formView.querySelectorAll('textarea').forEach(textarea => {
    textarea.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        wrapSelection(textarea, '**', '**');
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'i' || e.key === 'I')) {
        e.preventDefault();
        wrapSelection(textarea, '*', '*');
      }
    });
  });

  // 全局照片上传已由 canvas.js 中的 initGlobalAvatarListener 统一托管处理

  const btnSize1 = document.getElementById('btnAvatarSize1Inch');
  if (btnSize1) {
    btnSize1.addEventListener('click', () => {
      window.resumeData.basics.avatar_size = '1inch';
      window.resumeData.basics.show_avatar = true;
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
      if (typeof showToast === 'function') showToast('已设为 1 寸');
    });
  }

  const btnSizeSmall1 = document.getElementById('btnAvatarSizeSmall1');
  if (btnSizeSmall1) {
    btnSizeSmall1.addEventListener('click', () => {
      window.resumeData.basics.avatar_size = 'small-1inch';
      window.resumeData.basics.show_avatar = true;
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
      if (typeof showToast === 'function') showToast('已设为小 1 寸');
    });
  }

  const btnSize2 = document.getElementById('btnAvatarSize2Inch');
  if (btnSize2) {
    btnSize2.addEventListener('click', () => {
      window.resumeData.basics.avatar_size = '2inch';
      window.resumeData.basics.show_avatar = true;
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
      if (typeof showToast === 'function') showToast('已设为 2 寸');
    });
  }

  const btnAvatarPosLeft = document.getElementById('btnAvatarPosLeft');
  if (btnAvatarPosLeft) {
    btnAvatarPosLeft.addEventListener('click', () => {
      window.resumeData.basics.avatar_position = 'left';
      window.resumeData.basics.show_avatar = true;
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
      if (typeof showToast === 'function') showToast('已设为左对齐');
    });
  }

  const btnAvatarPosRight = document.getElementById('btnAvatarPosRight');
  if (btnAvatarPosRight) {
    btnAvatarPosRight.addEventListener('click', () => {
      window.resumeData.basics.avatar_position = 'right';
      window.resumeData.basics.show_avatar = true;
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
      if (typeof showToast === 'function') showToast('已设为右对齐');
    });
  }

  const chkShowAvatar = document.getElementById('chkShowAvatar');
  if (chkShowAvatar) {
    chkShowAvatar.addEventListener('change', (e) => {
      window.resumeData.basics.show_avatar = e.target.checked;
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
      if (typeof showToast === 'function') showToast(e.target.checked ? '已开启头像' : '已隐藏头像');
    });
  }
}

function getContactValue(basics, id) {
  if (!basics || !basics.contacts) return '';
  const c = basics.contacts.find(x => x.id === id);
  return c ? c.value : '';
}

function setContactValue(basics, id, val) {
  if (!basics) return;
  if (!basics.contacts) basics.contacts = [];
  let c = basics.contacts.find(x => x.id === id);
  if (!c) {
    c = { id: id, value: val };
    basics.contacts.push(c);
  } else {
    c.value = val;
  }
}

function renderModulesList() {
  const modulesList = document.getElementById('modulesList');
  if (!modulesList || !window.resumeData) return;

  const sections = window.resumeData.sections || [];
  const activeModId = window.currentActiveModuleId || 'card-basics';

  // 1. 已启用的板块列表 (仅包含 visible !== false 的模块)
  let html = `
    <div class="module-card ${activeModId === 'card-basics' ? 'active' : ''}" data-card-id="card-basics" onclick="scrollToModule('card-basics', event)">
      <div class="module-info">
        <span class="module-icon">${UI_ICONS.user}</span>
        <span class="module-title">基本信息</span>
      </div>
      <label class="switch" title="基本信息为必选模块" onclick="event.stopPropagation()">
        <input type="checkbox" checked disabled>
        <span class="slider"></span>
      </label>
    </div>
  `;

  const activeSections = [];
  const disabledSections = [];

  sections.forEach((sec, idx) => {
    if (sec.visible !== false) {
      activeSections.push({ sec, idx });
    } else {
      disabledSections.push({ sec, idx });
    }
  });

  activeSections.forEach(({ sec, idx }) => {
    const icon = getModuleIcon(sec.type);
    const cardId = `card-sec-${sec.id || idx}`;
    html += `
      <div class="module-card ${activeModId === cardId ? 'active' : ''}" data-card-id="${cardId}" data-index="${idx}" draggable="true" onclick="scrollToModule('${cardId}', event)">
        <div class="module-info">
          <span class="module-drag-handle" title="按住拖拽排序" onclick="event.stopPropagation()">⠿</span>
          <span class="module-icon">${icon}</span>
          <span class="module-title" title="${esc(sec.title || '未命名')}">${esc(sec.title || '未命名')}</span>
        </div>
        <label class="switch" title="点击取消并移入下方可选模块" onclick="event.stopPropagation()">
          <input type="checkbox" checked data-toggle-index="${idx}">
          <span class="slider"></span>
        </label>
      </div>
    `;
  });

  // 2. 可选模块池 (包含被取消停用的模块 + 常用未添加预设)
  const candidatePresets = [
    { type: 'education', title: '教育经历', icon: UI_ICONS.gradCap || '' },
    { type: 'research', title: '研究经历', icon: UI_ICONS.search || '' },
    { type: 'portfolio', title: '作品集', icon: UI_ICONS.layers || '' },
    { type: 'certificates', title: '专业资质', icon: UI_ICONS.certificate || '' },
    { type: 'languages', title: '语言能力', icon: UI_ICONS.languages || '' },
    { type: 'custom', title: '其他经历', icon: UI_ICONS.sparkles || '' }
  ];

  const existingTypes = new Set(sections.map(s => s.type));
  const unaddedCandidates = candidatePresets.filter(c => !existingTypes.has(c.type));

  if (disabledSections.length > 0 || unaddedCandidates.length > 0) {
    html += `
      <div class="modules-group-label" style="margin-top:16px;margin-bottom:8px;font-size:12px;font-weight:700;color:var(--text-muted);">
        <span>可选模块</span>
      </div>
    `;

    // 优先渲染已存在但被停用的板块 (点击立即恢复到上方并滚动定位)
    disabledSections.forEach(({ sec, idx }) => {
      const icon = getModuleIcon(sec.type);
      html += `
        <div class="module-card disabled-module-card" style="opacity:0.75;background:#f8fafc;border:1px dashed var(--border);margin-bottom:6px;cursor:pointer;" onclick="enableExistingSection(${idx})">
          <div class="module-info">
            <span class="module-icon" style="opacity:0.6;">${icon}</span>
            <span class="module-title" style="color:var(--text-secondary);">${esc(sec.title || '未命名')}</span>
          </div>
          <label class="switch" title="点击启用该模块" onclick="event.stopPropagation()">
            <input type="checkbox" data-enable-index="${idx}">
            <span class="slider"></span>
          </label>
        </div>
      `;
    });

    // 渲染尚未添加的预设类型
    unaddedCandidates.forEach((cand) => {
      html += `
        <div class="module-card disabled-module-card" style="opacity:0.75;background:#f8fafc;border:1px dashed var(--border);margin-bottom:6px;cursor:pointer;" onclick="quickEnableCandidate('${cand.type}', '${cand.title}')">
          <div class="module-info">
            <span class="module-icon" style="opacity:0.6;">${cand.icon}</span>
            <span class="module-title" style="color:var(--text-secondary);">${cand.title}</span>
          </div>
          <label class="switch" title="点击添加并启用该模块" onclick="event.stopPropagation()">
            <input type="checkbox" onchange="quickEnableCandidate('${cand.type}', '${cand.title}')">
            <span class="slider"></span>
          </label>
        </div>
      `;
    });
  }

  modulesList.innerHTML = html;

  // 停用模块监听：取消后立即移入下方可选模块池
  modulesList.querySelectorAll('input[data-toggle-index]').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = Number(e.target.dataset.toggleIndex);
      window.resumeData.sections[idx].visible = e.target.checked;
      recordHistory(true);
      if (typeof renderAll === 'function') renderAll();
      saveData();
      if (typeof showToast === 'function') showToast(e.target.checked ? '模块已启用' : '模块已取消并移入下方可选模块');
    });
  });

  // 启用已停用模块监听
  modulesList.querySelectorAll('input[data-enable-index]').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = Number(e.target.dataset.enableIndex);
      enableExistingSection(idx);
    });
  });

  if (typeof setupModuleDrag === 'function') setupModuleDrag();
}

function getModuleIcon(type) {
  const icon = (function() {
    switch (type) {
      case 'education': case 'university': return UI_ICONS.gradCap;
      case 'skills': return UI_ICONS.code;
      case 'experience': return UI_ICONS.briefcase;
      case 'projects': return UI_ICONS.folder || UI_ICONS.code;
      case 'awards': return UI_ICONS.award;
      case 'portfolio': return UI_ICONS.layers;
      case 'certificates': return UI_ICONS.certificate || UI_ICONS.award;
      case 'languages': return UI_ICONS.languages || UI_ICONS.globe;
      case 'research': return UI_ICONS.search;
      default: return UI_ICONS.sparkles;
    }
  })();
  return icon || UI_ICONS.sparkles || '';
}

// 导出核心表单视图与模块列表方法至全局 window
window.toggleCardCollapse = toggleCardCollapse;
window.toggleEntryCollapse = toggleEntryCollapse;
window.expandAllCards = expandAllCards;
window.collapseAllCards = collapseAllCards;
window.syncBasicContact = syncBasicContact;
window.syncBasicJobIntent = syncBasicJobIntent;
window.syncBasicOther = syncBasicOther;
window.scrollToModule = scrollToModule;
window.renderFormView = renderFormView;
window.renderModulesList = renderModulesList;
window.getModuleIcon = getModuleIcon;
