# 更新日志

本文档记录素简项目的所有重要变更。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.1.0] - 2026-05-21

### 新增

#### 核心功能
- **文件系统后端**：实现 8 个 Tauri 命令（读取、写入、扫描、监听、删除、重命名、复制、保存对话框）
- **工作区管理**：首次启动选择目录，后续启动自动加载
- **侧边栏**：笔记列表、搜索过滤、笔记卡片（标题、预览、日期、字数）
- **新建笔记**：支持 Markdown 和纯文本两种格式，自动生成不重复文件名
- **CodeMirror 编辑器**：集成 CodeMirror 6，支持纯文本和 Markdown 语法高亮
- **视图模式**：三模式切换器（编辑/分栏/预览）
- **Markdown 预览**：基于 Unified/Remark/Rehype 的完整渲染管道
- **Mermaid 图表**：懒加载 Mermaid.js，支持流程图、序列图等
- **KaTeX 数学公式**：懒加载 KaTeX，支持行内和块级数学表达式
- **外部文件**：打开外部文件、导入到工作区、从列表移除
- **文件管理**：右键菜单（重命名、删除）、慢速双击重命名、删除确认
- **拖放支持**：拖放文件到编辑器区域或侧边栏
- **快捷键**：Ctrl+N（新建）、Ctrl+S（保存）、Ctrl+Tab（切换视图）
- **会话持久化**：记住上次打开的笔记和窗口位置
- **文件冲突检测**：外部修改时提示重新加载或保留

#### UI/UX
- 暖色调纸质感设计（#FBF9F6、#FAF7F2、#F3EFE9）
- 无边框窗口设计
- 胶囊形视图切换器
- 底部状态栏（行号、模式、编码、文件大小）
- 欢迎界面（空工作区自动创建欢迎笔记）
- 右键上下文菜单
- 文件冲突对话框

#### 测试
- 67 个前端测试（workspace、note-utils、view-mode、markdown-renderer、session、file-conflict）
- 14 个 Rust 单元测试
- localStorage mock 测试环境

### 技术栈
- Tauri 2.5.2
- Svelte 5.55.5
- TypeScript 6.0.2
- Tailwind CSS 4.1.6
- CodeMirror 6
- Vite 8.0.12
- Vitest 4.1.7

## [0.0.1] - 2026-05-21

### 新增
- 项目脚手架初始化
- Tauri + Svelte + TypeScript + Tailwind CSS 基础配置
- 无边框窗口配置
- 基础热重载配置
