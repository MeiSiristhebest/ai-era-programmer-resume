/**
 * AI 时代现代化程序员简历工作台 — 全局状态管理与双轨持久化引擎 (SSOT)
 * 支持 Bridge HTTP/SSE 实时双向同步 + 原生 File System Access API 本地直连
 */
window.resumeData = window.resumeData || null;
window.bridgeUrl = window.bridgeUrl || null;
window.isMarkdownView = window.isMarkdownView || false;
window.detectedGrammarFixes = window.detectedGrammarFixes || [];

let activeDirHandle = null;
let activeEventSource = null;
const HISTORY_LIMIT = 50;
let historyStack = [];
let historyIndex = -1;
let lastKeystrokeTime = 0;

// 保存防抖与串行队列（防止高频按键并发写坏文件）
let saveDebounceTimer = null;
let saveQueue = Promise.resolve();
let saveInFlight = 0;

// 历史记录栈 (50 步防抖撤销)
function initHistory(data) {
  if (!data) return;
  window.resumeData = data;
  historyStack = [JSON.parse(JSON.stringify(data))];
  historyIndex = 0;
  lastKeystrokeTime = 0;
  updateUndoRedoButtons();
}

function recordHistory(force = false) {
  const current = window.resumeData;
  if (!current) return;

  const now = Date.now();
  if (!force && now - lastKeystrokeTime < 800 && historyIndex >= 0) {
    historyStack[historyIndex] = JSON.parse(JSON.stringify(current));
    updateUndoRedoButtons();
    return;
  }
  lastKeystrokeTime = now;
  historyStack = historyStack.slice(0, historyIndex + 1);
  historyStack.push(JSON.parse(JSON.stringify(current)));
  if (historyStack.length > HISTORY_LIMIT) historyStack.shift();
  historyIndex = historyStack.length - 1;
  updateUndoRedoButtons();
}

function undo() {
  if (historyIndex > 0) {
    historyIndex--;
    window.resumeData = JSON.parse(JSON.stringify(historyStack[historyIndex]));
    if (typeof renderAll === 'function') renderAll();
    saveData(true);
    if (typeof showToast === 'function') showToast('已撤销');
    updateUndoRedoButtons();
  }
}

function redo() {
  if (historyIndex < historyStack.length - 1) {
    historyIndex++;
    window.resumeData = JSON.parse(JSON.stringify(historyStack[historyIndex]));
    if (typeof renderAll === 'function') renderAll();
    saveData(true);
    if (typeof showToast === 'function') showToast('已重做');
    updateUndoRedoButtons();
  }
}

function updateUndoRedoButtons() {
  const btnUndo = document.getElementById('btnUndo');
  const btnRedo = document.getElementById('btnRedo');
  if (btnUndo) btnUndo.disabled = (historyIndex <= 0);
  if (btnRedo) btnRedo.disabled = (historyIndex >= historyStack.length - 1);
}

// 状态同步 (Bridge SSE)
function startSSE() {
  const activeBridge = window.bridgeUrl;
  if (!activeBridge) return;
  if (activeEventSource) {
    try { activeEventSource.close(); } catch (e) {}
    activeEventSource = null;
  }

  setTimeout(() => {
    try {
      const sse = new EventSource(activeBridge + '/events');
      activeEventSource = sse;
      sse.addEventListener('update', async () => {
        try {
          // 回声抑制：自身正在保存时忽略推送，避免用磁盘旧值覆盖画布
          if (saveInFlight > 0) return;
          const vFile = window.resumeFile && window.resumeFile !== 'resume.json' ? window.resumeFile : '';
          const url = activeBridge + '/resume.json' + (vFile ? '?file=' + encodeURIComponent(vFile) : '');
          const res = await fetch(url, { cache: 'no-store' });
          if (res.ok) {
            const incoming = await res.json();
            // 内容无变化则跳过重渲染，避免无意义的整页刷屏
            if (JSON.stringify(incoming) === JSON.stringify(window.resumeData)) return;
            window.resumeData = incoming;
            recordHistory(true);
            if (typeof renderAll === 'function') renderAll();
            if (typeof showToast === 'function') showToast('已从本地 IDE 同步更新');
          }
        } catch (e) {
          console.warn('SSE 拉取当前版本失败:', e);
        }
      });
    } catch (e) {
      console.warn('SSE 连接初始化失败:', e);
    }
  }, 500);
}

