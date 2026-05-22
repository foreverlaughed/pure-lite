# PRD：Typora 模式与预览模式样式统一

## Problem Statement

素简的 Typora 模式（所见即所得编辑）和预览模式使用完全不同的渲染引擎和 CSS 系统。两者在间距、字号、颜色、边框等视觉属性上存在显著差异，导致用户在 Typora 模式和预览模式之间切换时，内容出现明显的视觉跳动。此外，Typora 模式缺少链接、图片、任务列表 checkbox 等预览模式已有的渲染元素，降低了所见即所得的编辑体验。

## Solution

调整 Typora 模式的 CodeMirror 装饰样式（`cm-wysiwyg-*` CSS 类），使其与预览模式的 `.markdown-renderer *` 样式在视觉上保持一致。同时为链接、图片、任务列表 checkbox 添加装饰渲染，提升 Typora 模式的编辑体验。

## User Stories

1. 作为素简用户，我在 Typora 模式下编辑 Markdown 时，希望标题的字号、间距与预览模式一致，这样切换视图时内容不会跳动
2. 作为素简用户，我希望 Typora 模式的 h1 标题有底部分割线，与预览模式的视觉风格一致
3. 作为素简用户，我希望 Typora 模式的段落间距与预览模式一致，使阅读体验连贯
4. 作为素简用户，我希望 Typora 模式的引用块左边框粗细（2px）和颜色（`--text-secondary`）与预览模式一致
5. 作为素简用户，我希望 Typora 模式的代码块圆角（6px）和外边距与预览模式一致
6. 作为素简用户，我希望 Typora 模式的行内代码颜色与预览模式一致（使用 `--text-code-error` 变量）
7. 作为素简用户，我在 Typora 模式下看到链接时，希望它有蓝色下划线样式，与预览模式一致，这样我能一眼识别可点击的链接
8. 作为素简用户，我在 Typora 模式下看到图片语法时，希望它有视觉占位提示（浅色背景+圆角），这样我知道这里是图片
9. 作为素简用户，我在 Typora 模式下编辑任务列表时，希望看到可视的 checkbox 并能点击切换状态，这样我不需要手动编辑 `- [ ]` 文本
10. 作为素简用户，我希望 Typora 模式的内边距（32px 40px）与预览模式一致，使内容区域的留白统一
11. 作为素简用户，我希望 Typora 模式下粗体文字的颜色与预览模式一致（使用 `--text-heading` 变量）
12. 作为素简用户，我希望 Typora 模式的分割线样式与预览模式完全一致
13. 作为素简用户，我希望 Typora 模式的列表缩进和间距与预览模式一致
14. 作为素简用户，我使用快捷键切换视图模式时，不希望出现任何功能异常
15. 作为素简用户，我希望 Typora 模式的虚拟滚动和光标同步功能在样式修改后依然正常工作
16. 作为素简用户，我希望暗色主题和亮色主题下 Typora 模式的样式都正确显示
17. 作为素简用户，我希望修改后的 Typora 模式不影响纯文本笔记（`.txt`）的编辑体验
18. 作为素简用户，我希望 Typora 模式的编辑器字体设置和拼写检查设置在样式修改后依然正常工作
19. 作为素简用户，我希望 Typora 模式的实时 lint 检查在样式修改后依然正常工作
20. 作为素简用户，我希望 Typora 模式的快捷键（Ctrl+B、Ctrl+I、Ctrl+K 等）在样式修改后依然正常工作

## Implementation Decisions

### 架构决策

- **方案选择**：调整 CodeMirror 装饰样式（方案 1），保持现有架构不变
- **不改动渲染引擎**：不引入 unified+remark+rehype 管道到 Typora 模式
- **不改动字体**：Typora 模式保持等宽字体（JetBrains Mono），不分离正文/代码字体
- **不添加代码语法高亮**：代码块保持纯色背景
- **分批策略**：第一批（本 PRD）= 链接、图片占位、任务列表 checkbox；第二批（未来）= 表格、KaTeX、Mermaid

### 样式统一决策

