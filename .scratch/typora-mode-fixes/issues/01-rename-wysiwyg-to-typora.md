## Parent

`.scratch/typora-mode-fixes/PRD.md`

## What to build

将Typora模式（原"所见即所得"）的标签从"所见即所得"重命名为"Typora模式"。涉及三处修改：

1. `src/lib/view-mode.ts` 中的 `MODE_LABELS` 常量
2. `src/lib/ViewModeSwitcher.svelte` 通过 `getModeLabel()` 自动读取新标签，无需改动
3. `CONTEXT.md` 中的术语表条目

## Acceptance criteria

- [ ] `view-mode.ts` 中 `wysiwyg` 标签改为 `'Typora模式'`
- [ ] 模式切换栏UI显示"Typora模式"而非"所见即所得"
- [ ] 所有引用"所见即所得"的测试用例更新为"Typora模式"

## Blocked by

None - can start immediately
