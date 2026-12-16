# resume.json 数据契约规范 (Data Contract Specification)

本文档是 AI 时代程序员简历工作台的**唯一数据真相源规范（Single Source of Truth, SSOT）**。
所有 AI Agent 在生成、评估、修改 `resume.json` 时，**必须 100% 遵守本文档定义的数据结构与约束规则**。

> **文件分工**：`resources/resume.json` 是用户本地的 SSOT 数据文件，已被 `.gitignore` 忽略，**绝不进版本库**；仓库只提交脱敏的 `resources/resume.example.json`，Bridge 首次启动会把它复制成本地 `resume.json`。两者的结构完全相同，本规范对二者同样适用。

---

## 核心设计心法：单一数据真相源 (SSOT)

1. **唯一宿主，零重复定义**：
   - 任何业务数据只存在于唯一的标准键（如意向城市只能是 `basics.city`，严禁产生 `expected_city`；目标岗位只能是 `basics.target_position`，严禁在 `meta` 或 `tags` 中重复拷贝）。
2. **职责泾渭分明**：
   - `basics` 顶层字段只存个人核心求职属性（电话、邮箱、城市、薪资、状态、学历、网站）。
   - `basics.contacts` **仅存放额外的社交与代码主页**（GitHub、微信、知乎、LeetCode 等），**绝不重复塞入电话或邮箱**！
   - `basics.tags` **仅存放核心荣誉与亮点标签**（国奖、开源 Contributor、高并发实战），**绝不混入求职意向或城市**！
3. **确定性字典图标与正版微标**：
   - 所有通用图标统一采用国际标准 **Lucide** 线性矢量键名；
   - 机构微标（公司 / 高校）只从 `resources/icons.js` 的精选库自动匹配，库内资产 100% 本地、零网络；
   - 匹配规则为「完整别名 + 最长命中优先」，禁止泛化词；未匹配时**不显示任何图标**（绝不套用灰楼占位或远程 favicon）；
   - 未收录机构由用户在图标面板上传（`logo_url` 存压缩后的 data URI）或粘贴图片链接，严禁 AI 猜域名拉取。

---

## 一、顶层三层架构

```jsonc
{
  "meta": { ... },       // 1. 全局排版、模板与打印配置
  "basics": { ... },     // 2. 候选人个人画像与核心求职属性
  "sections": [ ... ]    // 3. 有序证据链板块列表（数组顺序 = 页面渲染顺序）
}
```

---

## 二、meta（排版与模板配置）

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `language` | string | ✅ | `"zh"` | 简历语言（`"zh"` 或 `"en"`）；`"en"` 时「个人优势」标签自动变 `Summary`，并按海外规则排版 |
| `label` | string | — | 文件名 | 版本展示名，出现在工作台版本下拉（如「字节 · 后端」「English · General」）；缺省退化成文件名 |
| `page_target` | number | ✅ | `1` | 目标页数（`1` 为单页模式，`2` 为双页模式） |
| `template` | string | — | `"flagship"` | 8 套原生模板标识：`"flagship"`（大厂旗舰）、`"classic"`（经典极简）、`"banner"`（顶栏色块）、`"sidebar"`（左右双栏）、`"timeline"`（时间轴轨迹）、`"elegant"`（高雅居中）、`"pill"`（胶囊标头）、`"swiss"`（瑞士排版） |
| `theme_color` | string | — | `"#1e40af"` | 主题主色 Hex 码 |
| `show_logos` | boolean | — | `true` | 是否在经历标题前渲染官方 Logo / 模块分类图标 |
| `font_family` | string | — | 系统无衬线字体栈 | 全局字体族 CSS 值 |
| `font_size` | string | — | `"9.0pt"` | 正文基准字号（推荐 `"8.5pt"` ~ `"10.0pt"`） |
| `line_height` | number | — | `1.38` | 行高比率（推荐 `1.32` ~ `1.50`） |
| `section_margin` | number | — | `6` | 板块垂直间距（px，推荐 `3` ~ `12`） |
| `padding` | string | — | `"14mm"` | 左右页边距预设（`"10mm"` / `"12mm"` / `"14mm"` / `"16mm"`） |
| `style` | object | — | `{}` | 可选全局版式微调：`divider_style`（`solid`/`gradient`/`wing`/`dashed`/`none`）、`title_prefix`（`bar`/`dot`/`diamond`/`square`/`none`）、`bullet_style`（`disc`/`square`/`dash`/`arrow`/`check`/`none`） |

