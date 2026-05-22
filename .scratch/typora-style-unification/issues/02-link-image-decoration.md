Status: completed

## Parent

`.scratch/typora-style-unification/PRD.md`

## What to build

为 Typora 模式新增链接和图片的装饰渲染，使用户在编辑时能直观识别链接和图片语法。

在 `buildWysiwygDecorations` 中新增两种装饰：
- **链接**：识别 CodeMirror 语法树中的 `Link` 节点，对整个 `[text](url)` 文本添加 `cm-wysiwyg-link` 装饰类（不隐藏任何标记）。样式：`color: var(--text-link); text-decoration: underline; text-underline-offset: 2px`
- **图片**：识别 `Image` 节点，对整个 `![alt](url)` 文本添加 `cm-wysiwyg-image` 装饰类（不隐藏任何标记）。样式：`background: var(--bg-code); border-radius: 6px; padding: 2px 6px`

## Acceptance criteria

- [ ] `buildWysiwygDecorations` 正确识别 `Link` 和 `Image` 语法节点
- [ ] 链接文本显示蓝色下划线样式
- [ ] 图片语法显示浅色背景框+圆角
- [ ] 链接和图片的 Markdown 标记（`[]()`、`![]()`）保持可见
- [ ] 新增单元测试覆盖链接和图片装饰
- [ ] 现有 `wysiwyg.test.ts` 测试全部通过
- [ ] 现有 `wysiwyg-integration.test.ts` 测试全部通过
- [ ] 虚拟滚动对新增装饰正常工作

## Blocked by

None - can start immediately
