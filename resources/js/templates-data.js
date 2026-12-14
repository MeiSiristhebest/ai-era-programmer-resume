/**
 * AI 时代现代化程序员简历工作台 — 8 套大厂主流模板库元数据与画廊渲染引擎
 */
const TEMPLATES_CATALOG = [
  {
    id: 'flagship',
    name: '大厂旗舰 Flagship',
    en: 'Targeted Flagship',
    tag: '旗舰',
    tagClass: 'tag-recommended',
    desc: '单列居左 · 蓝白渐变主线 · 品牌竖线与技术胶囊',
    thumbType: 'flagship'
  },
  {
    id: 'classic',
    name: '经典极简 Classic',
    en: 'Classic Minimalist',
    tag: '通用',
    tagClass: 'tag-recommended',
    desc: '单列居左 · 细实线分割 · 高密度清晰信息层级',
    thumbType: 'classic'
  },
  {
    id: 'banner',
    name: '顶栏色块 Banner',
    en: 'Hero Banner',
    tag: '顶栏',
    tagClass: 'tag-hot',
    desc: '全宽沉浸顶栏 · 白字反显 · 高视觉聚焦',
    thumbType: 'banner'
  },
  {
    id: 'sidebar',
    name: '左右双栏 Sidebar',
    en: 'Two-Column Split',
    tag: '双栏',
    tagClass: 'tag-dense',
    desc: '3:7 双栏 · 左侧信息与技能 · 右侧主经历流',
    thumbType: 'sidebar'
  },
  {
    id: 'timeline',
    name: '时间轴轨迹 Timeline',
    en: 'Milestone Timeline',
    tag: '时间轴',
    tagClass: 'tag-timeline',
    desc: '单列垂直时间轴 · 里程碑圆形节点',
    thumbType: 'timeline'
  },
  {
    id: 'elegant',
    name: '高雅居中 Elegant',
    en: 'Executive Centered',
    tag: '居中',
    tagClass: 'tag-foreign',
    desc: '对称居中 · 翼状渐变分割线 · 舒朗字距',
    thumbType: 'elegant'
  },
  {
    id: 'pill',
    name: '胶囊标头 Pill',
    en: 'Capsule Badges',
    tag: '胶囊',
    tagClass: 'tag-pill',
    desc: '圆角胶囊标题 · 实体底色 · 明确模块界限',
    thumbType: 'pill'
  },
  {
    id: 'swiss',
    name: '瑞士排版 Swiss Grid',
    en: 'Swiss International',
    tag: '瑞士',
    tagClass: 'tag-swiss',
    desc: '网格结构 · 编号索引 · 粗黑字重与粗分割线',
    thumbType: 'swiss'
  }
];

