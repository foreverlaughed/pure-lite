# Issue 01: 行号区域样式优化

## Status: ready-for-agent

## What to build

自定义 CodeMirror 行号区域的视觉样式，使其有独立背景色、缩小字体、中性灰色，与编辑区形成明确的视觉分隔。

## Acceptance criteria

- [ ] 行号区域有独立背景色（浅色 #F7F5F0，暗色 #2A2A2A），与编辑区形成层次感
- [ ] 行号字体比编辑区小 2px（通过 CSS 变量 `--line-number-font-size` 控制）
- [ ] 行号颜色为中性灰（浅色 #999，暗色 #555）
- [ ] 行号区域与编辑区之间有视觉分隔（背景色差异）
- [ ] 浅色/暗色模式下样式正确切换
- [ ] 现有行号功能（显示行号、当前行高亮）不受影响

## 技术要点

- 修改 `Editor.svelte` 的 `EditorView.theme`，追加 `.cm-gutters` 和 `.cm-lineNumbers` 样式
- 新增 CSS 变量：`--line-number-bg`、`--line-number-color`、`--line-number-font-size`
- 在 `app.css` 的浅色/暗色主题中定义这些变量

## Blocked by

None - can start immediately
