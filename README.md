# 素简 (SuJian)

一款极致轻量、毫秒级启动、视觉温润如纸的本地 `.txt`/`.md` 双模文本编辑器。

## 项目简介

素简是一款基于 Tauri + Svelte + CodeMirror 6 构建的本地优先文本编辑器。完全离线运行，零网络请求，隐私优先。支持纯文本和 Markdown 双模自适应编辑，Markdown 笔记提供源码编辑、分栏对照、全屏预览、Typora模式四种视图，内置 Mermaid 图表和 KaTeX 数学公式渲染。

## 核心特性

- **毫秒级启动** — 基于 Tauri 原生 WebView，启动速度极快
- **暖色调纸质感 UI** — 放弃冰冷科技蓝，采用温暖浅米色设计
- **双模编辑** — 同时支持 `.txt` 纯文本和 `.md` Markdown 笔记
- **四种视图** — 编辑（纯源码）、分栏（源码+预览）、预览（纯渲染）、Typora模式（所见即所得）
- **Typora模式** — Markdown语法符号在输入过程中保持可见，语法完整时自动渲染，所见即所得体验。样式与预览模式完全统一（标题、引用、代码块、链接、图片、任务列表checkbox）
- **完整 Markdown** — CommonMark 规范 + 代码高亮 + 任务列表 + 表格
- **Mermaid 图表** — 在笔记中直接绘制流程图、序列图等
- **KaTeX 数学公式** — 支持行内 `$...$` 和块级 `$$...$$` 数学表达式
- **零网络请求** — 所有渲染均在本地完成，远程图片仅显示替代文本
- **自动保存** — 可配置的自动保存功能（默认 5 秒），永不丢失工作
- **会话恢复** — 记住上次打开的笔记和窗口位置/侧边栏状态
- **文件冲突检测** — 外部修改当前笔记时提示重新加载，智能过滤误报
- **自定义标题栏** — 动态显示文件名，集成常用操作按钮（撤销、保存、删除）
- **侧边栏收起/展开** — 流畅的抽屉式滑动动画，获得更大编辑空间
- **编辑区信息栏** — 显示文件名、字数、保存时间、保存状态
- **笔记导出** — 右键菜单导出笔记到指定位置
- **主题切换** — 支持浅色/深色/跟随系统三种模式
- **笔记目录** — 设置面板显示当前工作区，支持修改
- **设置面板** — 从右侧滑出的设置界面，包含多项可配置选项

## 界面预览

```
+------------------------------------------------------------------------+
| [侧边栏] [撤销] [保存] [删除]    素简 — 欢迎使用素简.md   [设置] [—][□][×] |
+------------------------------------------------------------------------+
| 欢迎使用素简              14:30 保存 | 147 字 | 已保存     [编辑|分栏|预览] |
+----------------------+--------------------------------------------------+
| + 新建笔记           |                                                  |
| 🔍 搜索笔记...       |  # 欢迎使用素简                                  |
|                      |                                                  |
| 📄 欢迎使用素简      |  素简是一款轻量级的本地优先文本编辑器。           |
|    素简是一款轻量... |                                                  |
|    5分钟前 · 147字   |  > 这是一段优雅的引用文本                         |
|                      |                                                  |
| 📄 我的笔记          |  - 支持 Markdown                                 |
|    这是我的第二篇... |  - 支持代码高亮                                   |
|    昨天 · 89字       |  - 支持 Mermaid 图表                             |
+----------------------+--------------------------------------------------+
| Ln 16 · 编辑 · UTF-8 · 2.4 KB                                         |
+------------------------------------------------------------------------+
```

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 后端 | Rust + Tauri 2 | 原生性能，安全的系统访问 |
| 前端 | Svelte 5 + TypeScript | 编译时框架，无运行时开销 |
| 样式 | Tailwind CSS 4 | 原子化 CSS，按需生成 |
| 编辑器 | CodeMirror 6 | 高性能代码编辑器内核 |
| 渲染 | Unified + Remark + Rehype | Markdown 处理管道 |
| 图表 | Mermaid 11 | 客户端图表渲染 |
| 公式 | KaTeX | 客户端数学公式渲染 |
| 图标 | Lucide Svelte | 轻量级图标库 |

