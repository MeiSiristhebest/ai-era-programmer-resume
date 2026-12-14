/**
 * AI 时代现代化程序员简历工作台 — 全局设计令牌 (Design Tokens) 与几何规范体系
 * 严格杜绝散落魔法数字与颜色硬编码，提供跨模块共享的单一真理源 (SSOT)
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DESIGN_TOKENS = factory();
    root.deriveColorTokens = root.DESIGN_TOKENS.deriveColorTokens;
  }
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  // 1. A4 纸张物理几何常量 (基于 96 DPI 标准工业换算: 1in = 25.4mm = 96px, 1mm ≈ 3.779528px)
  const MM_TO_PX = 96 / 25.4; // 3.779527559055118

  const geometry = Object.freeze({
    mmToPxRatio: MM_TO_PX,
    a4WidthMm: 210,
    a4HeightMm: 297,
    a4BaseWidthPx: 794, // 210mm @ 96dpi 整数四舍五入值
    get a4BaseHeightPx() {
      return Math.round(this.a4BaseWidthPx * (this.a4HeightMm / this.a4WidthMm)); // 1123px (794 * 297 / 210)
    },
    // 单行等效高度经验标尺 (用于纯数学估算溢出行数)
    baselineLineHeightPx: 18,
    // 页面内边距预设梯队
    paddingPresets: Object.freeze({
      loose: { top: '12mm', bottom: '10mm', lr: '14mm' },
      standard: { top: '10mm', bottom: '8mm', lr: '12mm' },
      compact: { top: '8mm', bottom: '6mm', lr: '10mm' }
    })
  });

  // 2. 官方主题色彩预设字典 (用于色彩调色板与语义分发，替代 HTML/JS 散落 Hex)
  const palette = Object.freeze([
    { id: 'tech-blue', name: '科技深蓝', hex: '#1e40af', role: 'brand', description: '严谨、稳健，大厂与后端工程首选' },
    { id: 'geek-dark', name: '极客纯黑', hex: '#0f172a', role: 'dark', description: '极致克制、高对比度黑白极简' },
    { id: 'bytedance-blue', name: '字节蓝', hex: '#2563eb', role: 'brand', description: '敏捷灵动、一线大厂标杆' },
    { id: 'crimson', name: '华为赤红', hex: '#dc2626', role: 'accent', description: '热情、专注，硬核硬件与基础设施' },
    { id: 'amber', name: '美团暖金', hex: '#d97706', role: 'accent', description: '沉稳典雅，商业化与产品架构' },
    { id: 'emerald', name: '微信青绿', hex: '#059669', role: 'accent', description: '自然清新，全栈与生态开发' },
    { id: 'forest-green', name: '墨玉深绿', hex: '#065f46', role: 'accent', description: '沉静厚重，学术与科研顾问' },
    { id: 'violet', name: '灵动蓝紫', hex: '#7c3aed', role: 'accent', description: 'AI Agent 与前沿创新架构' },
    { id: 'ocean-cyan', name: '深海绀青', hex: '#0369a1', role: 'neutral', description: '冷静深邃，系统工程与内核研发' },
    { id: 'titanium', name: '钛灰工匠', hex: '#475569', role: 'neutral', description: '瑞士理性，工业级克制排版' },
    { id: 'rose', name: '典雅玫红', hex: '#e11d48', role: 'accent', description: '创意出彩，交互与体验先锋' },
    { id: 'slate-dark', name: '藏青暗调', hex: '#1e293b', role: 'dark', description: '低饱和度商务，资深管理与架构师' }
  ]);

  // 3. 多维自适应单页步进梯队 (字号 -> 行高 -> 段距 -> 内边距)
  const autoOnePageSteps = Object.freeze([
    { fontSize: '9.2pt', lineHeight: '1.40', margin: '7px', padTop: '12mm', padBot: '10mm', padLr: '14mm' },
    { fontSize: '9.0pt', lineHeight: '1.38', margin: '6px', padTop: '11mm', padBot: '9mm', padLr: '14mm' },
    { fontSize: '9.0pt', lineHeight: '1.36', margin: '6px', padTop: '10mm', padBot: '8mm', padLr: '12mm' },
    { fontSize: '8.8pt', lineHeight: '1.36', margin: '5px', padTop: '10mm', padBot: '8mm', padLr: '12mm' },
    { fontSize: '8.8pt', lineHeight: '1.34', margin: '4px', padTop: '9mm', padBot: '7mm', padLr: '12mm' },
    { fontSize: '8.6pt', lineHeight: '1.33', margin: '4px', padTop: '8mm', padBot: '6mm', padLr: '10mm' },
    { fontSize: '8.5pt', lineHeight: '1.32', margin: '3px', padTop: '8mm', padBot: '6mm', padLr: '10mm' }
  ]);

  // 4. 安全色彩派生函数 (兼容 3/6/8 位 Hex、rgb()、rgba()，杜绝 color + '18' 语法破碎)
  function deriveColorTokens(inputColor) {
    let r = 30, g = 64, b = 175; // 默认 fallback 科技蓝
    const str = String(inputColor || '').trim();

    if (str.startsWith('#')) {
      const hex = str.slice(1);
      if (hex.length === 3) {
        r = parseInt(hex[0] + hex[0], 16) || 0;
        g = parseInt(hex[1] + hex[1], 16) || 0;
        b = parseInt(hex[2] + hex[2], 16) || 0;
      } else if (hex.length >= 6) {
        r = parseInt(hex.slice(0, 2), 16) || 0;
        g = parseInt(hex.slice(2, 4), 16) || 0;
        b = parseInt(hex.slice(4, 6), 16) || 0;
      }
    } else if (str.startsWith('rgb')) {
      const match = str.match(/\d+/g);
      if (match && match.length >= 3) {
        r = parseInt(match[0], 10) || 0;
        g = parseInt(match[1], 10) || 0;
        b = parseInt(match[2], 10) || 0;
      }
    }

    const rgbStr = `${r}, ${g}, ${b}`;
    return Object.freeze({
      brand: `rgb(${rgbStr})`,
      brandHex: str.startsWith('#') && str.length === 7 ? str : `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`,
      brandRgb: rgbStr,
      brandLight: `rgba(${rgbStr}, 0.08)`,
      brandBorder: `rgba(${rgbStr}, 0.22)`,
      brandHover: `rgba(${rgbStr}, 0.92)`,
      brandRing: `rgba(${rgbStr}, 0.16)`
    });
  }

  return Object.freeze({
    geometry,
    palette,
    autoOnePageSteps,
    deriveColorTokens
  });
});
