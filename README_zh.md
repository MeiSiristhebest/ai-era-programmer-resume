<!-- 
  如果该项目对您的工程实践、简历优化或 AI 工作流有所帮助，请考虑点亮一颗 ⭐ Star！
-->
<h1 align="center">📄 ai-era-programmer-resume</h1>

<p align="center">
  <b><a href="./README.md">English</a> | 简体中文</b>
</p>

> [!TIP]
> 💡 **如果本项目的架构设计、工程实现或排版工具对您有所启发，欢迎点亮右上角的 ⭐ Star 给予支持！**
> 📚 深入探索 SSOT 数据契约规范：[data-contract.md](./references/data-contract.md)

<p align="center">
  <b>Agent 原生程序员简历工程化引擎与 A4 像素级单页工作台</b>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat" alt="License: MIT" /></a>
  <a href="#-核心特性"><img src="https://img.shields.io/badge/%E6%A8%A1%E6%9D%BF-7%20%E5%A4%A7%E5%A4%A7%E5%B8%88%E7%BA%A7%E9%A3%8E%E6%A0%BC-1e40af.svg?style=flat" alt="7 大大师级模板" /></a>
  <a href="#-双轨零依赖持久化存储"><img src="https://img.shields.io/badge/%E8%BF%90%E8%A1%8C%E4%BE%9D%E8%85%96-%E9%9B%B6%E4%BE%9D%E8%85%96%20(Pure%20HTML%2FCSS%2FJS)-059669.svg?style=flat" alt="零环境依赖" /></a>
  <a href="#-去-ai-感纯矢量微图标引擎"><img src="https://img.shields.io/badge/%E5%9B%BE%E6%A0%87-%E7%BA%AF%E7%9F%A2%E9%87%8F%20SVG-6366f1.svg?style=flat" alt="纯矢量微图标" /></a>
</p>

<p align="center">
  <em>专为 AI 时代程序员打造的模块化、工业级简历智能工程引擎：提供 7 大大师级模板矩阵、12 轮二分搜索 A4 自动单页收敛、去 AI 感矢量微图标、双轨持久化存储与“攻防一体”深度包装规范。</em>
</p>

---

## 📑 目录

