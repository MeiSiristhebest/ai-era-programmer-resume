<!-- 
  If this repository helps your learning or engineering, please consider dropping a ⭐ Star!
-->
<h1 align="center">📄 ai-era-programmer-resume</h1>

<p align="center">
  <b>English | <a href="./README_zh.md">简体中文</a></b>
</p>

> [!TIP]
> 💡 **If this architecture, engineering implementation, or toolchain helps your learning or workflow, please drop a ⭐ Star!**
> 📚 Explore the SSOT data contract specification: [data-contract.md](./references/data-contract.md)

<p align="center">
  <b>The Agent-Native Programmer Resume Engine & Pixel-Perfect A4 Single-Page Workbench</b>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat" alt="License: MIT" /></a>
  <a href="#-key-capabilities"><img src="https://img.shields.io/badge/Templates-7%20Master%20Styles-1e40af.svg?style=flat" alt="7 Master Templates" /></a>
  <a href="#-zero-dependency-a4-workbench"><img src="https://img.shields.io/badge/Dependencies-Zero%20(Pure%20HTML%2FCSS%2FJS)-059669.svg?style=flat" alt="Zero Dependencies" /></a>
  <a href="#-de-ai-vector-micro-icon-engine"><img src="https://img.shields.io/badge/Icons-Pure%20Vector%20SVG-6366f1.svg?style=flat" alt="Pure Vector SVG" /></a>
</p>

<p align="center">
  <em>A modular, industrial-grade resume intelligence engine providing AI coding agents with discrete engineering primitives: 7-style master templates, 12-round binary search A4 single-page auto-convergence, de-AI vector micro-icons, dual-track persistence, and defense-and-offense career packaging.</em>
</p>

---

## 📑 Table of Contents