function getThumbWireframe(thumbType) {
  switch (thumbType) {
    case 'flagship':
      return `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px;">
          <div style="display:flex;flex-direction:column;gap:3px;flex:1;">
            <div style="display:flex;align-items:baseline;gap:4px;">
              <div style="width:42px;height:7px;background:#0f172a;border-radius:2px;"></div>
              <div style="width:62px;height:5px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:2px;"></div>
            </div>
            <div style="width:110px;height:3.5px;background:#94a3b8;border-radius:1px;"></div>
          </div>
        </div>
        <div style="height:2px;background:linear-gradient(90deg, var(--brand) 0%, #3b82f6 55%, #93c5fd 100%);margin-bottom:4px;"></div>
        <div style="width:100%;height:10px;background:#f8fafc;border-left:2.5px solid var(--brand);border-radius:1px;margin-bottom:5px;"></div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;align-items:center;gap:4px;">
            <div style="width:2.5px;height:7px;background:var(--brand);border-radius:1px;"></div>
            <div style="width:36px;height:5px;background:#1e3a8a;border-radius:1px;"></div>
            <div style="flex:1;height:1px;background:#cbd5e1;"></div>
          </div>
          <div style="width:100%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
          <div style="width:85%;height:3px;background:#e2e8f0;border-radius:1px;"></div>
        </div>
      `;
    case 'classic':
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <div style="display:flex;flex-direction:column;gap:3px;flex:1;">
            <div style="width:50px;height:7px;background:#0f172a;border-radius:2px;"></div>
            <div style="width:90px;height:4px;background:#94a3b8;border-radius:1px;"></div>
          </div>
          <div style="width:16px;height:20px;border:1px solid #cbd5e1;border-radius:2px;background:#e2e8f0;"></div>
        </div>
        <div style="height:2px;background:var(--brand);margin-bottom:6px;"></div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;align-items:center;gap:4px;">
            <div style="width:2px;height:8px;background:var(--brand);"></div>
            <div style="width:40px;height:5px;background:var(--brand);border-radius:1px;"></div>
            <div style="flex:1;height:1px;background:#e2e8f0;"></div>
          </div>
          <div style="width:100%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
          <div style="width:85%;height:3px;background:#e2e8f0;border-radius:1px;"></div>
          <div style="display:flex;align-items:center;gap:4px;margin-top:2px;">
            <div style="width:2px;height:8px;background:var(--brand);"></div>
            <div style="width:40px;height:5px;background:var(--brand);border-radius:1px;"></div>
            <div style="flex:1;height:1px;background:#e2e8f0;"></div>
          </div>
          <div style="width:92%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
        </div>
      `;
    case 'banner':
      return `
        <div style="background:var(--brand);border-radius:4px;padding:6px 8px;display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <div style="display:flex;flex-direction:column;gap:3px;">
            <div style="width:45px;height:6px;background:#ffffff;border-radius:1px;"></div>
            <div style="width:80px;height:3px;background:rgba(255,255,255,0.7);border-radius:1px;"></div>
          </div>
          <div style="width:16px;height:20px;border:1.5px solid rgba(255,255,255,0.9);border-radius:2px;background:rgba(255,255,255,0.3);"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;align-items:center;gap:4px;">
            <div style="width:5px;height:5px;border-radius:50%;background:var(--brand);"></div>
            <div style="width:42px;height:5px;background:var(--brand);border-radius:1px;"></div>
            <div style="flex:1;height:1px;background:var(--brand-border);"></div>
          </div>
          <div style="width:95%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
          <div style="width:80%;height:3px;background:#e2e8f0;border-radius:1px;"></div>
        </div>
      `;
    case 'sidebar':
      return `
        <div style="display:flex;height:100%;border-radius:3px;overflow:hidden;border:1px solid #e2e8f0;">
          <div style="width:34%;background:var(--brand-light);padding:6px;display:flex;flex-direction:column;align-items:center;gap:4px;border-right:1px solid var(--brand-border);">
            <div style="width:16px;height:16px;border-radius:50%;background:var(--brand);opacity:0.6;"></div>
            <div style="width:30px;height:4px;background:#0f172a;border-radius:1px;"></div>
            <div style="width:24px;height:3px;background:#94a3b8;border-radius:1px;"></div>
            <div style="width:100%;height:1px;background:var(--brand-border);margin:2px 0;"></div>
            <div style="width:28px;height:3px;background:var(--brand);border-radius:1px;"></div>
          </div>
          <div style="flex:1;padding:6px;background:#ffffff;display:flex;flex-direction:column;gap:4px;">
            <div style="display:flex;align-items:center;gap:3px;">
              <div style="width:35px;height:5px;background:var(--brand);border-radius:1px;"></div>
              <div style="flex:1;height:1px;background:#e2e8f0;"></div>
            </div>
            <div style="width:100%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
            <div style="width:88%;height:3px;background:#e2e8f0;border-radius:1px;"></div>
            <div style="display:flex;align-items:center;gap:3px;margin-top:2px;">
              <div style="width:35px;height:5px;background:var(--brand);border-radius:1px;"></div>
              <div style="flex:1;height:1px;background:#e2e8f0;"></div>
            </div>
            <div style="width:95%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
          </div>
        </div>
      `;
    case 'timeline':
      return `
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <div style="width:50px;height:7px;background:#0f172a;border-radius:2px;"></div>
          <div style="width:60px;height:4px;background:#94a3b8;border-radius:1px;"></div>
        </div>
        <div style="height:1px;background:#e2e8f0;margin-bottom:6px;"></div>
        <div style="position:relative;margin-left:6px;padding-left:10px;border-left:2px solid var(--brand);display:flex;flex-direction:column;gap:6px;">
          <div style="position:relative;">
            <div style="position:absolute;left:-14px;top:1px;width:6px;height:6px;border-radius:50%;background:var(--brand);border:1.5px solid #ffffff;"></div>
            <div style="width:50px;height:5px;background:#0f172a;border-radius:1px;margin-bottom:2px;"></div>
            <div style="width:90%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
          </div>
          <div style="position:relative;">
            <div style="position:absolute;left:-14px;top:1px;width:6px;height:6px;border-radius:50%;background:var(--brand);border:1.5px solid #ffffff;"></div>
            <div style="width:45px;height:5px;background:#0f172a;border-radius:1px;margin-bottom:2px;"></div>
            <div style="width:80%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
          </div>
        </div>
      `;
    case 'elegant':
      return `
        <div style="display:flex;flex-direction:column;align-items:center;gap:3px;margin-bottom:5px;">
          <div style="width:55px;height:7px;background:#0f172a;border-radius:1px;"></div>
          <div style="width:85px;height:4px;background:#94a3b8;border-radius:1px;"></div>
          <div style="width:60%;height:1px;background:linear-gradient(90deg, transparent, var(--brand-border), transparent);margin-top:2px;"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          <div style="display:flex;align-items:center;gap:6px;">
            <div style="flex:1;height:1px;background:linear-gradient(90deg, transparent, var(--brand-border));"></div>
            <div style="width:40px;height:5px;background:var(--brand);border-radius:1px;"></div>
            <div style="flex:1;height:1px;background:linear-gradient(90deg, var(--brand-border), transparent);"></div>
          </div>
          <div style="width:90%;height:3px;background:#cbd5e1;border-radius:1px;margin:0 auto;"></div>
          <div style="width:75%;height:3px;background:#e2e8f0;border-radius:1px;margin:0 auto;"></div>
        </div>
      `;
    case 'pill':
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
          <div style="width:50px;height:7px;background:#0f172a;border-radius:2px;"></div>
          <div style="width:70px;height:4px;background:#94a3b8;border-radius:1px;"></div>
        </div>
        <div style="height:1px;background:#e2e8f0;margin-bottom:6px;"></div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <div style="display:flex;align-items:center;gap:5px;">
            <div style="padding:1px 6px;border-radius:8px;background:var(--brand);width:40px;height:9px;"></div>
            <div style="flex:1;height:1px;background:var(--brand-border);border-top:1px dashed var(--brand-border);"></div>
          </div>
          <div style="width:95%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
          <div style="display:flex;align-items:center;gap:5px;margin-top:2px;">
            <div style="padding:1px 6px;border-radius:8px;background:var(--brand);width:40px;height:9px;"></div>
            <div style="flex:1;height:1px;background:var(--brand-border);border-top:1px dashed var(--brand-border);"></div>
          </div>
          <div style="width:85%;height:3px;background:#cbd5e1;border-radius:1px;"></div>
        </div>
      `;
    case 'swiss':
      return `
        <div style="display:flex;justify-content:space-between;align-items:flex-end;padding-bottom:3px;border-bottom:2px solid #0f172a;margin-bottom:5px;">
          <div style="width:65px;height:9px;background:#0f172a;border-radius:1px;"></div>
          <div style="width:50px;height:4px;background:#475569;border-radius:1px;"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <div style="display:flex;align-items:baseline;gap:4px;border-bottom:1.5px solid #0f172a;padding-bottom:1px;">
            <div style="width:12px;height:6px;background:var(--brand);border-radius:1px;"></div>
            <div style="width:45px;height:6px;background:#0f172a;border-radius:1px;"></div>
          </div>
          <div style="width:100%;height:3px;background:#0f172a;border-radius:0;"></div>
          <div style="width:90%;height:3px;background:#64748b;border-radius:0;"></div>
          <div style="display:flex;align-items:baseline;gap:4px;border-bottom:1.5px solid #0f172a;padding-bottom:1px;margin-top:2px;">
            <div style="width:12px;height:6px;background:var(--brand);border-radius:1px;"></div>
            <div style="width:45px;height:6px;background:#0f172a;border-radius:1px;"></div>
          </div>
          <div style="width:95%;height:3px;background:#64748b;border-radius:0;"></div>
        </div>
      `;
    default:
      return '';
  }
}

