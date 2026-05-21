# 素简 (SuJian) — 轻量文本编辑器

## Problem Statement

现有文本编辑器要么功能臃肿（VS Code、Typora），要么视觉冰冷（Notepad++、Sublime Text 默认主题）。用户需要一个**毫秒级启动、视觉温润如纸、隐私优先**的 `.txt`/`.md` 双模编辑器，既能写纯文本，也能享受完整的 Markdown 写作体验（含图表和数学公式），且零网络请求。

## Solution

素简——基于 Tauri + Svelte + CodeMirror 6 的本地文本编辑器。工作区管理模式，暖色调纸质感 UI，支持纯文本和 Markdown 双模自适应。Markdown 笔记提供源码编辑、分栏对照、全屏预览三种视图，内置 Mermaid 图表和 KaTeX 数学公式渲染。

## User Stories

1. As a writer, I want to open a folder as my workspace, so that all my notes are organized in one place
2. As a writer, I want to see all my notes listed in a sidebar, so that I can quickly find and switch between them
3. As a writer, I want to search notes by title and content, so that I can find what I need even in a large collection
4. As a writer, I want to create new notes in both `.md` and `.txt` format, so that I can choose the appropriate format for each piece
5. As a writer, I want to edit `.txt` files in a clean plain-text editor, so that I can write without any formatting distractions
6. As a writer, I want to edit `.md` files with syntax highlighting, so that I can see the structure of my markup clearly
7. As a writer, I want to preview my Markdown rendered in real time (split view), so that I can see how it will look as I type
8. As a writer, I want a full-screen preview mode for Markdown, so that I can read the final result without editor clutter
9. As a writer, I want to write Mermaid diagrams in my notes, so that I can include flowcharts and sequence diagrams
10. As a writer, I want to write LaTeX math formulas in my notes, so that I can include mathematical notation
11. As a writer, I want my changes saved automatically, so that I never lose work
12. As a writer, I want to open `.txt`/`.md` files from anywhere on my system, so that I can edit files outside my workspace
13. As a writer, I want to import external files into my workspace, so that I can organize scattered documents
14. As a writer, I want to rename and delete notes, so that I can keep my workspace organized
15. As a writer, I want a warm paper-like visual design, so that the editor feels comfortable during long writing sessions
16. As a writer, I want the app to remember my last note and window position, so that I can pick up where I left off
17. As a writer, I want to drag and drop files into the app, so that I can open or import notes quickly
18. As a writer, I want keyboard shortcuts for common actions, so that I can work efficiently
19. As a writer, I want to be warned if a file changes externally, so that I don't accidentally overwrite someone else's edits

## Out of Scope

- Cloud sync / multi-device support
- Plugins / extensions
- Tab-based multi-document editing (single-document only)
- WYSIWYG formatting toolbar
- Non-UTF-8 encoding support
- Remote image fetching
- Print / PDF export