| 元素 | 改动 | 目标值（对齐预览模式） |
|------|------|----------------------|
| 内边距 | `padding: 20px 24px` → `32px 40px` | 与 `.markdown-renderer` 一致 |
| h1 | 添加 `padding-bottom: 8px` + `border-bottom: 1px solid var(--border-color)` | 与 `h1` 样式一致 |
| h1 字号 | `1.8em` → `28px` | 与 `h1` 一致 |
| h2 | `margin-top: 0.4em, margin-bottom: 0.2em` → `margin: 28px 0 12px` | 与 `h2` 一致 |
| h2 字号 | `1.5em` → `22px` | 与 `h2` 一致 |
| h3 | 添加底部边距 `margin: 24px 0 8px` | 与 `h3` 一致 |
| h3 字号 | `1.25em` → `18px` | 与 `h3` 一致 |
| h4 字号 | `1.1em` → `16px` | 保持递减比例 |
| h5 字号 | `1em` → `15px` | 保持递减比例 |
| h6 字号 | `0.9em` → `14px` | 保持递减比例 |
| 段落间距 | `margin-bottom: 0.5em` → `margin: 0 0 12px` | 与 `p` 一致 |
| 代码块圆角 | `border-radius: 8px` → `6px` | 与 `pre` 一致 |
| 代码块边距 | `margin: 8px 0` → `0 0 16px` | 与 `pre` 一致 |
| 引用块左边框 | `4px solid` → `2px solid` | 与 `blockquote` 一致 |
| 引用块颜色 | `var(--text-muted)` → `var(--text-secondary)` | 与 `blockquote` 一致 |
| 引用块内边距 | `padding-left: 16px` → `padding: 4px 16px` | 与 `blockquote` 一致 |
| 行内代码颜色 | `var(--code-color, #e06c75)` → `var(--text-code-error)` | 与 `code` 一致 |
| 粗体颜色 | 无 → `color: var(--text-heading)` | 与 `strong` 一致 |

### 新增装饰决策

| 元素 | 实现方式 | 样式 |
|------|----------|------|
| **链接** | 在 `buildWysiwygDecorations` 中识别 `Link` 节点，对整体添加 `cm-wysiwyg-link` 装饰（不隐藏标记） | `color: var(--text-link); text-decoration: underline; text-underline-offset: 2px` |
| **图片** | 在 `buildWysiwygDecorations` 中识别 `Image` 节点，对整体添加 `cm-wysiwyg-image` 装饰（不隐藏标记） | `background: var(--bg-code); border-radius: 6px; padding: 2px 6px` |
| **任务列表 checkbox** | 创建 `TaskCheckboxWidget extends WidgetType`，在 `buildWysiwygDecorations` 中用 `Decoration.widget()` 替换 `- [ ]` / `- [x]` 文本为可视 checkbox 元素 | 与预览模式 `input[type="checkbox"]` 样式一致，点击时切换底层 Markdown 文本 |
| **h1-6 颜色** | 在 heading 样式中添加 `color: var(--text-heading)` | 与预览模式一致 |

### 兼容性保护清单

- 四种视图模式切换（`Ctrl+Tab`）正常
- Typora 模式的核心编辑功能：标记隐藏、光标同步、虚拟滚动、快捷键、lint 检查
- 预览模式渲染不受影响
- 分栏模式左右联动正常
- 纯文本笔记（`.txt`）不受影响
- 编辑器字体设置、拼写检查设置正常工作
- 主题切换（亮色/暗色）两种模式下都正常
- 侧边栏、标题栏、设置面板等 UI 组件不受影响

## Testing Decisions

- **测试策略**：使用 TDD（红-绿-重构循环）
- **测试重点**：
  - `wysiwyg.ts` 中新增的装饰构建逻辑（链接、图片、checkbox）
  - `wysiwygTheme()` 中修改的 CSS 值
  - checkbox 的点击交互行为
- **测试工具**：Vitest + happy-dom（与现有测试一致）
- **现有测试**：`wysiwyg.test.ts` 和 `wysiwyg-integration.test.ts` 必须全部通过
- **测试覆盖**：
  - 单元测试：`buildWysiwygDecorations` 对链接、图片、checkbox 节点的装饰输出
  - 单元测试：`TaskCheckboxWidget` 的 DOM 生成和点击事件
  - 集成测试：修改后的 CSS 值在编辑器中正确渲染

## Out of Scope

- 表格装饰渲染（留作未来 feature）
- KaTeX 数学公式渲染（留作未来 feature）
- Mermaid 图表渲染（留作未来 feature）
- 代码语法高亮（保持纯色背景）
- 字体分离（正文/代码使用不同字体）
- 预览模式的任何改动

## Further Notes

- 本 PRD 的改动集中在 `src/lib/wysiwyg.ts`（装饰构建和主题）和可能的 `src/lib/WysiwygEditor.svelte`（checkbox 交互）
- 需要仔细处理 checkbox 的点击事件与 CodeMirror 事件系统的交互
- 虚拟滚动（`VirtualScrollManager`）对新增装饰的影响需要验证