- [💡 Overview](#-overview)
  - [What is ai-era-programmer-resume?](#what-is-ai-era-programmer-resume)
  - [What it is NOT](#what-it-is-not)
  - [Architecture & Decoupled Layers](#architecture--decoupled-layers)
- [✨ Key Capabilities](#-key-capabilities)
  - [1. 7-Style Master Template Matrix & Interactive Gallery](#1-7-style-master-template-matrix--interactive-gallery)
  - [2. De-AI Vector Micro-Icon Engine](#2-de-ai-vector-micro-icon-engine)
  - [3. 12-Round Binary Search Auto-One-Page Convergence](#3-12-round-binary-search-auto-one-page-convergence)
  - [4. Defense & Offense Engineering Packaging Protocol](#4-defense--offense-engineering-packaging-protocol)
  - [5. Dual-Track Zero-Dependency Persistence](#5-dual-track-zero-dependency-persistence)
- [⚙️ Requirements](#️-requirements)
- [🚀 Quick Start](#-quick-start)
  - [1. As an Agent Skill (Antigravity / Claude Code / Cursor / Codex)](#1-as-an-agent-skill-antigravity--claude-code--cursor--codex)
  - [2. Standalone Zero-Dependency Workbench (Direct Browser Execution)](#2-standalone-zero-dependency-workbench-direct-browser-execution)
  - [3. Local Dev Real-Time SSE Sync (Python Bridge)](#3-local-dev-real-time-sse-sync-python-bridge)
- [🛡️ The 5 Absolute Engineering Invariants](#️-the-5-absolute-engineering-invariants)
- [📂 Project Structure](#-project-structure)
- [🤝 Contributing](#-contributing)
- [📜 License](#-license)
- [⭐ Star & Support](#-star--support)

---

## 💡 Overview

### What is ai-era-programmer-resume?

**ai-era-programmer-resume** is an **extensible, agent-native resume engineering engine and pixel-perfect A4 single-page workbench**. 

Designed specifically for AI-era software engineers (Backend, Frontend, Fullstack, AI Agent / LLM Infra, Mobile, Systems, and DevOps), it equips reasoning agents (such as Google Antigravity, Claude Code, Cursor, Codex, or Devin) with discrete engineering primitives to systematically discover raw project experience, audit technical truthfulness, enforce causality metric chains, and render high-fidelity, single-page A4 documents with zero external build tools.

### What it is NOT

- **NOT a Hardcoded Personal Resume**: It is completely generic. The schema `resume.json` decouples data from presentation, allowing any software developer (from university interns to 10-year tech leads) to populate and render their profile.
- **NOT an AI Buzzword Fabricator**: It rejects reckless fabrications (e.g. "led the entire distributed system"). It enforces an Ownership verb ladder, deep sub-module packaging, and technical defense self-check cards to withstand live interview grilling.
- **NOT a Bloated Toolchain with Heavy Runtime Dependencies**: The runtime eliminates LaTeX, Typst, Node.js and Docker build chains: a single self-contained `workbench.html` runs in any desktop browser with zero network access. Only the maintainer-side asset scripts and unit tests need `python3` / `node`.

### Architecture & Decoupled Layers

```text
ai-era-programmer-resume/
├── SKILL.md                          # Skill entry: routing, SOP and guardrails
├── references/                       # Domain knowledge and methodology
│   ├── ai-engineering.md             # AI engineer capability model
│   ├── data-contract.md              # SSOT resume.json schema
│   ├── resume-template.md            # Reference resume proven in big-tech loops
│   ├── roundtable-review-protocol.md # 4-role cross review protocol
│   ├── section-guide.md              # Section-by-section writing guide
│   ├── typographic-standards.md      # A4 one-page typography rules
│   └── writing-and-optimization.md   # Depth packaging and defence playbook
├── resources/                        # Zero-dependency workbench
│   ├── workbench.html                # 3-pane pixel-accurate A4 workbench
│   ├── logo-audit.html               # Audit board for all 47 institution marks
│   ├── tracker.html                  # Application tracker (local storage, CSV export)
│   ├── versions/                     # Per-role resume versions (includes en-general.json)
│   ├── resume.example.json           # Desensitized sample (tracked in repo)
│   ├── resume.json                   # Your local SSOT data (gitignored, auto-created)
│   ├── icons.js                      # Curated institution marks + alias matching
│   ├── logos/                        # 47 local marks (SVG / PNG, no network)
│   │   └── _vector/                  # Vector originals of heavy seals (re-export)
│   ├── css/                          # tokens / base / navbar / canvas / editor / modals
│   └── js/                           # engines, editor, canvas, mark cache and ledger
├── scripts/                          # Lightweight tooling
│   ├── bridge.py                     # Stdlib SSE preview server
│   ├── normalize_logos.py            # Equal-height normalisation of marks
│   ├── rasterize_logos.py            # Heavy seals → 192px PNG, originals kept
│   └── build_logo_cache.py           # Build inline cache + manifest (--check)
├── tests/
│   └── test_core.py                  # 48 kernel and page-contract tests
├── LICENSE                           # MIT
├── README.md                         # English documentation
└── README_zh.md                      # Chinese documentation
```

---

## ✨ Key Capabilities

### 1. 7-Style Master Template Matrix & Interactive Gallery

Equipped with 7 meticulously engineered templates catering to different engineering disciplines and corporate cultures, switchable instantaneously without data mutation:

| Template ID | Name | Core Aesthetic & Typographic Features | Target Persona |
| :--- | :--- | :--- | :--- |
| `classic` | **Classic Minimalist (ATS)** | Primary brand indicator bar, hairline rules, strict information density | Big Tech campus & experienced hiring; highest automated ATS screening score. |
| `banner` | **Modern Hero Banner** | Full-width immersive brand hero banner, white border avatar box | Frontend, Fullstack, and Product-minded engineers seeking immediate visual focus. |
| `sidebar` | **Two-Column Split** | 32% tinted sidebar for skills/basics, 68% main column for core projects | Engineers with expansive skillsets and multi-discipline architectures. |
| `timeline` | **Milestone Timeline** | Continuous vertical axis, geometric pulse nodes, milestone sequencing | Senior engineers, Staff developers, and Tech Leads showcasing progression. |
| `elegant` | **Executive Centered** | Symmetric centered layout, gradient hairline wings, generous tracking | MNCs, foreign investment banks, tech consultants, and academic researchers. |
| `pill` | **Modern Capsule Pill** | Solid brand rounded pill headers, dashed accent lines, modern UI feel | Next-gen startups, Web3 / AI native devs, UI/UX-conscious fullstack devs. |
| `swiss` | **Swiss Grid (International)**| Bauhaus brutalist hierarchy, heavy contrast, monospace section indices (`01 / `) | Systems programming, Linux kernel, infra, high-concurrency backend engineers. |

### 2. De-AI Vector Micro-Icon Engine

- Completely purges cheap, toy-like system emojis (`📞`, `✉️`, `🎓`, `💻`, `⚡`, `☑️`) that instantly expose AI-generated artifacts.
- Embedded with 30+ precision hairline vector SVG micro-icons (`12px`~`14px`, `stroke-width: 1.8`, Lucide standard) that dynamically inherit active brand palette colors without external network requests.

### 3. 12-Round Binary Search Auto-One-Page Convergence

- When candidate experience slightly overflows standard A4 bounds (exceeding 297mm height), the integrated binary search algorithm iteratively converges scale parameters across 12 discrete rounds.
- Dynamically pairs with the real-time **A4 Space Radar** to provide millimetric overflow warnings and page-break threshold detection.

### 4. Defense & Offense Engineering Packaging Protocol

- **Ownership Verb Ladder**: Strictly enforces `assist < contribute < handle < own < lead`. Never inflate partial contributions into system-wide ownership.
- **Causality Metric Chains**: Replaces decoupled business claims with rigorous technical telemetry (e.g. P99 latency reduction, QPS capacity ceiling, memory footprint reclamation).
- **Interview Defense Cards**: Automatically pairs each heightened project achievement with 3 predictable interviewer probe questions and structured defense rationales.

### 5. Dual-Track Zero-Dependency Persistence

- **Track A (Local Bridge Daemon)**: Standard library Python SSE file watcher (`scripts/bridge.py`) for live bidirectional sync between local IDEs and web preview.
- **Track B (W3C Native File System API)**: Direct folder authorization in modern desktop browsers, persisting `resume.json` without Python or Node.js runtimes.

---

## ⚙️ Requirements

- **Browser**: Any modern desktop browser (Chrome 90+, Edge 90+, Safari 15+, Firefox 90+).
- **Environment**: **Zero runtime dependencies**. Python 3.8+ is completely optional (only for local bridge SSE sync).

---

## 🚀 Quick Start

### 1. As an Agent Skill (Antigravity / Claude Code / Cursor / Codex)

Clone this repository into your personal or workspace agent skills directory:

```bash
git clone https://github.com/MeiSiristhebest/ai-era-programmer-resume.git .agents/skills/ai-era-programmer-resume
```

Instruct your AI coding agent:

```text
Please activate the ai-era-programmer-resume skill to tailor my resume for the attached JD.
Audit my technical bullets, interrogate unquantified claims, apply the Defense-and-Offense 
protocol to highlight engineering depth, and export the structured resume.json.
```

---

### 2. Standalone Zero-Dependency Workbench (Direct Browser Execution)

1. Navigate to `resources/` in your local clone.
2. Double-click [workbench.html](resources/workbench.html) to open in your browser.
3. Edit via Card Form or Markdown, select templates from the Gallery, and click **Export PDF** (`Ctrl+P` vector print).

---

### 3. Local Dev Real-Time SSE Sync (Python Bridge)

To edit `resume.json` in VS Code / Cursor while maintaining live A4 canvas synchronization:

```bash
python scripts/bridge.py --dir /path/to/your/resume-directory
```

Open `http://localhost:3456` in your browser. All filesystem modifications trigger sub-millisecond hot reloads.

> **Your data stays local.** Only the desensitized `resume.example.json` is committed. On first launch the Bridge copies it to `resume.json`, which is gitignored — your real name, phone, email and per-role versions under `resources/versions/` can never be pushed by accident.

---

## 🛡️ The 5 Absolute Engineering Invariants

1. **Data-Decoupled Single Source of Truth (SSOT)**:
   `resume.json` owns 100% of resume state; templates and UI styles never mutate underlying schema invariants.
2. **Zero-Dependency Self-Contained Runtime**:
   `workbench.html` contains 100% inline CSS/JS, 0 external CDN scripts, and 0 third-party font trackers, functioning completely offline.
3. **De-AI Visual Quality Gate**:
   Strict prohibition of system emojis; 100% inline monochrome hairline vector SVGs (`12px`~`14px`, `stroke-width: 1.8`).
4. **Deterministic A4 1-Page Convergence**:
   Overflows are resolved via 12-round binary search scaling and structural pruning, never by shrinking typography below readability thresholds.
5. **Defense-and-Offense Truthfulness Guarantee**:
   Strict 5-tier verb ladder, verifiable causality metrics, and mandatory interview defense self-check cards for all heightened claims.

---

## 📂 Project Structure

```text
ai-era-programmer-resume/
├── SKILL.md                          # Skill entry: routing, SOP and guardrails
├── references/                       # 7 domain knowledge documents
├── resources/                        # Zero-dependency workbench
│   ├── workbench.html                # 3-pane pixel-accurate A4 workbench
│   ├── logo-audit.html               # Audit board for all 47 institution marks
│   ├── tracker.html                  # Application tracker (local storage, CSV export)
│   ├── versions/                     # Per-role resume versions (includes en-general.json)
│   ├── resume.example.json           # Desensitized sample (tracked in repo)
│   ├── resume.json                   # Your local SSOT data (gitignored, auto-created)
│   ├── icons.js                      # Curated marks + alias matching
│   ├── logos/                        # 47 local marks (SVG / PNG, no network)
│   │   └── _vector/                  # Vector originals of heavy seals (re-export)
│   ├── css/                          # Design tokens and per-region styles
│   └── js/                           # Engines, editor, canvas, cache, ledger, versions, tracker
├── scripts/                          # bridge.py / normalize_logos.py / rasterize_logos.py / build_logo_cache.py
├── tests/test_core.py                # 48 kernel and page-contract tests
├── LICENSE · README.md · README_zh.md
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these standards before submitting pull requests:
- Ensure `workbench.html` remains 100% self-contained with 0 external CDN links.
- Strictly adhere to `references/data-contract.md` when introducing schema changes.
- Verify that all 7 templates pass the 12-round binary search auto-fit test.

---

## 📜 License

Distributed under the [MIT License](LICENSE). Copyright (c) 2026 MeiSiristhebest.

---

## ⭐ Star & Support

If this architecture, engineering implementation, or toolchain helps your learning or workflow, please consider giving it a ⭐ **Star** on GitHub!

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
