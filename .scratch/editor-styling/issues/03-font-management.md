# Issue 03: 字体管理核心 + 预置字体

## Status: ready-for-agent

## What to build

实现编辑器字体管理基础设施：字体选择 UI（设置面板下拉列表）、字体切换逻辑、持久化存储、预置等宽字体列表。

## Acceptance criteria

- [ ] 设置面板中新增"编辑器字体"下拉选择器
- [ ] 下拉列表包含 5 个预置等宽字体：JetBrains Mono、Fira Code、Source Code Pro、Cascadia Code、IBM Plex Mono
- [ ] 选择字体后编辑器立即切换到该字体
- [ ] 字体选择持久化到 localStorage（key: `sujian-editor-font`），重启后恢复
- [ ] 默认字体为 JetBrains Mono
- [ ] 字体切换不影响字号设置
- [ ] 新增 `src/lib/fonts.ts` 定义字体配置数据结构

## 技术要点

- `fonts.ts` 导出字体列表 `{ name, family, source }[]`
- `SettingsPanel.svelte` 添加字体下拉选择器（复用现有设置项样式）
- `App.svelte` 管理 `editorFont` 状态，传递给 `Editor.svelte`
- `Editor.svelte` 通过 `EditorView.theme` 动态应用 `font-family`
- 预置字体通过 Google Fonts CDN 加载（在 `index.html` 中添加 `<link>` 标签）

## Blocked by

None - can start immediately
