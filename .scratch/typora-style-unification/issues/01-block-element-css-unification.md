Status: completed

## Parent

`.scratch/typora-style-unification/PRD.md`

## What to build

统一 Typora 模式中所有块级元素的 CSS 样式，使其与预览模式（`.markdown-renderer *`）在视觉上保持一致。

修改 `wysiwygTheme()` 函数中的 CSS 值，包括：
- 编辑器内边距：`20px 24px` → `32px 40px`
- 标题 h1-h6 的字号从 `em` 改为 `px`，对齐预览模式具体数值
- h1 添加 `padding-bottom: 8px` + `border-bottom: 1px solid var(--border-color)`
- h1-h6 添加 `color: var(--text-heading)`
- 段落间距对齐为 `margin: 0 0 12px`
- 代码块 `border-radius: 8px` → `6px`，`margin: 8px 0` → `0 0 16px`
- 引用块左边框 `4px` → `2px`，颜色 `var(--text-muted)` → `var(--text-secondary)`，内边距对齐
- 行内代码颜色 `var(--code-color, #e06c75)` → `var(--text-code-error)`
- 粗体添加 `color: var(--text-heading)`
- 分割线边框颜色 `var(--border-light, #ddd)` → `var(--border-color)`
- 列表缩进和间距对齐

## Acceptance criteria

- [ ] `wysiwygTheme()` 中所有 CSS 值与预览模式一致
- [ ] 现有 `wysiwyg.test.ts` 测试全部通过
- [ ] 现有 `wysiwyg-integration.test.ts` 测试全部通过
- [ ] 亮色主题下 Typora 模式视觉与预览模式一致
- [ ] 暗色主题下 Typora 模式视觉与预览模式一致
- [ ] 四种视图模式切换正常（`Ctrl+Tab`）
- [ ] 编辑器字体设置和拼写检查设置正常工作
- [ ] 虚拟滚动和光标同步功能正常

## Blocked by

None - can start immediately
