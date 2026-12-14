/**
 * 精选机构微标库（Curated Institution Marks）
 *
 * 设计原则（2026-12 重构）：
 * 1. 只收录「简历里高频出现」的机构，宁缺毋滥。全部为本地资产、零网络请求：
 *    断网、沙箱 iframe、导出 PDF 打印都能 100% 呈现。
 * 2. 不再内置任何远程 favicon / CDN 图标。favicon 是站点小图标而非品牌标，
 *    既对不上名字，放大到打印尺寸也必然发糊。
 * 3. 匹配规则收紧为「完整别名 + 最长命中优先」，并彻底禁用 ai/云/游戏/物流
 *    这类泛化词，避免「智谱AI→商汤」「京东物流→菜鸟」式误配。
 * 4. 没有命中时不显示任何图标（不占位、不套灰楼），由用户在图标面板里
 *    自行上传或粘贴图片链接 —— 这比错标便宜得多，也让这个文件不必继续膨胀。
 * 5. 新增机构的标准动作只有两步：把矢量文件丢进 resources/logos/，
 *    在下面 BRAND_MATRICES 加一条；随后运行 scripts/build_logo_cache.py。
 */

const OfficialLogoService = {
  CATEGORIES: [
    { id: 'all', name: '全部', iconSvg: '<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>' },
    { id: 'tech', name: '互联网与科技', iconSvg: '<svg class="ui-svg" viewBox="0 0 24 24"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>' },
    { id: 'university_cn', name: '国内高校', iconSvg: '<svg class="ui-svg" viewBox="0 0 24 24"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>' },
    { id: 'university_global', name: '海外院校', iconSvg: '<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' }
  ],

  /**
   * 精选机构清单。字段约定：
   * - keywords 是「别名白名单」，必须 ≥2 个字符，且只写真正属于该机构的叫法；
   * - 严禁写入行业通称（ai / 云 / 游戏 / 物流 / 科技 / 集团 / 大学 …），否则会劫持别的机构。
   */
  BRAND_MATRICES: [
    // ── 互联网与科技 ────────────────────────────────────────────────
    { name: '字节跳动 ByteDance', sub: '内容平台 · 推荐系统 · 基础架构', category: 'tech', logo_url: '/logos/bytedance.svg', source: '本地矢量', keywords: ['字节跳动', '字节', 'bytedance'] },
    { name: '腾讯 Tencent', sub: '社交 · 游戏 · 基础架构（QQ 企鹅标）', category: 'tech', logo_url: '/logos/tencent.png', source: '本地矢量', keywords: ['腾讯', 'tencent', '腾讯互娱', 'ieg'] },
    { name: '腾讯云 Tencent Cloud', sub: '云原生 · 容器 · 云基础设施', category: 'tech', logo_url: '/logos/tencentcloud.svg', source: '本地矢量', keywords: ['腾讯云', 'tencentcloud', '腾讯云计算'] },
    { name: '微信 WeChat', sub: '支付 · 小程序 · 开放平台', category: 'tech', logo_url: '/logos/wechat.svg', source: '本地矢量', keywords: ['微信', 'wechat', 'weixin'] },
    { name: '阿里巴巴 Alibaba', sub: '电商 · 中台 · 云计算', category: 'tech', logo_url: '/logos/alibaba.svg', source: '本地矢量', keywords: ['阿里巴巴', 'alibaba', '阿里集团', '淘天', '淘宝'] },
    { name: '天猫 Tmall', sub: '电商 · 品牌零售（猫头标）', category: 'tech', logo_url: '/logos/tmall.png', source: '官方 App 图标', keywords: ['天猫', 'tmall'] },
    { name: '闲鱼 Xianyu', sub: '二手交易 · 社区', category: 'tech', logo_url: '/logos/xianyu.svg', source: '本地矢量', keywords: ['闲鱼', 'xianyu'] },
    { name: '百度 Baidu', sub: '搜索 · 自动驾驶 · 大模型', category: 'tech', logo_url: '/logos/baidu.svg', source: '本地矢量', keywords: ['百度', 'baidu'] },
    { name: '美团 Meituan', sub: '本地生活 · 履约调度', category: 'tech', logo_url: '/logos/meituan.svg', source: '本地矢量', keywords: ['美团', 'meituan'] },
    { name: '大众点评 Dianping', sub: '本地生活 · 内容评价', category: 'tech', logo_url: '/logos/dianping.svg', source: '本地矢量', keywords: ['大众点评', 'dianping'] },
    { name: '饿了么 Ele.me', sub: '即时零售 · 配送调度', category: 'tech', logo_url: '/logos/eleme.svg', source: '本地矢量', keywords: ['饿了么', 'eleme'] },
    { name: '京东 JD', sub: '零售 · 供应链 · 物流', category: 'tech', logo_url: '/logos/jd.svg', source: '本地矢量', keywords: ['京东', 'jd.com', '京东物流', '京东科技'] },
    { name: '小米 Xiaomi', sub: '手机 · IoT · 智能汽车', category: 'tech', logo_url: '/logos/xiaomi.svg', source: '本地矢量', keywords: ['小米', 'xiaomi'] },
    { name: '快手 Kuaishou', sub: '短视频 · 直播电商', category: 'tech', logo_url: '/logos/kuaishou.svg', source: '本地矢量', keywords: ['快手', 'kuaishou'] },
    { name: '哔哩哔哩 Bilibili', sub: '内容社区 · 视频生态', category: 'tech', logo_url: '/logos/bilibili.svg', source: '本地矢量', keywords: ['哔哩哔哩', 'bilibili', 'b站'] },
    { name: '滴滴 DiDi', sub: '出行 · 交易平台（含小桔车服）', category: 'tech', logo_url: '/logos/didi.svg', source: '本地矢量', keywords: ['滴滴', 'didi', '滴滴出行', '小桔'] },
    { name: '懂车帝 Dongchedi', sub: '汽车内容 · 交易服务', category: 'tech', logo_url: '/logos/dongchedi.svg', source: '本地矢量', keywords: ['懂车帝', 'dongchedi'] },
    { name: '小红书 Xiaohongshu', sub: '内容社区 · 电商', category: 'tech', logo_url: '/logos/xiaohongshu.svg', source: '本地矢量', keywords: ['小红书', 'xiaohongshu', 'rednote'] },
    { name: '支付宝 Alipay', sub: '支付 · 金融科技', category: 'tech', logo_url: '/logos/alipay.svg', source: '本地矢量', keywords: ['支付宝', 'alipay'] },
    { name: 'DeepSeek 深度求索', sub: '大模型 · 推理优化', category: 'tech', logo_url: '/logos/deepseek.svg', source: '本地矢量', keywords: ['deepseek', '深度求索'] },
    { name: '知乎 Zhihu', sub: '内容社区 · 知识服务', category: 'tech', logo_url: '/logos/zhihu.svg', source: '本地矢量', keywords: ['知乎', 'zhihu'] },
    { name: '大疆 DJI', sub: '无人机 · 机器人', category: 'tech', logo_url: '/logos/dji.svg', source: '本地矢量', keywords: ['大疆', 'dji'] },
    { name: '华为 Huawei', sub: '通信 · 终端 · 云（花瓣 + HUAWEI）', category: 'tech', logo_url: '/logos/huawei.png', source: '官网标志', keywords: ['华为', 'huawei', '华为云', '海思'] },
    { name: 'Google 谷歌', sub: '搜索 · 云 · 广告', category: 'tech', logo_url: '/logos/google.svg', source: '本地矢量', keywords: ['google', '谷歌'] },
    { name: 'Microsoft 微软', sub: '云 · 操作系统 · 办公', category: 'tech', logo_url: '/logos/microsoft.svg', source: '本地矢量', keywords: ['microsoft', '微软'] },

    // ── 国内高校 ────────────────────────────────────────────────────
    { name: '北京大学 (PKU)', sub: '计算机 · 软件 · 人工智能', category: 'university_cn', logo_url: '/logos/pku.svg', source: '本地校徽', keywords: ['北京大学', 'pku', '北大'] },
    { name: '清华大学 (THU)', sub: '计算机 · 电子 · 自动化', category: 'university_cn', logo_url: '/logos/thu.png', source: '本地校徽', keywords: ['清华大学', 'thu', '清华'] },
    { name: '复旦大学 (FDU)', sub: '计算机 · 软件工程', category: 'university_cn', logo_url: '/logos/fdu.svg', source: '本地校徽', keywords: ['复旦大学', 'fdu', '复旦'] },
    { name: '上海交通大学 (SJTU)', sub: '计算机 · 电子信息', category: 'university_cn', logo_url: '/logos/sjtu.png', source: '本地校徽', keywords: ['上海交通大学', 'sjtu', '上交'] },
    { name: '浙江大学 (ZJU)', sub: '计算机 · 控制科学', category: 'university_cn', logo_url: '/logos/zju.svg', source: '本地校徽', keywords: ['浙江大学', 'zju', '浙大'] },
    { name: '南京大学 (NJU)', sub: '计算机 · 软件工程', category: 'university_cn', logo_url: '/logos/nju.png', source: '本地校徽', keywords: ['南京大学', 'nju', '南大'] },
    { name: '武汉大学 (WHU)', sub: '计算机 · 遥感信息', category: 'university_cn', logo_url: '/logos/whu.png', source: '本地校徽', keywords: ['武汉大学', 'whu', '武大'] },
    { name: '华中科技大学 (HUST)', sub: '计算机 · 光电信息', category: 'university_cn', logo_url: '/logos/hust.png', source: '本地校徽', keywords: ['华中科技大学', 'hust', '华科'] },
    { name: '中山大学 (SYSU)', sub: '计算机 · 数据科学', category: 'university_cn', logo_url: '/logos/sysu.svg', source: '本地校徽', keywords: ['中山大学', 'sysu', '中大'] },
    { name: '哈尔滨工业大学 (HIT)', sub: '计算机 · 机器人', category: 'university_cn', logo_url: '/logos/hit.png', source: '本地校徽', keywords: ['哈尔滨工业大学', 'hit', '哈工大'] },
    { name: '西安交通大学 (XJTU)', sub: '计算机 · 能源动力', category: 'university_cn', logo_url: '/logos/xjtu.png', source: '本地校徽', keywords: ['西安交通大学', 'xjtu', '西交大'] },
    { name: '电子科技大学 (UESTC)', sub: '电子信息 · 计算机', category: 'university_cn', logo_url: '/logos/uestc.svg', source: '本地校徽', keywords: ['电子科技大学', 'uestc', '成电'] },
    { name: '同济大学 (TONGJI)', sub: '计算机 · 软件工程', category: 'university_cn', logo_url: '/logos/tongji.png', source: '本地校徽', keywords: ['同济大学', 'tongji', '同济'] },
    { name: '中国人民大学 (RUC)', sub: '计算机 · 信息管理', category: 'university_cn', logo_url: '/logos/ruc.png', source: '本地校徽', keywords: ['中国人民大学', 'ruc', '人大'] },
    { name: '深圳大学 (SZU)', sub: '计算机 · 软件工程', category: 'university_cn', logo_url: '/logos/szu.svg', source: '本地校徽', keywords: ['深圳大学', 'szu', '深大'] },
    { name: '上海科技大学 (ShanghaiTech)', sub: '信息科学 · 人工智能', category: 'university_cn', logo_url: '/logos/shanghaitech.svg', source: '本地校徽', keywords: ['上海科技大学', 'shanghaitech', '上科大'] },
    { name: '中国科学技术大学 (USTC)', sub: '计算机 · 物理 · 人工智能', category: 'university_cn', logo_url: '/logos/ustc.png', source: '官网标志裁切', keywords: ['中国科学技术大学', '中科大', 'ustc'] },
    { name: '北京邮电大学 (BUPT)', sub: '通信 · 计算机 · 网络', category: 'university_cn', logo_url: '/logos/bupt.png', source: '百科校徽图', keywords: ['北京邮电大学', '北邮', 'bupt'] },
    { name: '厦门大学 (XMU)', sub: '计算机 · 经济 · 海洋', category: 'university_cn', logo_url: '/logos/xmu.png', source: '高清校徽图', keywords: ['厦门大学', '厦大', 'xmu'] },

    // ── 海外院校 ────────────────────────────────────────────────────
    { name: '香港中文大学 (CUHK)', sub: '计算机 · 系统工程', category: 'university_global', logo_url: '/logos/cuhk.png', source: '本地校徽', keywords: ['香港中文大学', 'cuhk', '港中文'] },
  ],

  /** 归一化：去掉空格与常见标点，便于中文/英文混排的稳定匹配 */
  normalize(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/[\s\u3000\-_·.,，。、（）()【】\[\]&+/\\|:：;；'"“”‘’]/g, '');
  },

  /** 别名匹配：只认白名单别名，命中多个时取最长（如「腾讯云」优先于「腾讯」） */
  matchBrand(text) {
    const norm = this.normalize(text);
    if (!norm) return null;
    let best = null;
    let bestLength = 0;
    for (const brand of this.BRAND_MATRICES) {
      for (const keyword of brand.keywords) {
        const key = this.normalize(keyword);
        if (key.length < 2 || !norm.includes(key)) continue;
        if (key.length > bestLength) {
          best = brand;
          bestLength = key.length;
        }
      }
    }
    return best;
  },

  /** 机构名称 → 微标（供表单输入联想与画布自动渲染复用） */
  detectInstitutionMatch(title) {
    if (!title || typeof title !== 'string') return null;
    if (title.trim().length < 2) return null;
    const brand = this.matchBrand(title);
    if (!brand) return null;
    return { name: brand.name, logo_url: brand.logo_url, source: brand.source };
  },

  /**
   * 统一解析入口：只处理「用户明确给出」的图片地址 / SVG 源码，或精选库内的品牌名。
   * 传入域名一律返回 null —— 不再猜域名抓 favicon，由用户自行上传。
   */
  resolveQueryToOfficialUrl(query) {
    if (!query || typeof query !== 'string') return null;
    const q = query.trim();
    if (!q) return null;
    if (/^(https?:\/\/|data:image\/)/i.test(q) || q.startsWith('<svg')) return q;
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(q)) return null;
    const brand = this.matchBrand(q);
    return brand ? brand.logo_url : null;
  }
};

