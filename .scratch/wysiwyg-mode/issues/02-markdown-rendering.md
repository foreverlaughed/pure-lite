# Markdown渲染和实时预览

## Status: ready-for-agent

## What to build

实现Markdown源码到可视化HTML的实时渲染功能。用户在编辑Markdown源码时，能够立即看到渲染后的效果。

## Acceptance criteria

- [ ] 创建MarkdownRenderer.svelte组件
- [ ] 组件能够将Markdown源码解析为AST
- [ ] 组件能够将AST渲染为可视化HTML
- [ ] 支持所有素简现有的Markdown扩展语法（表格、任务列表、数学公式、图表）
- [ ] 渲染性能达到毫秒级响应
- [ ] 支持代码块语法高亮
- [ ] 支持数学公式渲染
- [ ] 支持图表渲染

## Blocked by

- 01-basic-wysiwyg-editor