## 快速开始

### 环境要求

- Node.js 18+
- Rust 1.70+
- Tauri CLI

### 安装依赖

```bash
# 安装前端依赖
npm install

# 安装 Rust 依赖（首次需要）
cd src-tauri && cargo fetch && cd ..
```

### 开发模式

```bash
npm run tauri dev
```

### 构建发布版

```bash
npm run tauri build
```

## 项目结构

```
素简/
├── src/                          # 前端源码
│   ├── App.svelte                # 主应用组件
│   ├── main.ts                   # 入口文件
│   ├── app.css                   # 全局样式
│   ├── test-setup.ts             # 测试环境配置
│   └── lib/                      # 组件与工具
│       ├── types.ts              # TypeScript 类型定义
│       ├── workspace.ts          # 工作区过滤/排序逻辑
│       ├── note-utils.ts         # 笔记工具函数
│       ├── view-mode.ts          # 视图模式管理
│       ├── wysiwyg.ts            # Typora模式装饰插件
│       ├── wysiwyg-keybindings.ts # Typora模式快捷键
│       ├── CursorSync.ts         # Typora模式光标同步
│       ├── VirtualScrollManager.ts # 虚拟滚动管理
│       ├── markdown-lint.ts      # Markdown语法检测
│       ├── markdown-renderer.ts  # Markdown 渲染管道
│       ├── enhance-preview.ts    # Mermaid/KaTeX 增强
│       ├── session.ts            # 会话持久化
│       ├── file-conflict.ts      # 文件冲突检测
│       ├── word-count.ts         # 字数统计（Markdown 剥离）
│       ├── TitleBar.svelte       # 自定义标题栏
│       ├── Sidebar.svelte        # 侧边栏组件
│       ├── NoteCard.svelte       # 笔记卡片组件
│       ├── Editor.svelte         # CodeMirror 编辑器
│       ├── WysiwygEditor.svelte  # Typora模式编辑器
│       ├── EditorInfoBar.svelte  # 编辑区信息栏
│       ├── Preview.svelte        # Markdown 预览
│       ├── StatusBar.svelte      # 底部状态栏
│       ├── ViewModeSwitcher.svelte # 视图切换器
│       ├── WelcomeScreen.svelte  # 欢迎界面
│       ├── ContextMenu.svelte    # 右键菜单
│       └── SettingsPanel.svelte  # 设置面板
├── src-tauri/                    # Rust 后端
│   ├── src/
│   │   ├── lib.rs                # Tauri 命令实现
│   │   └── main.rs               # 程序入口
│   ├── Cargo.toml                # Rust 依赖
│   ├── tauri.conf.json           # Tauri 配置
│   └── capabilities/
│       └── default.json          # Tauri v2 权限配置
├── docs/                         # 项目文档
│   ├── adr/                      # 架构决策记录
│   └── agents/                   # Agent 技能配置
├── .scratch/                     # 本地 Issue 追踪
│   └── sujian/
│       ├── PRD.md                # 产品需求文档
│       └── issues/               # 各功能 Issue
├── package.json                  # Node.js 依赖
├── vite.config.ts                # Vite 构建配置
├── svelte.config.js              # Svelte 配置
├── tsconfig.json                 # TypeScript 配置
├── CONTEXT.md                    # 项目领域术语
└── CLAUDE.md                     # Agent 技能配置
```

## 核心概念

### 笔记 (Note)

素简管理的原子单位，可以是 `.txt` 或 `.md` 文件。保留"文件"一词用于操作系统层面的概念（路径、编码、字节大小）。

### 工作区 (Workspace)

用户指定的根目录，素简管理的所有笔记都存放于此。侧边栏列出该目录下的所有 `.txt`/`.md` 文件。

### 外部笔记 (External Note)

从工作区外部打开的 `.txt`/`.md` 文件。素简将其保存回原始路径——工作区不拥有它。外部笔记在当前会话期间显示在侧边栏的"打开的文件"区域。

### 导入 (Import)

将外部 `.md` 或 `.txt` 文件复制到工作区的操作。与"打开"不同——导入创建一个工作区拥有的副本；打开则直接编辑原文件。

### 导出 (Export)