/**
 * 条目 → 最终呈现的微标 HTML
 * 优先级：用户指定 > 精选库自动匹配 > 无（不占位、不用灰楼占位图）
 */
function resolveOfficialEntryIcon(entry, sectionType = '') {
  if (!entry) return '';
  if (entry.icon_id === 'none') return '';

  let url = entry.logo_url || entry.custom_logo;

  // 仅经历/教育/开源这类「有真实组织归属」的板块才自动匹配；
  // 自研项目、技能、荣誉绝不按标题关键词硬套机构标。
  if (!url) {
    if (sectionType === 'projects' || sectionType === 'skills' || sectionType === 'awards') return '';
    const searchText = [
      entry.company, entry.school, entry.institution, entry.org,
      (sectionType === 'experience' || sectionType === 'education' || sectionType === 'opensource') ? entry.title : '',
      (sectionType === 'experience' || sectionType === 'education') ? entry.subtitle : ''
    ].filter(Boolean).join(' ');
    if (searchText) {
      const match = OfficialLogoService.detectInstitutionMatch(searchText);
      if (match) url = match.logo_url;
    }
  }
  if (!url) return '';

  if (url.trimStart().startsWith('<')) return url;

  const cache = (typeof window !== 'undefined') ? window.OFFICIAL_LOCAL_LOGO_CACHE : null;
  if (cache && cache[url]) {
    const hit = cache[url];
    // 矢量直接内联；位图（PNG/JPG）在缓存里是 data URI，必须包成 img 才能渲染
    if (hit.trimStart().startsWith('<')) return hit;
    return `<img src="${hit}" class="inst-logo-img" alt="" style="height:100%;width:auto;max-width:100%;object-fit:contain;border-radius:3px;display:inline-block;">`;
  }

  // 本地资产缺失时宁可不显示，也不要把破图 / 灰楼占位打到简历上
  if (url.startsWith('/logos/')) {
    if (typeof window !== 'undefined') return '';
    url = '.' + url;
  }

  if (!/^(https?:\/\/|data:image\/|\.\/logos\/)/i.test(url)) return '';
  const safeUrl = url.replace(/"/g, '&quot;');
  return `<img src="${safeUrl}" class="inst-logo-img" alt="" style="height:100%;width:auto;max-width:100%;object-fit:contain;border-radius:3px;display:inline-block;">`;
}

// 导出全局与 CommonJS 规范（前端与单测通用）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    OfficialLogoService,
    resolveOfficialEntryIcon,
    getOfficialEntryIconSvg: resolveOfficialEntryIcon,
    getEntryIconSvg: resolveOfficialEntryIcon
  };
}
if (typeof window !== 'undefined') {
  window.OfficialLogoService = OfficialLogoService;
  window.resolveOfficialEntryIcon = resolveOfficialEntryIcon;
  window.getOfficialEntryIconSvg = resolveOfficialEntryIcon;
  window.getEntryIconSvg = resolveOfficialEntryIcon;
}