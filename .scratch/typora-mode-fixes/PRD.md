# PRD: Typora模式修复与优化

## Problem Statement

用户在使用Typora模式（原"所见即所得"模式）时遇到三个核心问题：

1. **命名不一致**：界面显示"所见即所得"，但领域术语表和用户认知中应为"Typora模式"
2. **Markdown语法不可见**：输入 `#` 等语法符号时立即被隐藏，用户无法看到正在输入的Markdown源码，只有在语法完整后（如输入空格）才突然渲染，体验割裂
3. **模式切换内容丢失**：从Typora模式切换到编辑模式或其他模式时，未保存的编辑内容会回退到磁盘上的旧版本，再切回Typora模式时内容消失

## Solution

1. **重命名**：将所有"所见即所得"标签改为"Typora模式"，更新领域术语表
2. **Marker延迟隐藏**：Markdown语法符号在输入过程中保持原始文本可见，只有语法完整时才隐藏符号并应用渲染样式
3. **内容持久化**：复用 `latestContent` 变量作为模式切换时的内容源，确保未保存的编辑在模式切换时不丢失

## User Stories

1. 作为用户，我希望在模式切换栏中看到"Typora模式"而不是"所见即所得"，以便与我的认知一致
2. 作为用户，我希望输入 `#` 时能看到 `#` 符号，以便确认我正在输入Markdown标题语法
3. 作为用户，我希望输入 `# `（空格）时 `#` 仍然可见，以便在输入标题内容前确认语法
4. 作为用户，我希望输入 `# 标题` 后 `#` 才被隐藏并渲染为h1标题，以便获得完整的渲染反馈
5. 作为用户，我希望输入 `## 标题` 后 `##` 被隐藏并渲染为h2标题，以便获得正确的标题层级
6. 作为用户，我希望输入 `**粗体**` 后 `**` 被隐藏并渲染为粗体，以便在输入过程中看到原始语法
7. 作为用户，我希望输入 `**粗体`（未闭合）时保持原始文本可见，以便确认语法未完成
8. 作为用户，我希望输入 `` `代码` `` 后反引号被隐藏并渲染为行内代码，以便获得代码样式反馈
9. 作为用户，我希望输入 `> 引用` 后 `>` 被隐藏并渲染为引用样式，以便获得引用视觉效果
10. 作为用户，我希望输入 `- 列表项` 后 `- ` 被隐藏并渲染为列表项，以便获得列表样式
11. 作为用户，我希望输入 `---` 后渲染为水平线，以便分隔内容
12. 作为用户，我希望输入代码块的开始 ``` 后保持可见，直到输入结束的 ``` 后才渲染为代码块
13. 作为用户，我希望从Typora模式切换到编辑模式时，我正在编辑的内容保持不变，以便继续工作
14. 作为用户，我希望从编辑模式切换回Typora模式时，我的编辑内容保持不变，以便继续所见即所得编辑
15. 作为用户，我希望在未保存的情况下切换模式后，内容仍然保留，以便稍后保存
16. 作为用户，我希望模式切换栏自动显示"Typora模式"标签，无需额外配置
17. 作为用户，我希望在Typora模式中使用快捷键（如Ctrl+B插入粗体）时，插入的marker在输入过程中保持可见
18. 作为用户，我希望光标不会落在隐藏的marker区域内，以便正常编辑
19. 作为用户，我希望在大型文档中Typora模式仍然流畅，以便处理长篇内容
20. 作为用户，我希望markdown-lint规则在Typora模式下仍然有效，以便获得语法提示

## Implementation Decisions

### 模块划分

1. **view-mode.ts**：重命名标签 `wysiwyg: '所见即所得'` → `wysiwyg: 'Typora模式'`
2. **wysiwyg.ts**：核心改动——修改 `buildWysiwygDecorations()` 逻辑，从"立即隐藏所有marker"改为"语法完整时才隐藏marker"
3. **App.svelte**：修改内容流——编辑器挂载时从 `latestContent` 初始化，而非从磁盘读取
4. **Editor.svelte**：新增 `content` prop，接受外部传入的初始内容
5. **WysiwygEditor.svelte**：新增 `content` prop，接受外部传入的初始内容
6. **CONTEXT.md**：更新术语表，重命名WYSIWYG模式，新增"Marker延迟隐藏"术语

### 接口变更

- `Editor.svelte` 新增 prop：`content: string`
- `WysiwygEditor.svelte` 新增 prop：`content: string`
- `App.svelte` 传递 `latestContent` 给两个编辑器组件

### 技术细节

- **语法完整判定**：依赖CodeMirror的Markdown语法树。只有语法树识别为完整节点（如 `ATXHeading`、`StrongEmphasis`、`InlineCode` 等）时才应用hidden decoration
- **不完整语法处理**：不产生hidden decoration，保持原始文本可见
- **CursorSync**：无需改动，跟随decorations自动正确
- **VirtualScrollManager**：无需改动，只关心"是否需要重建decorations"
- **WYSIWYG快捷键**：无需改动，插入的marker在语法完整前保持可见
- **markdown-lint**：保留 `missing-heading-space` 规则，在Typora模式下更有用
- **会话持久化**：不持久化视图模式，每次打开笔记默认为编辑模式

## Testing Decisions

### 测试原则

- 只测试外部行为，不测试实现细节
- 验证decorations的正确性（哪些marker被隐藏，哪些保持可见）
- 验证内容在模式切换时不丢失

### 测试模块

1. **wysiwyg.test.ts**：更新现有heading测试，新增不完整语法测试用例
2. **wysiwyg-integration.test.ts**：更新集成测试，验证模式切换内容保持
3. **view-mode.test.ts**：验证标签重命名
4. **view-mode-switcher.test.ts**：验证UI显示新标签

### 先例

- 现有 `wysiwyg.test.ts` 有318行测试用例，覆盖各种markdown语法的decorations
- 现有 `wysiwyg-integration.test.ts` 有232行集成测试

## Out of Scope

- 其他语法（`**`、`` ` ``、`>`、`-`、`---`）的延迟隐藏不在本次范围内，保持现有行为
- 模式持久化到会话（保持现状，不记住上次模式）
- 新增键盘快捷键或功能
- 修改MarkdownRenderer.svelte的预览渲染逻辑

## Further Notes

本次改动的核心是两个独立的修复：
1. **命名修复**：简单的标签替换，影响范围小
2. **行为修复**：wysiwyg.ts的decorations逻辑改动 + App.svelte的内容流改动，影响范围中等

建议先完成命名修复（简单），再处理行为修复（复杂）。