将笔记复制到用户指定的保存位置。对 `.md` 文件直接复制；对 `.txt` 文件可选择是否转为 Markdown 格式后保存。

### 窗口标题栏 (Title Bar)

窗口最上方的自定义无边框标题栏。左侧显示操作按钮（收起/展开侧边栏、撤销、保存、删除），中间显示"素简 — {当前笔记文件名}"，右侧显示设置按钮和窗口控制按钮。

### 编辑区信息栏 (Editor Info Bar)

编辑器顶部的元数据行，显示当前笔记的文件名、最后保存时间、纯文本字数、已保存/未保存状态。

### Typora模式 (Typora Mode)

所见即所得编辑模式，用户在编辑时直接看到渲染后的Markdown效果。该模式完全复制Typora的编辑行为，包括实时渲染、光标同步、快捷键支持等。作为第四种视图模式添加，保留现有的编辑、分栏和预览模式。

### Marker延迟隐藏 (Deferred Marker Hiding)

Typora模式的核心渲染行为：Markdown语法符号（如 `#`、`**`、`` ` ``、`>`、`-`、`---` 等）在输入过程中保持原始文本可见。只有当语法完整时（如 `# 标题`、`**粗体**`、`` `代码` ``），才隐藏语法符号并应用对应的渲染样式。这确保用户在输入过程中始终能看到原始Markdown，获得明确的视觉反馈。

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+N` | 新建笔记 |
| `Ctrl+S` | 强制保存 |
| `Ctrl+Tab` | 切换视图模式（仅 Markdown） |
| `Ctrl+B` | 收起/展开侧边栏 |
| `Ctrl+,` | 打开设置面板 |
| `Ctrl+Z` / `Ctrl+Y` | 撤销 / 重做（CodeMirror 原生） |

## 设计规范

### 色彩系统

#### 浅色主题（默认）

| 用途 | 颜色 | CSS 变量 |
|------|------|----------|
| 全局背景 | `#FAF8F4` | `--bg-primary` |
| 侧边栏背景 | `#FAF7F2` | `--bg-sidebar` |
| 主文字 | `#2D2D2D` | `--text-primary` |
| 副文字 | `#6B6B6B` | `--text-secondary` |
| 边框 | `#EBE8E0` | `--border-color` |
| 悬停背景 | `#F3EFE9` | `--hover-bg` |
| 选中项背景 | `#EDE8DE` | `--active-bg` |
| 主按钮背景 | `#2D2D2D` | `--btn-primary-bg` |
| 编辑器背景 | `#FFFFFF` | `--editor-bg` |

#### 深色主题

| 用途 | 颜色 | CSS 变量 |
|------|------|----------|
| 全局背景 | `#1E1E1E` | `--bg-primary` |
| 侧边栏背景 | `#252526` | `--bg-sidebar` |
| 主文字 | `#D4D4D4` | `--text-primary` |
| 副文字 | `#808080` | `--text-secondary` |
| 边框 | `#3E3E3E` | `--border-color` |
| 悬停背景 | `#2A2D2E` | `--hover-bg` |
| 选中项背景 | `#37373D` | `--active-bg` |
| 主按钮背景 | `#0E639C` | `--btn-primary-bg` |
| 编辑器背景 | `#1E1E1E` | `--editor-bg` |

### 字体

- 正文：系统默认无衬线字体（PingFang SC、Microsoft YaHei）
- 代码：等宽字体（Cascadia Code、Fira Code、JetBrains Mono、Consolas）
- 编辑器字号：可配置（12/14/16/18/20px，默认 14px）

## 测试

```bash
# 运行前端测试
npm run test

# 运行 Rust 测试
cd src-tauri && cargo test --lib

# 类型检查
npm run check
```

测试覆盖 338 个用例，涵盖视图模式、Typora模式装饰、光标同步、虚拟滚动、内容持久化、链接/图片装饰、任务列表checkbox等核心功能。

## 架构决策

详见 `docs/adr/` 目录：

- [ADR-0001: Markdown 渲染范围](docs/adr/0001-full-markdown-rendering-scope.md) — 为何包含 Mermaid 和 KaTeX

## 许可证

本项目为私有项目，未经授权不得使用或分发。
