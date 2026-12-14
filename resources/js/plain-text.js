/**
 * 纯文本导出
 *
 * 用途只有一个：有些网申表单、内推表、招聘群接龙只收纯文本，粘富文本会带一堆样式噪声。
 * 这不是「ATS 认证」——国内多数网申系统直接解析 PDF 也没问题，别把它当通关凭证。
 */
(function () {
  'use strict';

  // 纯文本里不该出现 **加粗**、`代码`、[文字](链接) 这类排版标记
  function stripMarkup(text) {
    return String(text || '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\*\*|__|`/g, '')
      .replace(/<[^>]+>/g, '')
      .trim();
  }

  function render(data) {
    const b = (data && data.basics) || {};
    const L = [];
    L.push(b.name || '');
    const line2 = [b.target_position, b.city, b.expected_salary, b.job_status, b.degree].filter(Boolean).join(' ｜ ');
    if (line2) L.push(line2);
    const contacts = [...new Set([b.phone, b.email, b.website, ...(b.contacts || []).map(c => c.value)]
      .filter(Boolean).map(v => String(v).trim()))];
    if (contacts.length) L.push(contacts.join(' ｜ '));
    if (b.summary) { L.push(''); L.push('核心优势'); L.push(stripMarkup(b.summary)); }

    (data.sections || []).forEach(sec => {
      if (sec.visible === false) return;
      L.push('');
      L.push(sec.title || '');
      (sec.entries || []).forEach(e => {
        const head = [e.title || e.project_name || e.company || e.school, e.date].filter(Boolean).join('    ');
        if (head) L.push(head);
        const sub = [e.subtitle || e.position || e.role, e.city].filter(Boolean).join(' ｜ ');
        if (sub) L.push(sub);
        const tags = (e.tags || []).map(t => (typeof t === 'string' ? t : (t && t.text) || '')).filter(Boolean);
        if (tags.length) L.push('技能：' + tags.join('、'));
        (e.bullets || []).forEach(x => L.push('- ' + stripMarkup(x.text)));
      });
    });
    return L.join('\n');
  }

  const root = typeof window !== 'undefined' ? window : globalThis;

  async function copy(data) {
    const text = render(data || root.resumeData);
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (typeof root.showToast === 'function') root.showToast('已复制纯文本版');
    return text;
  }

  root.PlainText = { render, copy };

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      const btn = document.getElementById('btnCopyPlain');
      if (btn) btn.addEventListener('click', e => { e.preventDefault(); copy(); });
    });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PlainText;
})();