function switchTemplate(tplId) {
  if (window.ResumeStore) {
    window.ResumeStore.set('meta.template', tplId, false);
  } else if (window.resumeData && window.resumeData.meta) {
    window.resumeData.meta.template = tplId;
  }
  const selectTemplate = document.getElementById('selectTemplate');
  if (selectTemplate) selectTemplate.value = tplId;
  if (typeof recordHistory === 'function') recordHistory(true);
  if (typeof renderCanvas === 'function') renderCanvas();
  if (typeof updateFillRadar === 'function') updateFillRadar();
  if (typeof saveData === 'function') saveData();
  const tplObj = TEMPLATES_CATALOG.find(t => t.id === tplId);
  if (typeof showToast === 'function') {
    showToast('已切换至「' + (tplObj?.name || tplId) + '」模版！');
  }
}
window.switchTemplate = switchTemplate;

function renderTemplateGallery() {
  const galleryGrid = document.getElementById('galleryGrid');
  if (!galleryGrid) return;

  const currentTpl = (window.resumeData?.meta?.template) || 'classic';
  let html = '';
  TEMPLATES_CATALOG.forEach(tpl => {
    const isActive = tpl.id === currentTpl;
    const activeClass = isActive ? 'active' : '';
    const btnText = isActive ? '当前使用' : '应用';
    const btnClass = isActive ? 'btn-primary' : '';

    html += `
      <div class="gallery-card ${activeClass}" data-tpl="${tpl.id}">
        <div class="gallery-card-thumb tpl-thumb-${tpl.thumbType}">
          ${getThumbWireframe(tpl.thumbType)}
        </div>
        <div class="gallery-card-info" style="padding:10px 12px;display:flex;flex-direction:column;gap:4px;">
          <div class="gallery-card-header" style="display:flex;align-items:center;justify-content:space-between;">
            <span class="gallery-card-title" style="font-size:12.5px;font-weight:700;color:var(--text-primary);">${esc(tpl.name)}</span>
            <span class="gallery-tag ${tpl.tagClass}" style="font-size:10px;padding:1px 6px;border-radius:3px;background:#eff6ff;color:var(--brand);font-weight:600;">${esc(tpl.tag)}</span>
          </div>
          <div class="gallery-card-desc" style="font-size:11px;color:var(--text-muted);line-height:1.4;margin:4px 0 8px;">${esc(tpl.desc)}</div>
          <button class="btn btn-sm ${btnClass} gallery-apply-btn">${btnText}</button>
        </div>
      </div>
    `;
  });
  galleryGrid.innerHTML = html;

  galleryGrid.querySelectorAll('.gallery-card').forEach(card => {
    card.addEventListener('click', () => {
      const tplId = card.dataset.tpl;
      switchTemplate(tplId);
      renderTemplateGallery();
    });
  });
}

window.TEMPLATES_CATALOG = TEMPLATES_CATALOG;
window.renderTemplateGallery = renderTemplateGallery;
