Status: completed

## Parent

`.scratch/typora-style-unification/PRD.md`

## What to build

为 Typora 模式的任务列表新增可视 checkbox 渲染和点击交互功能。

实现细节：
1. 创建 `TaskCheckboxWidget extends WidgetType`，根据 `- [ ]` 或 `- [x]` 生成对应的 checkbox DOM 元素
2. 在 `buildWysiwygDecorations` 中，对 `TaskListItem` 节点，将 `- [ ]` / `- [x]` 标记替换为 `TaskCheckboxWidget`（使用 `Decoration.widget()`）
3. 点击 checkbox 时，自动修改底层 Markdown 文本（`- [ ]` ↔ `- [x]`），同步更新编辑器状态
4. checkbox 样式与预览模式 `input[type="checkbox"]` 一致（`margin-right: 6px`）

关键交互逻辑：
- checkbox 点击事件需要通过 CodeMirror 的 `ViewPlugin` 或 `EditorView.updateListener` 处理
- 点击时需要精确定位到 checkbox 对应的行，修改 `[ ]` → `[x]` 或反向
- 修改后需要触发 `view.dispatch()` 更新文档状态

## Acceptance criteria

- [ ] `- [ ]` 和 `- [x]` 在 Typora 模式下渲染为可视 checkbox
- [ ] 点击 checkbox 能切换 `- [ ]` ↔ `- [x]` 状态
- [ ] 切换后 Markdown 源码正确更新
- [ ] checkbox 样式与预览模式一致
- [ ] 新增 `TaskCheckboxWidget` 单元测试（DOM 生成）
- [ ] 新增 checkbox 点击交互测试
- [ ] 现有 `wysiwyg.test.ts` 测试全部通过
- [ ] 现有 `wysiwyg-integration.test.ts` 测试全部通过
- [ ] 虚拟滚动对 checkbox widget 正常工作
- [ ] 光标不会落在 checkbox widget 内部

## Blocked by

None - can start immediately