// 实际执行串行落盘
async function flushSaveNow() {
  if (!window.resumeData) return;
  saveInFlight++;
  const saveBadge = document.getElementById('saveBadge');
  const saveText = document.getElementById('saveText');
  if (saveBadge) {
    saveBadge.classList.remove('save-error');
    saveBadge.classList.add('syncing');
  }
  if (saveText) saveText.textContent = '保存中...';

  const payload = JSON.stringify(window.resumeData, null, 2);
  let hasTarget = false;
  let hasError = false;

  try {
    // 1. 同步写回 Bridge
    const activeBridge = window.bridgeUrl;
    if (activeBridge) {
      hasTarget = true;
      try {
        const vFile = window.resumeFile && window.resumeFile !== 'resume.json' ? window.resumeFile : '';
        const saveUrl = activeBridge + '/save' + (vFile ? '?file=' + encodeURIComponent(vFile) : '');
        const res = await fetch(saveUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload
        });
        if (!res.ok) hasError = true;
      } catch (e) {
        hasError = true;
      }
    }

    // 2. 同步写回 File System Handle（按当前版本文件名写入，不写死主简历）
    if (activeDirHandle) {
      hasTarget = true;
      try {
        const targetName = (window.resumeFile && window.resumeFile.split('/').pop()) || 'resume.json';
        const fileHandle = await activeDirHandle.getFileHandle(targetName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(payload);
        await writable.close();
      } catch (e) {
        hasError = true;
      }
    }

    if (saveBadge) saveBadge.classList.remove('syncing');
    if (hasError) {
      if (saveBadge) saveBadge.classList.add('save-error');
      if (saveText) saveText.textContent = '保存失败';
      if (typeof showToast === 'function') showToast('本地同步失败，请检查 Bridge 服务或文件权限');
      return;
    }

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    if (saveText) {
      saveText.textContent = hasTarget ? `已保存 ${timeStr}` : `暂存内存 ${timeStr}`;
    }
  } finally {
    saveInFlight = Math.max(0, saveInFlight - 1);
  }
}

// 保存数据（默认 300ms 防抖，支持 immediate 立即落盘，严格串行化）
function saveData(immediate = false) {
  if (!window.resumeData) return;
  if (saveDebounceTimer) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
  }

  const enqueue = () => {
    saveQueue = saveQueue.then(() => flushSaveNow()).catch(() => {});
    return saveQueue;
  };

  if (immediate) {
    return enqueue();
  }
  saveDebounceTimer = setTimeout(() => {
    saveDebounceTimer = null;
    enqueue();
  }, 300);
}

// 导入本地 JSON
function loadFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      initHistory(parsed);
      if (typeof renderAll === 'function') renderAll();
      saveData(true);
      if (typeof showToast === 'function') showToast('成功导入简历');
    } catch (err) {
      if (typeof showToast === 'function') showToast('JSON 格式错误：' + err.message);
    }
  };
  reader.readAsText(file);
}

