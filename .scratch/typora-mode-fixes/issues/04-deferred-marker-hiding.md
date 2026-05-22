## Parent

`.scratch/typora-mode-fixes/PRD.md`

## What to build

实现Typora模式的Marker延迟隐藏行为：Markdown语法符号在输入过程中保持原始文本可见，只有语法完整时才隐藏符号并应用渲染样式。

**核心改动**：修改 `wysiwyg.ts` 中的 `buildWysiwygDecorations()` 逻辑。

当前行为：所有识别到的Markdown marker立即被 `Decoration.replace({})` 隐藏。
目标行为：只有语法完整时才产生 hidden decoration。

**语法完整判定**（依赖CodeMirror语法树）：
- 标题：`ATXHeading` 节点存在且有文本内容
- 粗体：`StrongEmphasis` 节点存在（闭合的 `**`）
- 斜体：`Emphasis` 节点存在（闭合的 `*`）
- 行内代码：`InlineCode` 节点存在（闭合的 `` ` ``）
- 代码块：`FencedCode` 节点存在（有开始和结束的 ```）
- 引用：`Blockquote` 节点存在且有内容
- 列表：`ListItem` 节点存在且有内容
- 分割线：`HorizontalRule` 节点存在

**不完整语法处理**：不产生hidden decoration，保持原始文本可见。

## Acceptance criteria

- [ ] 输入 `#` 时显示 `#` 符号，不渲染为标题
- [ ] 输入 `# `（空格）时 `#` 仍然可见，不渲染为标题
- [ ] 输入 `# 标题` 后 `#` 被隐藏，文字渲染为h1标题
- [ ] 输入 `## 标题` 后 `##` 被隐藏，文字渲染为h2标题
- [ ] 输入 `**粗体**` 后 `**` 被隐藏，文字渲染为粗体
- [ ] 输入 `**粗体`（未闭合）时保持原始文本可见
- [ ] 输入 `` `代码` `` 后反引号被隐藏，文字渲染为行内代码
- [ ] 输入 `> 引用` 后 `>` 被隐藏，渲染为引用样式
- [ ] 输入 `- 列表项` 后 `- ` 被隐藏，渲染为列表项
- [ ] 输入 `---` 后渲染为水平线
- [ ] 光标不会落在隐藏的marker区域内
- [ ] 更新 `wysiwyg.test.ts` 中所有heading相关测试
- [ ] 新增不完整语法测试用例
- [ ] 新增完整语法测试用例

## Blocked by

- Issue #3 (fix-content-rollback) — 需要 content prop 就绪后再改 decorations 逻辑
