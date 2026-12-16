/**
 * 多版本管理（一岗一份简历）
 *
 * 版本就是磁盘上的一个 JSON：`resume.json` 是主版本，`versions/<slug>.json` 是分版本。
 * 版本清单不手写，由 Bridge 扫描目录现读（`GET /versions`），读的是每份文件里的
 * `meta.label` / `meta.language`，所以加文件即出现，删文件即消失。
 *
 * 切换版本靠 URL 参数 `?v=versions/xxx.json`，刷新即生效——比在内存里换对象可靠：
 * 画布、模板、字体、页数统计全都按新数据重新渲染，不会残留上一版的状态。
 */
(function () {
  'use strict';

  const RESERVED = ['resume.json', 'versions/index.json'];
  const root = typeof window !== 'undefined' ? window : globalThis;
  let items = [];

  function bridge() {
    return root.bridgeUrl || '';
  }

  function current() {
    return root.resumeFile || 'resume.json';
  }

  function slugify(text) {
    const base = String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '');
    // 文件名只允许 ASCII，中文名退回时间戳
    return /^[a-z0-9-]+$/.test(base) ? base.slice(0, 40) : 'v' + Date.now();
  }

  async function list() {
    if (!bridge()) return [];
    const res = await fetch(bridge() + '/versions', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  function render(select) {
    select.textContent = '';
    const cur = current();
    for (const it of items) {
      const tag = it.language === 'en' ? 'EN' : '中';
      const opt = document.createElement('option');
      opt.value = it.file;
      opt.textContent = `${tag} · ${it.label}`;
      if (it.file === cur) opt.selected = true;
      select.appendChild(opt);
    }
    select.style.display = items.length > 1 ? '' : 'none';
    select.title = items.map(it => `${it.label}（${it.target || '未填目标岗'}）`).join('\n');
  }

  async function refresh() {
    const select = document.getElementById('selectVersion');
    if (!select) return;
    try {
      items = await list();
      render(select);
    } catch (e) {
      select.style.display = 'none';
    }
  }

  async function saveAs() {
    if (!bridge()) {
      alert('另存为版本需要本地 Bridge：python3 scripts/bridge.py --dir resources');
      return;
    }
    const label = prompt('新版本名称（例如：字节 后端 / 腾讯 IEG / 英文通用版）');
    if (!label) return;
    const slug = slugify(label);
    const file = `versions/${slug}.json`;
    if (RESERVED.includes(file)) return;

    const data = JSON.parse(JSON.stringify(root.resumeData || {}));
    data.meta = Object.assign({}, data.meta, {
      label: label,
      language: /english|en\b/i.test(label) ? 'en' : (data.meta && data.meta.language) || 'zh'
    });

    try {
      const res = await fetch(bridge() + '/save?file=' + encodeURIComponent(file), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data, null, 2)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      root.resumeFile = file;
      location.search = '?v=' + encodeURIComponent(file);
    } catch (e) {
      alert('另存失败：' + e.message);
    }
  }

  function init() {
    const select = document.getElementById('selectVersion');
    if (!select) return;
    select.addEventListener('change', () => {
      const file = select.value;
      if (!file || file === current()) return;
      // 记住用户显式选择的版本；切回主版本时清除记忆，避免下次进来又被带回旧版本
      try { localStorage.setItem('workbench_last_version', file === 'resume.json' ? '' : file); } catch (e) {}
      location.search = file === 'resume.json' ? '' : '?v=' + encodeURIComponent(file);
    });

    const btn = document.getElementById('btnSaveAsVersion');
    if (btn) btn.addEventListener('click', e => { e.preventDefault(); saveAs(); });

    // 等 app.js 把 bridgeUrl 探出来再拉清单
    let tries = 0;
    const tick = () => {
      if (bridge()) { refresh(); return; }
      if (tries++ < 20) setTimeout(tick, 150);
      else select.style.display = 'none';
    };
    tick();
  }

  root.Versions = { refresh, saveAs, current };
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', init);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Versions;
})();