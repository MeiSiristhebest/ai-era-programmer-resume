/**
 * AI 时代现代化程序员简历工作台 — 纯函数排版规范与技术专有名词审查引擎 (Typography & Terms Linter)
 *
 * 架构规范：
 * 1. 纯数据与纯字符串处理：不依赖 DOM，不弹出 alert/modal。
 * 2. 盘古之白规范：在中英文、数字与专有名词之间补充无损半角空格。
 * 3. 严格保护 URL、Markdown 链接与代码块：绝不破坏大小写敏感的网址或代码路径。
 * 4. 幂等性保证：多次执行结果严格一致，绝不滚雪球生成重复词缀（如 Vue.js.js 或嵌套括号）。
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TypographyLinter = factory();
  }
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  // 权威技术名词标准词典 (SSOT Dictionary)
  const TECH_TERMS = Object.freeze({
    'mysql': 'MySQL',
    'redis': 'Redis',
    'vue.js': 'Vue.js',
    'vuejs': 'Vue.js',
    'vue3': 'Vue 3',
    'vue2': 'Vue 2',
    'vue': 'Vue',
    'react.js': 'React.js',
    'reactjs': 'React.js',
    'react': 'React',
    'spring boot': 'Spring Boot',
    'springboot': 'Spring Boot',
    'docker': 'Docker',
    'kafka': 'Kafka',
    'github': 'GitHub',
    'gitlab': 'GitLab',
    'nginx': 'Nginx',
    'node.js': 'Node.js',
    'nodejs': 'Node.js',
    'golang': 'Go',
    'python': 'Python',
    'java': 'Java',
    'linux': 'Linux',
    'html5': 'HTML5',
    'css3': 'CSS3',
    'git': 'Git',
    'k8s': 'K8s',
    'kubernetes': 'Kubernetes',
    'grpc': 'gRPC',
    'restful': 'RESTful',
    'ci/cd': 'CI/CD',
    'mcp': 'MCP',
    'rag': 'RAG',
    'llm': 'LLM',
    'api': 'API',
    'rpc': 'RPC',
    'json': 'JSON',
    'sql': 'SQL',
    'http': 'HTTP',
    'https': 'HTTPS',
    'jwt': 'JWT',
    'typescript': 'TypeScript',
    'javascript': 'JavaScript',
    'mybatis': 'MyBatis',
    'rocketmq': 'RocketMQ',
    'rabbitmq': 'RabbitMQ',
    'elasticsearch': 'Elasticsearch',
    'mongodb': 'MongoDB',
    'postgresql': 'PostgreSQL'
  });

  /**
   * 保护上下文中的保留内容（代码块、Markdown 链接、URL、邮箱）
   */
  function protectTokens(text) {
    const slots = [];
    let s = text;

    // 1. 保护 Markdown 代码块 `...`
    s = s.replace(/`([^`]+)`/g, (match) => {
      slots.push(match);
      return `___PROT_SLOT_${slots.length - 1}___`;
    });

    // 2. 保护 Markdown 链接中的 URL 部分: [text](url)
    s = s.replace(/(\[[^\]]+\])\((https?:\/\/[^)]+)\)/g, (match, textPart, urlPart) => {
      slots.push(urlPart);
      return `${textPart}(___PROT_SLOT_${slots.length - 1}___)`;
    });

    // 3. 保护邮箱地址 (必须排在裸域名之前，防止 foo@gmail.com 的域名被先误匹配)
    s = s.replace(/[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g, (match) => {
      slots.push(match);
      return `___PROT_SLOT_${slots.length - 1}___`;
    });

    // 4. 保护完整与裸 URL、常用域名路径 (仅限合法 ASCII URL 路径字符，严格阻断中文字符与全角/中文标点被误吞)
    s = s.replace(/(?:https?:\/\/[a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=]+|(?:[a-zA-Z0-9-]+\.)+(?:com|org|io|net|cn|edu|gov|dev|me|cc)(?:\/[a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=]*)?)/gi, (match) => {
      const cleanMatch = match.replace(/[.,;:!?]+$/, '');
      const trailing = match.slice(cleanMatch.length);
      slots.push(cleanMatch);
      return `___PROT_SLOT_${slots.length - 1}___${trailing}`;
    });

    return { protectedText: s, slots };
  }

  function restoreTokens(text, slots) {
    return text.replace(/___PROT_SLOT_(\d+)___/g, (_, idx) => slots[Number(idx)] || '');
  }

  /**
   * 盘古之白格式化 (中文字符与西文/数字之间插入标准半角空格)
   * @param {string} text
   * @returns {string}
   */
  function formatPanguSpacing(text) {
    if (!text || typeof text !== 'string') return '';
    const { protectedText, slots } = protectTokens(text);
    let s = protectedText;

    // 中文与字母数字之间加空格
    s = s.replace(/([\u4e00-\u9fa5])([a-zA-Z0-9])/g, '$1 $2');
    s = s.replace(/([a-zA-Z0-9])([\u4e00-\u9fa5])/g, '$1 $2');

    return restoreTokens(s, slots);
  }

  /**
   * 执行排版巡检与专有名词规范化（100% 幂等，且保护所有 URL 与代码块）
   * @param {string} text - 输入文本
   * @param {Object} [customTerms] - 可选的自定义/追加专有名词字典
   * @returns {{ formatted: string, hasChanged: boolean, fixes: Array<{ original: string, corrected: string }> }}
   */
  function lintTypography(text, customTerms) {
    if (!text || typeof text !== 'string') {
      return { formatted: '', hasChanged: false, fixes: [] };
    }

    const dict = Object.assign({}, TECH_TERMS, customTerms || {});
    const fixes = [];

    // 第一步：保护敏感 token（URL、链接、代码）
    const { protectedText, slots } = protectTokens(text);
    let s = protectedText;

    // 中英文空格规整
    s = s.replace(/([\u4e00-\u9fa5])([a-zA-Z0-9])/g, '$1 $2');
    s = s.replace(/([a-zA-Z0-9])([\u4e00-\u9fa5])/g, '$1 $2');

    // 按键长降序排列，确保优先匹配复合专有名词（如 vue.js 优先于 vue，spring boot 优先于 spring）
    const sortedEntries = Object.entries(dict).sort((a, b) => b[0].length - a[0].length);

    for (const [k, v] of sortedEntries) {
      // 避免重复追加 .js（例如匹配 vue 时排除已是 vue.js 的情况）
      let pattern;
      if (k === 'vue' || k === 'node' || k === 'react') {
        pattern = '\\b' + k + '(?!\\.js)\\b';
      } else {
        pattern = '\\b' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b';
      }

      const reg = new RegExp(pattern, 'gi');
      if (reg.test(s)) {
        s = s.replace(reg, (matched) => {
          if (matched !== v) {
            fixes.push({ original: matched, corrected: v });
          }
          return v;
        });
      }
    }

    // 还原受保护的 URL、链接与代码块
    const formatted = restoreTokens(s, slots);

    return {
      formatted,
      hasChanged: formatted !== text,
      fixes
    };
  }

  return Object.freeze({
    TECH_TERMS,
    formatPanguSpacing,
    lintTypography
  });
});