---

## 三、basics（个人画像与核心求职属性）

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `name` | string | ✅ | 真实姓名 |
| `target_position` | string | ✅ | 求职意向 / 目标岗位（如 `"后端开发工程师 (Go/高并发)"`） |
| `phone` | string | ✅ | 联系电话（如 `"138-0000-0000"`） |
| `email` | string | ✅ | 电子邮箱（如 `"example@mail.com"`） |
| `city` | string | — | 意向城市或现居地（如 `"上海 / 随时到岗"`，留空则不渲染） |
| `expected_salary` | string | — | 期望薪资（如 `"面议"`，留空则不渲染） |
| `job_status` | string | — | 当前求职状态（如 `"2026 届应届毕业生"` / `"在职看机会"`） |
| `degree` | string | — | 最高学历简述（如 `"工学学士（专业前 5%）"`） |
| `website` | string | — | 个人主页或技术博客（如 `"blog.yourdomain.com"`） |
| `show_avatar` | boolean | — | 证件照总开关（`false` 时画板通栏自适应排版，不占白） |
| `avatar` | string | — | 证件照 Base64 或图片 URL |
| `avatar_position` | string | — | 证件照对齐：`"right"`（默认右对齐）或 `"left"`（左对齐） |
| `avatar_size` | string | — | 证件照规格：`"1inch"`（25×35mm）、`"small-1inch"`（22×32mm）、`"2inch"`（35×45mm） |
| `contacts` | array | — | **仅存放扩展社交主页与代码链接**（定义见下） |
| `tags` | array | — | **仅存放核心竞争力亮点标签**（定义见下） |
| `summary` | string | — | 个人优势与技术亮点总结（支持 Markdown 强调，建议 2~4 行） |

### 1. contacts 数组元素规范
用于存放电话、邮箱之外的扩展技术社区与社交账号：
```jsonc
{
  "id": "c-github",              // 稳定唯一 ID
  "icon": "github",              // 图标 Key：github | globe | wechat | zhihu | leetcode | feishu | dingtalk
  "label": "GitHub",             // 可选标签说明
  "value": "github.com/username" // 展示文本（导出 PDF 时自动转为超链接）
}
```

### 2. tags 数组元素规范
专用于在简历顶部突出候选人最核心的 2~4 个杀手级亮点：
```jsonc
{
  "id": "t-1",
  "text": "校级一等奖学金（专业前 5%）",
  "icon": "award",               // 标准 Lucide Key：award | sparkles | code | briefcase | gradCap
  "variant": "solid"             // 胶囊风格："solid"（浅底高质感，推荐）| "outline"（线框）| "plain"（素面）
}
```

---

## 四、sections（全场景证据链板块）

`sections` 为有序对象数组，控制简历自上而下的内容结构。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | ✅ | 稳定唯一 ID（如 `sec-education`、`sec-experience`、`sec-projects`） |
| `type` | string | ✅ | 标准板块类型：`education` \| `experience` \| `projects` \| `opensource` \| `skills` \| `portfolio` \| `awards` \| `certificates` \| `languages` \| `research` \| `custom` |
| `title` | string | ✅ | 板块显示标题（如 `"教育背景与核心荣誉"`、`"核心项目实战"`） |
| `visible` | boolean | — | 显隐开关（设为 `false` 立即移入可选模块池，不损毁数据） |
| `entries` | array | ✅ | 该板块包含的经历条目列表 |

---

## 五、entries（经历条目）与 bullets（STAR 细节）

每个 entry 代表一段具体的经历，推荐同时提供结构化原子字段与渲染组合字段：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | ✅ | 条目稳定唯一 ID（如 `edu-1`、`exp-1`、`proj-1`） |
| `title` | string | ✅ | 渲染主标题（教育：`"学校 ｜ 专业"`；经历：`"公司 · 部门"`；项目：项目名称） |
| `subtitle` | string | — | 渲染副标题（学历/学位；职位名称；项目角色与结业评价） |
| `date` | string | — | 起止时间（如 `"2025.01 – 2025.06"` 或 `"2022.09 – 2026.06"`） |
| `city` | string | — | 所在城市或所属学院（如 `"北京"` 或 `"软件工程学院"`，自动带中文括号渲染） |
| `tags` | string[] | — | 技术栈或业务关键词胶囊（如 `["Golang", "Redis", "高并发Feed"]`） |
| `bullets` | array | — | STAR 量化要点列表（定义见下） |
| `logo_url` | string | — | 仅当条目有明确官方校徽/司标矢量或经过域名直连解析时填写；若未匹配留空即可，系统会自动回退通用分类图标 |
| `icon_id` | string | — | 设为 `"none"` 时显式关闭条目图标展示 |
| `school` / `major` / `degree` | string | — | `education` 类型专用结构化字段 |
| `company` / `department` / `position` | string | — | `experience` 类型专用结构化字段 |
| `project_name` / `role` | string | — | `projects` 类型专用结构化字段 |