- [💡 概述](#-概述)
  - [什么是 ai-era-programmer-resume？](#什么是-ai-era-programmer-resume)
  - [它不是什么](#它不是什么)
  - [架构与解耦分层](#架构与解耦分层)
- [✨ 核心特性](#-核心特性)
  - [1. 7 大大师级模板矩阵与交互式展厅](#1-7-大大师级模板矩阵与交互式展厅)
  - [2. 去 AI 感纯矢量微图标引擎](#2-去-ai-感纯矢量微图标引擎)
  - [3. 12 轮二分搜索 A4 智能单页收敛与空间雷达](#3-12-轮二分搜索-a4-智能单页收敛与空间雷达)
  - [4. “攻防一体”工程包装与答辩自查协议](#4-攻防一体工程包装与答辩自查协议)
  - [5. 双轨零依赖持久化存储](#5-双轨零依赖持久化存储)
- [⚙️ 环境要求](#️-环境要求)
- [🚀 快速上手](#-快速上手)
  - [1. 作为 Agent Skill 使用 (Antigravity / Claude Code / Cursor / Codex)](#1-作为-agent-skill-使用-antigravity--claude-code--cursor--codex)
  - [2. 独立纯前端工作台 (浏览器直接运行)](#2-独立纯前端工作台-浏览器直接运行)
  - [3. 本地开发实时 SSE 热重载 (Python 桥接服务)](#3-本地开发实时-sse-热重载-python-桥接服务)
- [🛡️ 五大绝对工程不变量](#️-五大绝对工程不变量)
- [📂 项目结构](#-项目结构)
- [🤝 参与贡献](#-参与贡献)
- [📜 开源许可](#-开源许可)
- [⭐ Star & 支持](#-star--支持)

---

## 💡 概述

### 什么是 ai-era-programmer-resume？

**ai-era-programmer-resume** 是一个**可扩展、Agent 原生的程序员简历工程化引擎与 A4 像素级单页工作台**。

本项目专为 AI 时代的软件研发工程师（涵盖后端、前端、全栈、AI Agent / 大模型 Infra、移动端、系统底层架构、DevOps 等全技术栈）设计。它为各大具备推理能力的 AI 编码智能体（如 Google Antigravity、Claude Code、Cursor、Codex、Devin 等）提供系统化的离散工程原语，规范挖掘原始项目经历、严格审计技术真实性、锚定因果量化指标链，并在完全不需要外部复杂编译工具链的前提下，一键输出符合排版美学的 A4 单页矢量文档。

### 它不是什么

- **不是某位候选人的固定写死简历**：本项目完全通用且技术解耦。底层 `resume.json` 采用严格的单点真实源（SSOT）Schema 规范，无论是校招实习生、社招业务骨干还是 10 年架构师，均可自由灌入数据无缝渲染。
- **不是虚构浮夸词汇的 AI 造假机**：坚决抵制“一人负责全套大型分布式系统”等经不起推敲的假大空表述。本项目严格推行职责动词阶梯（Verb Ladder）、深度子模块剥离切片，并自动为优化后的经历配套技术答辩自查卡，确保候选人从容应对面试现场的深挖。
- **不是依赖庞大运行时环境的臃肿工具**：运行时彻底摒弃 LaTeX、Typst、Node.js、Docker 等重型构建环境：仅需单个自包含的 `workbench.html`，即可在任何现代桌面浏览器中毫秒级运行，完全离线可用。只有开发侧的资产脚本与单元测试需要 `python3` / `node`。

### 架构与解耦分层

```text
ai-era-programmer-resume/
├── SKILL.md                          # Agent Skill 入口规范与调度说明
├── references/                       # 领域专有知识库与核心方法论
│   ├── ai-engineering.md             # AI 工程师能力模型与知识树
│   ├── data-contract.md              # SSOT resume.json Schema 规范
│   ├── resume-template.md            # 经过一线大厂面试验证的参考范文
│   ├── roundtable-review-protocol.md # 4 角色多智能体联合交叉评审协议
│   ├── section-guide.md              # 简历各板块模块化撰写要点指南
│   ├── typographic-standards.md      # A4 单页排版规范与排版禁忌
│   └── writing-and-optimization.md   # “攻防一体”深度包装与答辩自查方法论
├── resources/                        # 零依赖自包含工作台
│   ├── workbench.html                # 3 栏交互式 A4 像素级单页工作台
│   ├── logo-audit.html               # 47 个机构微标的官方比对自检台
│   ├── tracker.html                  # 投递追踪表（本地存储，可导 CSV）
│   ├── versions/                     # 一岗一份的简历版本（含英文版 en-general.json）
│   ├── resume.example.json           # 脱敏示例（仓库内保留）
│   ├── resume.json                   # 本地 SSOT 数据（已忽略，首次启动自动生成）
│   ├── icons.js                      # 精选机构微标库 + 别名匹配规则
│   ├── logos/                        # 47 个本地微标（SVG / PNG，零网络）
│   │   └── _vector/                  # 大体积校徽的矢量原件（出图留底）
│   ├── css/                          # tokens / base / navbar / canvas / editor / modals
│   └── js/                           # 引擎、编辑器、画布、微标缓存、比对台账、多版本、投递追踪
├── scripts/                          # 轻量级工程辅助工具
│   ├── bridge.py                     # 标准库实现的 SSE 监听与本地预览服务
│   ├── normalize_logos.py            # 微标等高归一化（只去空白，不裁内容）
│   ├── rasterize_logos.py            # 大体积校徽转 192px PNG，原件留 _vector/
│   └── build_logo_cache.py           # 生成内联缓存与文件清单（支持 --check）
├── tests/
│   └── test_core.py                  # 48 条内核纯函数与页面契约测试
├── LICENSE                           # MIT 开源许可证
├── README.md                         # 英文技术文档
└── README_zh.md                      # 简体中文技术文档
```

---

## ✨ 核心特性

### 1. 7 大大师级模板矩阵与交互式展厅

内置 7 套针对不同技术栈风格与企业招聘文化深度调优的高级模板，支持零数据变更瞬间无缝切换：

| 模板 ID | 模板名称 | 核心美学与排版特征 | 适用人群与场景 |
| :--- | :--- | :--- | :--- |
| `classic` | **经典极简 (ATS 优先)** | 品牌主题主色条、极细发丝分割线、极高信息密度 | 大厂校招与社招网申，在各类自动化简历初筛系统（ATS）中获得最高解析准确率。 |
| `banner` | **现代全宽横幅** | 沉浸式宽幅品牌色 Hero Banner、白边抗锯齿头像框 | 前端、全栈、具有产品审美的工程师，第一时间建立视觉视觉焦点。 |
| `sidebar` | **现代双栏左右分栏** | 32% 浅色侧边栏（技能/基础）、68% 主栏（核心项目） | 全栈工程师、多技术栈开发者，兼顾海量专业技能与重点项目展开。 |
| `timeline` | **时间轴里程碑** | 连续发丝垂直轴线、纯 CSS 几何脉冲圆点、时序跃迁 | 资深研发、技术专家（Staff）、架构师或 Tech Lead，直观呈现技术沉淀与职级跃迁。 |
| `elegant` | **优雅居中风** | 对称式居中排布、渐变微羽翼装饰、舒适从容的字偶间距 | 外企、跨国投行、技术咨询顾问、学术科研与海外高管职位。 |
| `pill` | **现代圆角胶囊** | 实色圆角胶囊标签标题、点阵装饰虚线、现代 UI 触感 | 新兴创业团队、Web3 / AI 原生创新公司、追求现代美感的设计型开发者。 |
| `swiss` | **国际瑞士栅格** | 包豪斯粗野主义排版、强烈黑白对比、等宽序号索引 (`01 / `) | 专注于系统底层、Linux 内核、Infra、高并发后端的硬核极客工程师。 |

### 2. 去 AI 感纯矢量微图标引擎

- **彻底剔除廉价 Emoji**：坚决禁用 `📞`, `✉️`, `🎓`, `💻`, `⚡`, `☑️` 等让 HR 和技术面试官一眼识别为“AI 批量生成”的卡通表情符。
- **30+ 精密细线发丝 SVG 矢量库**：全面采用工业级微图标规范（`12px`~`14px`，`stroke-width: 1.8`，符合 Lucide 标准），不仅支持无损矢量放大与高清打印，且能自动动态继承当前主题色，无需任何外部网络请求。

### 3. 12 轮二分搜索 A4 智能单页收敛与空间雷达

- **12 轮二分自动适配算法**：当候选人经历稍微超出单页 A4 边界（超过 297mm 高度）时，内置的二分搜索算法在 12 轮内毫秒级平滑迭代缩放比例（Scale 0.85 ~ 1.05），在保证字号可读性的前提下实现绝对完美的单页锁定。
- **实时 A4 空间雷达**：工作台毫秒级反馈当前页面占用高度（精确至 mm）与溢出状态，辅以分页危险阈值线预警。

### 4. “攻防一体”工程包装与答辩自查协议

- **职责动词五级阶梯**：严守 `assist < contribute < handle < own < lead`。严禁将局部模块开发擅自扩大为整套系统主导。
- **因果归因技术指标链**：彻底摒弃与工程脱节的纯业务套话，转为扎实的可衡量技术遥测数据（如 P99 延迟降低百分比、QPS 容量天花板提升、GC 内存开销回收等）。
- **攻防自查答辩卡**：对简历中每项重点突出的技术成果，自动配套生成 3 道面试官可能的追问逻辑与严密的技术防御话术，拒绝被动挨打。

### 5. 双轨零依赖持久化存储

- **轨道 A（本地 Python 守护服务）**：采用标准库实现的轻量级 SSE 文件监听器（`scripts/bridge.py`），支持在 VS Code / Cursor 与网页预览之间实现双向毫秒级热同步。
- **轨道 B（W3C 原生文件系统 API）**：现代桌面浏览器可直接对本地工作目录进行授权，无需运行任何 Python 或 Node.js 进程即可在纯浏览器端直接读写持久化 `resume.json`。

---

## ⚙️ 环境要求

- **浏览器**：任何现代桌面浏览器（Chrome 90+、Edge 90+、Safari 15+、Firefox 90+）。
- **运行环境**：**完全零依赖**。纯 HTML5 / CSS3 / Vanilla JS 编写。Python 3.8+ 为完全可选依赖（仅用于本地文件监听热重载）。

---

## 🚀 快速上手

### 1. 作为 Agent Skill 使用 (Antigravity / Claude Code / Cursor / Codex)

将本仓库克隆至您的个人或团队 Agent Skills 目录：

```bash
git clone https://github.com/MeiSiristhebest/ai-era-programmer-resume.git .agents/skills/ai-era-programmer-resume
```

随后直接在对话中唤醒您的 AI 编程助手：

```text
请激活 ai-era-programmer-resume skill，对照我提供的岗位 JD 对我的简历进行针对性优化。
深度挖掘项目中的技术亮点，按照“攻防一体”规范强化技术指标链，并导出结构化的 resume.json。
```

---

### 2. 独立纯前端工作台 (浏览器直接运行)

1. 进入本地仓库的 `resources/` 目录。
2. 双击 [workbench.html](resources/workbench.html) 在浏览器中打开。
3. 支持表单卡片或 Markdown 实时编辑，在“模板展厅”中自选模板，点击 **导出 PDF**（调出浏览器原生 `Ctrl+P` 矢量无损打印）。

---

### 3. 本地开发实时 SSE 热重载 (Python 桥接服务)

如果您偏好在本地 IDE（如 VS Code、Cursor）中直接修改 `resume.json` 并实时查看 A4 画布渲染变化：

```bash
python scripts/bridge.py --dir /path/to/your/resume-directory
```

在浏览器中访问 `http://localhost:3456` 即可享受毫秒级的文件变更热更新。

> **个人数据只留本地。** 仓库只提交脱敏的 `resume.example.json`。首次启动时 Bridge 会把它复制成 `resume.json`，而该文件已被 `.gitignore` 忽略；你的真实姓名、电话、邮箱以及 `resources/versions/` 下的定向版本都不会被误推。

---

## 🛡️ 五大绝对工程不变量

1. **数据解耦单点真实源 (SSOT)**：
   `resume.json` 掌控 100% 的简历数据状态；任何模板切换或 UI 样式变更绝不污染或丢失底层数据结构。
2. **零依赖自包含运行时**：
   `workbench.html` 包含 100% 内联 CSS 与原生 JS，0 外部 CDN 脚本，0 第三方字体追踪代码，完全断网离线可用。
3. **去 AI 感视觉质量门禁**：
   严禁使用系统卡通 Emoji；100% 采用发丝级微单色矢量 SVG 图标（`12px`~`14px`，`stroke-width: 1.8`）。
4. **确定性 A4 单页收敛**：
   页面内容溢出优先通过 12 轮二分智能微缩与冗余文字剪裁解决，严禁使用导致阅读困难的极限过小字号。
5. **攻防一体技术真实性保证**：
   严守职责动词五级阶梯、可验证的技术因果归因链，凡经润色拔高的关键成就必须自动附带面试答辩防御卡。

---

## 📂 项目结构

```text
ai-era-programmer-resume/
├── SKILL.md                          # Agent Skill 入口规范与调度说明
├── references/                       # 领域专有知识库与核心方法论（7 篇）
├── resources/                        # 零依赖自包含工作台
│   ├── workbench.html                # 3 栏交互式 A4 像素级单页工作台
│   ├── logo-audit.html               # 47 个机构微标的官方比对自检台
│   ├── tracker.html                  # 投递追踪表（本地存储，可导 CSV）
│   ├── versions/                     # 一岗一份的简历版本（含英文版 en-general.json）
│   ├── resume.example.json           # 脱敏示例（仓库内保留）
│   ├── resume.json                   # 本地 SSOT 数据（已忽略，首次启动自动生成）
│   ├── icons.js                      # 精选机构微标库 + 别名匹配规则
│   ├── logos/                        # 47 个本地微标（SVG / PNG，零网络）
│   │   └── _vector/                  # 大体积校徽的矢量原件（出图留底）
│   ├── css/                          # 设计令牌与各区域样式
│   └── js/                           # 引擎、编辑器、画布、微标缓存、比对台账、多版本、投递追踪
├── scripts/                          # bridge.py / normalize_logos.py / rasterize_logos.py / build_logo_cache.py
├── tests/test_core.py                # 48 条内核与页面契约测试
├── LICENSE · README.md · README_zh.md
```

---

## 🤝 参与贡献

欢迎提交 PR 或 Issue！在提交代码前，请确保遵循以下原则：
- 保证 `workbench.html` 保持 100% 自包含，不引入任何外部 CDN 链接。
- 若修改简历数据模型，必须严格同步更新 `references/data-contract.md`。
- 确保所有新增或调整的模板均能通过 12 轮二分搜索单页自适应测试。

---

## 📜 开源许可

本项目基于 [MIT 许可证](LICENSE) 开源。Copyright (c) 2026 MeiSiristhebest.

---

## ⭐ Star & 支持

如果本项目的架构设计、工程实现或排版工具对您的职业发展或学习有所启发，欢迎在 GitHub 上点亮一颗 ⭐ **Star**！

<p align="center">
  <a href="https://www.star-history.com/?repos=MeiSiristhebest%2Fai-era-programmer-resume&type=date&legend=bottom-right">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=MeiSiristhebest/ai-era-programmer-resume&type=date&theme=dark&legend=bottom-right" />
      <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=MeiSiristhebest/ai-era-programmer-resume&type=date&legend=bottom-right" />
      <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=MeiSiristhebest/ai-era-programmer-resume&type=date&legend=bottom-right" width="100%" />
    </picture>
  </a>
</p>

### 🤝 Contributors
<a href="https://github.com/MeiSiristhebest/ai-era-programmer-resume/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=MeiSiristhebest/ai-era-programmer-resume" alt="Contributors" />
</a>
