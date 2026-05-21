Status: ready-for-agent

## What to build

Right-click context menu on sidebar notes. For workspace notes: "重命名" and "删除". For external notes: "从列表移除" (and "导入" if applicable). Rename can also be triggered by slow-double-click on the note title (first click selects, second click after a delay enters rename mode). Delete sends workspace notes to the system recycle bin. Show a brief confirmation prompt before deletion.

## Acceptance criteria

- [ ] Right-click on workspace note shows: 重命名, 删除
- [ ] Right-click on external note shows: 导入, 从列表移除
- [ ] Slow-double-click on workspace note title enters inline rename mode
- [ ] Rename updates the filename and sidebar entry
- [ ] Delete shows confirmation, then moves file to recycle bin
- [ ] Delete success removes the entry from the sidebar
- [ ] Rename/delete on a currently-open note: editor reloads or closes appropriately

## Blocked by

- 03-workspace-sidebar
