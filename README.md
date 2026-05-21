# 素简 (SuJian)

一款极致轻量、毫秒级启动、视觉温润如纸的本地 `.txt`/`.md` 双模文本编辑器。

## 项目简介

素简是一款基于 Tauri + Svelte + CodeMirror 6 构建的本地优先文本编辑器。完全离线运行，零网络请求，隐私优先。支持纯文本和 Markdown 双模自适应编辑，Markdown 笔记提供源码编辑、分栏对照、全屏预览三种视图，内置 Mermaid 图表和 KaTeX 数学公式渲染。

## 核心特性

- **毫秒级启动** — 基于 Tauri 原生 WebView，启动速度极快
- **暖色调纸质感 UI** — 放弃冰冷科技蓝，采用温暖浅米色设计
- **双模编辑** — 同时支持 `.txt` 纯文本和 `.md` Markdown 笔记
- **三种视图** — 编辑（纯源码）、分栏（源码+预览）、预览（纯渲染）
- **完整 Markdown** — CommonMark 规范 + 代码高亮 + 任务列表 + 表格
- **Mermaid 图表** — 在笔记中直接绘制流程图、序列图等
- **KaTeX 数学公式** — 支持行内 `$...$` 和块级 `$$...$$` 数学表达式
- **零网络请求** — 所有渲染均在本地完成，远程图片仅显示替代文本
- **自动保存** — 停止输入 1.5 秒后自动保存，永不丢失工作
- **会话恢复** — 记住上次打开的笔记和窗口位置
- **文件冲突检测** — 外部修改当前笔记时提示重新加载

## 界面预览

```
+------------------------------------------------------------------------+
| 🔍 搜索笔记...      |  标题                         [ 编辑 | 分栏 | 预览 ] |
+----------------------+--------------------------------------------------+
| + 新建笔记           |                                                  |
| 📂 导入              |  # 欢迎使用素简                                  |
|                      |                                                  |
| 📄 欢迎使用素简      |  素简是一款轻量级的本地优先文本编辑器。           |
|    素简是一款轻量... |                                                  |
|    05-21 · 147字     |  > 这是一段优雅的引用文本                         |
|                      |                                                  |
| 📄 我的笔记          |  - 支持 Markdown                                 |
|    这是我的第二篇... |  - 支持代码高亮                                   |
|    05-20 · 89字      |  - 支持 Mermaid 图表                             |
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
│       ├── markdown-renderer.ts  # Markdown 渲染管道
│       ├── enhance-preview.ts    # Mermaid/KaTeX 增强
│       ├── session.ts            # 会话持久化
│       ├── file-conflict.ts      # 文件冲突检测
│       ├── Sidebar.svelte        # 侧边栏组件
│       ├── NoteCard.svelte       # 笔记卡片组件
│       ├── Editor.svelte         # CodeMirror 编辑器
│       ├── Preview.svelte        # Markdown 预览
│       ├── StatusBar.svelte      # 底部状态栏
│       ├── ViewModeSwitcher.svelte # 视图切换器
│       ├── WelcomeScreen.svelte  # 欢迎界面
│       └── ContextMenu.svelte    # 右键菜单
├── src-tauri/                    # Rust 后端
│   ├── src/
│   │   ├── lib.rs                # Tauri 命令实现
│   │   └── main.rs               # 程序入口
│   ├── Cargo.toml                # Rust 依赖
│   └── tauri.conf.json           # Tauri 配置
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

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+N` | 新建笔记 |
| `Ctrl+S` | 强制保存 |
| `Ctrl+Tab` | 切换视图模式（仅 Markdown） |
| `Ctrl+Z` / `Ctrl+Y` | 撤销 / 重做（CodeMirror 原生） |

## 设计规范

### 色彩系统

| 用途 | 颜色 | Tailwind 类 |
|------|------|-------------|
| 全局背景 | `#FBF9F6` | `bg-[#FBF9F6]` |
| 侧边栏背景 | `#FAF7F2` | `bg-[#FAF7F2]` |
| 主文字 | `#2D2D2D` | `text-[#2D2D2D]` |
| 副文字 | `#B0B0B0` | `text-[#B0B0B0]` |
| 边框 | `#EBE8E0` | `border-[#EBE8E0]` |
| 选中项背景 | `#F3EFE9` | `bg-[#F3EFE9]` |
| 引用边框 | `#E6E2DB` | `border-[#E6E2DB]` |
| 代码背景 | `#F3F0EA` | `bg-[#F3F0EA]` |

### 字体

- 正文：系统默认无衬线字体（PingFang SC、Microsoft YaHei）
- 代码：等宽字体（Cascadia Code、Fira Code、JetBrains Mono、Consolas）

## 测试

```bash
# 运行前端测试
npm run test

# 运行 Rust 测试
cd src-tauri && cargo test --lib

# 类型检查
npm run check
```

## 架构决策

详见 `docs/adr/` 目录：

- [ADR-0001: Markdown 渲染范围](docs/adr/0001-full-markdown-rendering-scope.md) — 为何包含 Mermaid 和 KaTeX

## 许可证

本项目为私有项目，未经授权不得使用或分发。