// File System Access API 辅助 (Chrome / Edge 直连本地目录)
function getDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('ResumeStudioDB', 1);
    req.onupgradeneeded = (e) => e.target.result.createObjectStore('handles');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tryInitDirectoryHandle() {
  try {
    const db = await getDB();
    const tx = db.transaction('handles', 'readonly');
    const req = tx.objectStore('handles').get('activeDir');
    req.onsuccess = async () => {
      if (req.result) {
        activeDirHandle = req.result;
        const btnConnect = document.getElementById('btnConnectFolder');
        if (btnConnect) {
          btnConnect.classList.add('btn-active');
          const safeName = typeof esc === 'function' ? esc(activeDirHandle.name) : activeDirHandle.name;
          btnConnect.innerHTML = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><circle cx="12" cy="13" r="2"/></svg> <span>${safeName}</span>`;
        }
      }
    };
  } catch (e) {}
}

async function connectDirectoryPicker() {
  if (!('showDirectoryPicker' in window)) {
    if (typeof showToast === 'function') showToast('当前浏览器不支持 File System API，请使用 Chrome 或 Edge');
    return;
  }
  try {
    const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
    activeDirHandle = dirHandle;
    const db = await getDB();
    const tx = db.transaction('handles', 'readwrite');
    tx.objectStore('handles').put(dirHandle, 'activeDir');

    const btnConnect = document.getElementById('btnConnectFolder');
    if (btnConnect) {
      btnConnect.classList.add('btn-active');
      const safeName = typeof esc === 'function' ? esc(dirHandle.name) : dirHandle.name;
      btnConnect.innerHTML = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/><circle cx="12" cy="13" r="2"/></svg> <span>${safeName}</span>`;
    }

    try {
      const targetName = (window.resumeFile && window.resumeFile.split('/').pop()) || 'resume.json';
      const fileHandle = await dirHandle.getFileHandle(targetName, { create: false });
      const file = await fileHandle.getFile();
      const text = await file.text();
      initHistory(JSON.parse(text));
      if (typeof renderAll === 'function') renderAll();
      if (typeof showToast === 'function') showToast(`已成功直连本地目录：${dirHandle.name}`);
    } catch (err) {
      if (window.resumeData) {
        saveData(true);
        if (typeof showToast === 'function') showToast(`已在目录 "${dirHandle.name}" 创建当前版本文件`);
      }
    }
  } catch (e) {
    if (e.name !== 'AbortError') console.error(e);
  }
}

// 通用联系方式与亮点标签快捷库（纯正 Lucide 权威图标规范）
const DEFAULT_CONTACT_PRESETS = [
  { label: 'GitHub', icon: 'github', placeholder: 'github.com/username' },
  { label: '个人主页', icon: 'globe', placeholder: 'https://yourwebsite.com' },
  { label: '微信号', icon: 'wechat', placeholder: '微信号 / 手机同号' },
  { label: '知乎', icon: 'globe', placeholder: 'zhihu.com/people/username' },
  { label: 'LeetCode', icon: 'code', placeholder: 'leetcode.cn/u/username' },
  { label: '技术博客', icon: 'globe', placeholder: 'blog.yourdomain.com' },
  { label: '作品集', icon: 'layers', placeholder: 'demo.yourdomain.com' }
];

const DEFAULT_BADGE_PRESETS = [
  { text: '校级一等奖学金（专业前 5%）', icon: 'award', style: 'solid', label: '荣誉奖项' },
  { text: '上游开源生态核心 Contributor', icon: 'github', style: 'solid', label: '开源贡献' },
  { text: '高并发核心链路治理 (3,000+ QPS)', icon: 'code', style: 'solid', label: '核心实战' },
  { text: 'ACM / 程序设计竞赛获奖', icon: 'award', style: 'solid', label: '算法竞赛' },
  { text: '大模型 Agent / RAG 架构实战', icon: 'sparkles', style: 'solid', label: 'AI 实战' }
];

function getCustomContactPresets() {
  try {
    const raw = localStorage.getItem('resume_studio_contact_presets');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [...DEFAULT_CONTACT_PRESETS];
}

function saveCustomContactPresets(presets) {
  try {
    localStorage.setItem('resume_studio_contact_presets', JSON.stringify(presets));
  } catch (e) {}
}

function getCustomBadgePresets() {
  try {
    const raw = localStorage.getItem('resume_studio_badge_presets');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [...DEFAULT_BADGE_PRESETS];
}

function saveCustomBadgePresets(presets) {
  try {
    localStorage.setItem('resume_studio_badge_presets', JSON.stringify(presets));
  } catch (e) {}
}

// ── 统一数据状态管理中心 (SSOT Store) ──
const ResumeStore = {
  getData() {
    return window.resumeData;
  },

  setData(data, isMajor = true) {
    window.resumeData = data;
    this.notifyChange(isMajor);
  },

  get(path, defaultVal = '') {
    const data = this.getData();
    if (!data || !path) return defaultVal;
    const parts = path.split('.');
    let curr = data;
    for (const p of parts) {
      if (curr === undefined || curr === null) return defaultVal;
      curr = curr[p];
    }
    return curr !== undefined && curr !== null ? curr : defaultVal;
  },

  set(path, val, notify = true) {
    const data = this.getData();
    if (!data || !path) return;
    const parts = path.split('.');
    let curr = data;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!curr[p] || typeof curr[p] !== 'object') {
        curr[p] = isNaN(parts[i + 1]) ? {} : [];
      }
      curr = curr[p];
    }
    curr[parts[parts.length - 1]] = val;
    if (notify) {
      this.notifyChange(false);
    }
  },

  setBasicField(field, val, notify = true) {
    const data = this.getData();
    if (!data) return;
    if (!data.basics) data.basics = {};

    const cleanVal = typeof val === 'string' ? val.trim() : val;
    data.basics[field] = cleanVal;

    // 清理历史残留的冗余多头定义，确保单一数据真相源 (SSOT)
    if (field === 'city' && 'expected_city' in data.basics) delete data.basics.expected_city;
    if (field === 'expected_salary' && 'salary' in data.basics) delete data.basics.salary;
    if (field === 'target_position' && data.meta && 'target_position' in data.meta) {
      delete data.meta.target_position;
    }

    if (notify) {
      this.notifyChange(false);
    }
  },

  clearBasicField(field, notify = true) {
    const data = this.getData();
    if (!data || !data.basics) return;
    delete data.basics[field];
    if (field === 'city') delete data.basics.expected_city;
    if (field === 'expected_salary') delete data.basics.salary;
    if (field === 'target_position' && data.meta) delete data.meta.target_position;
    if (notify) {
      this.notifyChange(false);
    }
  },

  notifyChange(isMajor = false) {
    if (typeof recordHistory === 'function') recordHistory(isMajor);
    if (isMajor) {
      if (typeof renderAll === 'function') renderAll();
    } else {
      if (typeof renderCanvas === 'function') renderCanvas();
      if (typeof updateFillRadar === 'function') updateFillRadar();
    }
    if (typeof saveData === 'function') saveData(isMajor);
  }
};

function setByPath(obj, path, val) {
  if (obj === window.resumeData && window.ResumeStore) {
    window.ResumeStore.set(path, val, false);
    return;
  }
  if (!obj || !path) return;
  const parts = path.split('.');
  let curr = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!curr[p] || typeof curr[p] !== 'object') {
      curr[p] = isNaN(parts[i + 1]) ? {} : [];
    }
    curr = curr[p];
  }
  curr[parts[parts.length - 1]] = val;
}

function getByPath(obj, path, defaultVal = '') {
  if (obj === window.resumeData && window.ResumeStore) {
    return window.ResumeStore.get(path, defaultVal);
  }
  if (!obj || !path) return defaultVal;
  const parts = path.split('.');
  let curr = obj;
  for (const p of parts) {
    if (curr === undefined || curr === null) return defaultVal;
    curr = curr[p];
  }
  return curr !== undefined && curr !== null ? curr : defaultVal;
}

window.ResumeStore = ResumeStore;
window.setByPath = setByPath;
window.getByPath = getByPath;
window.initHistory = initHistory;
window.recordHistory = recordHistory;
window.undo = undo;
window.redo = redo;
window.saveData = saveData;
window.loadFile = loadFile;
window.startSSE = startSSE;
window.connectDirectoryPicker = connectDirectoryPicker;
window.tryInitDirectoryHandle = tryInitDirectoryHandle;
window.getCustomContactPresets = getCustomContactPresets;
window.saveCustomContactPresets = saveCustomContactPresets;
window.getCustomBadgePresets = getCustomBadgePresets;
window.saveCustomBadgePresets = saveCustomBadgePresets;
