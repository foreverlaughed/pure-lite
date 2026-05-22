# PRD: 素简编辑器区域样式优化 — 行号、排版、字体

## 问题陈述

素简当前的编辑器区域存在以下视觉问题：

1. **行号区域样式简陋**：使用 CodeMirror 默认行号样式，颜色浅灰、字体大小与编辑区相同、无独立背景，与编辑区之间缺乏视觉分隔，整体显得粗糙
2. **编辑区缺乏内边距**：文字内容紧贴编辑器边缘，没有留白，阅读体验不佳
3. **字体选择单一**：仅使用系统字体，无等宽字体选项，代码/Markdown 编辑体验不够专业
4. **字体无法自定义**：设置面板无编辑器字体选择功能，用户无法切换到自己喜欢的字体

## 解决方案

优化行号区域的视觉样式（独立背景、缩小字体、中性灰色）；为编辑区添加均匀内边距；在设置面板中添加编辑器字体选择（预置字体 + 系统字体 + 文件导入）；默认使用现代等宽字体。

## 用户故事

1. 作为用户，我希望行号区域有独立的背景色，与编辑区形成明确的视觉分隔
2. 作为用户，我希望行号字体比编辑区小 1-2px，视觉上更轻量
3. 作为用户，我希望行号颜色为中性灰（浅色 #999，暗色 #555），不抢夺编辑内容的注意力
4. 作为用户，我希望编辑区四周有 16-24px 的均匀内边距，文字不贴边
5. 作为用户，我希望编辑器默认使用现代等宽字体（如 JetBrains Mono），提升代码/Markdown 编辑体验
6. 作为用户，我希望在设置面板中可以选择编辑器字体
7. 作为用户，我希望字体选择下拉列表包含预置字体和系统已安装的字体
8. 作为用户，我希望可以导入 .ttf/.otf/.woff 字体文件到编辑器中使用
9. 作为用户，我希望导入的字体文件被持久化存储，重启后依然可用
10. 作为用户，我希望字体选择和字号设置互不干扰，可独立调整
11. 作为用户，我希望行号区域在暗色模式下也有合适的对比度
12. 作为用户，我希望编辑区的背景色与行号区域有层次感，不完全相同

## 实现决策

### 模块划分

#### 模块 1：行号样式优化
- **职责**：自定义 CodeMirror 行号区域的视觉样式
- **修改**：`Editor.svelte` 的 `EditorView.theme` 中添加 `.cm-gutters` 和 `.cm-lineNumbers` 样式
- **依赖**：无外部依赖
- **接口**：
  - CSS 变量：`--line-number-bg`（行号背景）、`--line-number-color`（行号颜色）、`--line-number-font-size`（行号字体大小）
  - 主题适配：浅色/暗色模式自动切换

#### 模块 2：编辑区内边距
- **职责**：为编辑区内容添加均匀内边距
- **修改**：`Editor.svelte` 的 `EditorView.theme` 中添加 `.cm-content` padding
- **依赖**：无外部依赖
- **接口**：
  - CSS 变量：`--editor-padding`（编辑区内边距，默认 20px）

#### 模块 3：字体管理
- **职责**：编辑器字体的选择、加载、持久化
- **修改**：`SettingsPanel.svelte` 添加字体选择 UI、`App.svelte` 添加字体管理状态、`Editor.svelte` 支持动态字体切换
- **依赖**：无外部依赖（字体加载使用 CSS `@font-face` + `font-family`）
- **接口**：
  - Props：`editorFont`（当前字体名称）、`onFontChange`（字体切换回调）
  - 持久化：`localStorage` key `sujian-editor-font`
  - 导入字体：File API 读取字体文件 → 创建 `@font-face` → 注入 `<style>` 标签

#### 模块 4：预置字体列表
- **职责**：提供可选的预置等宽字体列表
- **新建**：`src/lib/fonts.ts` 定义字体配置
- **接口**：
  - 字体列表：`{ name: string, family: string, source: 'preset' | 'system' | 'imported' }[]`
  - 预置字体：JetBrains Mono、Fira Code、Source Code Pro、Cascadia Code、IBM Plex Mono

### 技术决策

1. **CodeMirror 主题扩展**：使用 `EditorView.theme()` 在现有主题对象中追加行号和内边距样式，不引入额外主题包
2. **字体加载机制**：
   - 预置字体：通过 Google Fonts CDN 或本地 CSS 加载
   - 系统字体：直接使用 `font-family` 名称（浏览器自动检测已安装字体）
   - 导入字体：File API 读取 → `ArrayBuffer` → `Blob` → `URL.createObjectURL` → `@font-face` 注入
3. **字体持久化**：导入的字体文件以 Base64 存储在 localStorage（限制单文件 ≤500KB）
4. **CSS 变量架构**：所有新增样式通过 CSS 变量控制，方便主题切换和用户自定义
5. **行号背景色**：浅色模式 `#F7F5F0`（比编辑区略深），暗色模式 `#2A2A2A`（比编辑区略深）

### 状态管理

- `editorFont`：存储在 `localStorage` key `sujian-editor-font`，默认值 `JetBrains Mono`
- 导入的字体：存储在 `localStorage` key `sujian-imported-fonts`，格式 `{ name, base64, type }[]`
- `editorFontSize`：现有设置，保持不变

## 测试决策

### 测试原则
- 只测试外部行为，不测试实现细节
- 关注 CSS 变量是否正确应用、字体是否正确加载
- 使用 Vitest + Svelte Testing Library

### 测试模块

1. **行号样式测试**
   - 行号区域有独立背景色（通过 CSS 变量验证）
   - 行号字体大小小于编辑区

2. **编辑区内边距测试**
   - 编辑区内容有均匀 padding

3. **字体管理测试**
   - 字体切换后编辑器字体正确变化
   - 字体选择持久化到 localStorage
   - 导入字体后可选择使用

### 先例
- 现有 `SettingsPanel.svelte` 的设置项模式（字号、主题等）
- 现有 `app.css` 的 CSS 变量架构

## 不在范围内

- 编辑器主题/配色方案的全面重构（仅优化行号和编辑区层次）
- 代码语法高亮主题的自定义
- 编辑器行高（line-height）的设置项
- 编辑器字间距（letter-spacing）的设置项
- 字体文件的云端同步
- 字体预览功能（选择前预览效果）

## 补充说明

- 本 PRD 涉及 4 个模块的实现：行号样式 → 编辑区内边距 → 字体管理 → 预置字体
- 每个模块可独立验证和合并
- 所有样式通过 CSS 变量控制，保持与现有主题系统的兼容性
- 字体导入功能需注意文件大小限制（Base64 存储在 localStorage）
