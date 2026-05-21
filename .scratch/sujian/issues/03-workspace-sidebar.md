Status: ready-for-agent

## What to build

Implement the workspace model and sidebar UI. On first launch, prompt the user to select a workspace directory. Persist the selection so subsequent launches skip the prompt. Scan the workspace and display all `.txt`/`.md` notes in the sidebar, grouped under a "笔记" section. If the workspace is empty, auto-create a `欢迎使用素简.md` welcome note. The sidebar search box filters note list in real time by title and content. Notes are sorted by last-modified time (most recent first). The sidebar has a fixed width (~240px) with warm paper-like background (`#FAF7F2`).

## Acceptance criteria

- [ ] First launch shows a directory picker, subsequent launches skip it
- [ ] Sidebar lists all `.txt`/`.md` notes from the workspace
- [ ] Each note card shows: title (bold), first line preview (truncated), date, word count
- [ ] Empty workspace auto-creates `欢迎使用素简.md`
- [ ] Search box filters notes by title AND body content in real time
- [ ] Notes are sorted by last-modified descending
- [ ] Active (selected) note card has a highlighted background (`#F3EFE9`)
- [ ] Clicking a note in the sidebar emits a "note-selected" event (editor integration later)

## Blocked by

- 02-file-system-backend
