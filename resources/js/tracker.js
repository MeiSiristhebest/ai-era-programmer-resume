/**
 * 投递追踪
 *
 * 只做一件事：记住「投了谁、用哪版简历、现在到哪一步、下次什么时候要跟进」。
 * 数据存浏览器 localStorage（不上传、不同步），需要备份就导出 CSV。
 *
 * 为什么不做「自动抓进度」：招聘系统的状态只有你自己知道，抓取既不准也不合法，
 * 与其给一个假进度，不如让你花 10 秒点两下。
 */
(function () {
  'use strict';

  const KEY = 'resume.tracker.v1';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const STAGES = ['待投', '已投', '笔试', '一面', '二面', '三面', 'HR 面', 'Offer', '已终止'];
  const CLOSED = new Set(['Offer', '已终止']);

  let rows = [];
  let editingId = null;

  const $ = id => document.getElementById(id);
  const todayStr = () => new Date().toISOString().slice(0, 10);

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      rows = Array.isArray(raw) ? raw : [];
    } catch (e) {
      rows = [];
    }
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(rows));
  }

  function sortRows() {
    rows.sort((a, b) => String(b.sent || '').localeCompare(String(a.sent || '')));
  }

  function stageClass(stage) {
    if (stage === 'Offer') return 'pill offer';
    if (stage === '已终止') return 'pill dead';
    if (/面|笔试/.test(stage)) return 'pill interview';
    return 'pill';
  }

  function stats() {
    const total = rows.length;
    const active = rows.filter(r => !CLOSED.has(r.stage) && r.stage !== '待投').length;
    const interviewing = rows.filter(r => /面|笔试/.test(r.stage)).length;
    const offers = rows.filter(r => r.stage === 'Offer').length;
    const overdue = rows.filter(r => r.next && r.next < todayStr() && !CLOSED.has(r.stage)).length;
    const cards = [
      ['总投递', total],
      ['进行中', active],
      ['面试/笔试中', interviewing],
      ['Offer', offers],
      ['逾期未跟进', overdue]
    ];
    $('stats').innerHTML = cards.map(([label, value]) =>
      `<div class="stat"><b${label === '逾期未跟进' && value ? ' style="color:#b91c1c"' : ''}>${value}</b><span>${label}</span></div>`
    ).join('');
  }

  function renderTable() {
    const wrap = $('tableWrap');
    if (!rows.length) {
      wrap.innerHTML = '<div class="empty">还没有记录。上面填一行「公司 + 岗位 + 投递日期」就能开始。</div>';
      return;
    }
    const head = '<tr><th>公司</th><th>岗位</th><th>城市</th><th>渠道</th><th>版本</th><th>阶段</th><th>投递</th><th>下次跟进</th><th>复盘</th><th></th></tr>';
    const body = rows.map(r => {
      const overdue = r.next && r.next < todayStr() && !CLOSED.has(r.stage);
      return `<tr>
        <td><b>${esc(r.company)}</b></td>
        <td>${esc(r.role || '')}</td>
        <td>${esc(r.city || '')}</td>
        <td>${esc(r.channel || '')}</td>
        <td class="muted">${esc(shortVersion(r.version))}</td>
        <td><span class="${stageClass(r.stage)}">${esc(r.stage || '待投')}</span></td>
        <td>${esc(r.sent || '')}</td>
        <td class="${overdue ? 'due' : ''}">${esc(r.next || '')}</td>
        <td class="muted">${esc(r.note || '')}</td>
        <td class="row-ops">
          <button type="button" data-edit="${r.id}">编辑</button>
          <button type="button" data-del="${r.id}">删除</button>
        </td>
      </tr>`;
    }).join('');
    wrap.innerHTML = `<table><thead>${head}</thead><tbody>${body}</tbody></table>`;
  }

  function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function shortVersion(file) {
    if (!file || file === 'resume.json') return '主版本';
    return String(file).replace(/^versions\//, '').replace(/\.json$/, '');
  }

  function render() {
    sortRows();
    stats();
    renderTable();
  }

  function resetForm() {
    editingId = null;
    ['f-company', 'f-role', 'f-city', 'f-note'].forEach(id => { $(id).value = ''; });
    $('f-sent').value = todayStr();
    $('f-next').value = '';
    $('f-stage').value = '已投';
    $('f-channel').value = '官网';
    $('btnSave').textContent = '保存记录';
  }

  function onSubmit(e) {
    e.preventDefault();
    const row = {
      id: editingId || 'r' + Date.now().toString(36),
      company: $('f-company').value.trim(),
      role: $('f-role').value.trim(),
      city: $('f-city').value.trim(),
      channel: $('f-channel').value,
      version: $('f-version').value || 'resume.json',
      stage: $('f-stage').value,
      sent: $('f-sent').value,
      next: $('f-next').value,
      note: $('f-note').value.trim()
    };
    if (!row.company) return;
    if (editingId) {
      rows = rows.map(r => (r.id === editingId ? row : r));
    } else {
      rows.push(row);
    }
    save();
    resetForm();
    render();
  }

  function edit(id) {
    const row = rows.find(r => r.id === id);
    if (!row) return;
    editingId = id;
    $('f-company').value = row.company || '';
    $('f-role').value = row.role || '';
    $('f-city').value = row.city || '';
    $('f-channel').value = row.channel || '官网';
    $('f-stage').value = row.stage || '已投';
    $('f-sent').value = row.sent || '';
    $('f-next').value = row.next || '';
    $('f-note').value = row.note || '';
    if ([...$('f-version').options].some(o => o.value === row.version)) $('f-version').value = row.version;
    $('btnSave').textContent = '更新记录';
    $('f-company').focus();
  }

  function remove(id) {
    const row = rows.find(r => r.id === id);
    if (!row) return;
    if (!confirm(`删除「${row.company} · ${row.role || '未填岗位'}」这条记录？`)) return;
    rows = rows.filter(r => r.id !== id);
    save();
    render();
  }

  function exportCsv() {
    if (!rows.length) { alert('还没有记录可导出'); return; }
    const cols = ['company', 'role', 'city', 'channel', 'version', 'stage', 'sent', 'next', 'note'];
    const header = ['公司', '岗位', '城市', '渠道', '简历版本', '阶段', '投递日期', '下次跟进', '复盘'];
    const lines = [header.join(',')].concat(rows.map(r => cols.map(c => {
      const v = String(r[c] == null ? '' : r[c]).replace(/"/g, '""');
      return /[",\n]/.test(v) ? `"${v}"` : v;
    }).join(',')));
    // 带 BOM，Excel 直接打开不乱码
    const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `投递记录-${todayStr()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  async function fillVersions() {
    const select = $('f-version');
    if (!select) return;
    try {
      const res = await fetch((window.bridgeUrl || '') + '/versions', { cache: 'no-store' });
      if (!res.ok) return;
      const items = await res.json();
      if (!Array.isArray(items) || !items.length) return;
      select.textContent = '';
      for (const it of items) {
        const tag = it.language === 'en' ? 'EN' : '中';
        const opt = document.createElement('option');
        opt.value = it.file;
        opt.textContent = `${tag} · ${it.label}`;
        select.appendChild(opt);
      }
    } catch (e) {
      // 没有 Bridge 也能用，只是版本下拉只有「主版本」
    }
  }

  function init() {
    load();
    resetForm();
    render();
    fillVersions();

    $('editForm').addEventListener('submit', onSubmit);
    $('btnReset').addEventListener('click', resetForm);
    $('btnExport').addEventListener('click', exportCsv);
    $('tableWrap').addEventListener('click', e => {
      const editId = e.target.getAttribute && e.target.getAttribute('data-edit');
      const delId = e.target.getAttribute && e.target.getAttribute('data-del');
      if (editId) edit(editId);
      if (delId) remove(delId);
    });
  }

  root.Tracker = { STAGES, load, save, stats, exportCsv, _rows: () => rows };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', init);
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Tracker;
})();