### bullets 元素规范
```jsonc
{
  "id": "proj-1-b1",
  "text": "消息列表增量加载：用时间戳游标做分页约束，避免深页扫描；热门条目走本地缓存预热，首屏渲染耗时降低 **40%**。"
}
```

### 行内格式语法（支持 bullets[].text 与 basics.summary）
- `**关键词**`：加粗核心指标与硬核技术（如 `**3,000+ QPS**`、`**40%**`）
- `\`代码名词\``：等宽标记类库、命令或接口（如 `` `latest_time` ``、`` `Redis SETNX` ``）
- `【前缀】`：书名号或方括号重点引导词
- `[链接文字](https://...)`：可点击的外部超链接

---

## 六、标准完整示例（Minimal Golden Example）

```json
{
  "meta": {
    "language": "zh",
    "page_target": 1,
    "template": "flagship",
    "theme_color": "#1e40af",
    "show_logos": true
  },
  "basics": {
    "name": "李明",
    "target_position": "后端开发工程师 (Go / 高并发)",
    "phone": "138-0000-0000",
    "email": "example@mail.com",
    "city": "上海 / 随时到岗",
    "expected_salary": "面议",
    "job_status": "2026 届应届毕业生",
    "degree": "工学学士",
    "website": "github.com/example-dev",
    "show_avatar": false,
    "contacts": [
      { "id": "c-gh", "icon": "github", "value": "github.com/example-dev" }
    ],
    "tags": [
      { "id": "t-1", "text": "校级一等奖学金 (专业前 5%)", "icon": "award", "variant": "solid" },
      { "id": "t-2", "text": "开源短链服务 1.2k Star", "icon": "sparkles", "variant": "solid" },
      { "id": "t-3", "text": "高并发服务端实战 (3,000+ QPS)", "icon": "code", "variant": "solid" }
    ],
    "summary": "示例数据，请整份替换。计算机科学与技术本科，具备互联网后端实习经历，参与 3,000+ QPS 服务治理；熟悉 Go、分布式缓存与消息队列。"
  },
  "sections": [
    {
      "id": "sec-education",
      "type": "education",
      "title": "教育背景与核心荣誉",
      "visible": true,
      "entries": [
        {
          "id": "edu-1",
          "school": "华中科技大学",
          "major": "计算机科学与技术",
          "degree": "工学学士",
          "title": "华中科技大学 ｜ 计算机科学与技术",
          "subtitle": "工学学士",
          "date": "2022.09 – 2026.06",
          "bullets": [
            { "id": "edu-1-b1", "text": "GPA **3.8 / 4.0**，专业排名 **前 5%**；主修数据结构、操作系统、计算机网络、数据库系统。" },
            { "id": "edu-1-b2", "text": "【核心荣誉】校级一等奖学金 (2023、2024)，ACM 校赛二等奖。" }
          ]
        }
      ]
    },
    {
      "id": "sec-experience",
      "type": "experience",
      "title": "实习经历",
      "visible": true,
      "entries": [
        {
          "id": "exp-1",
          "company": "星野科技",
          "department": "交易平台部",
          "position": "后端研发实习生",
          "title": "星野科技 ｜ 交易平台部",
          "subtitle": "后端研发实习生",
          "date": "2025.07 – 2025.12",
          "tags": ["Go", "Redis", "Kafka", "MySQL"],
          "bullets": [
            { "id": "exp-1-b1", "text": "订单查询接口性能治理：热点数据下沉 **Redis 多级缓存** + 布隆过滤器压住穿透，压测 **3,000+ QPS** 下 P99 从 **380ms 降到 42ms**。" }
          ]
        }
      ]
    }
  ]
}
```
