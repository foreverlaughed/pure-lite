Status: ready-for-agent

## What to build

Build the Markdown rendering pipeline using unified/remark/rehype. Implement the split view (分栏): CodeMirror on the left, rendered HTML preview on the right, both scrollable independently. Implement the full-screen preview (预览): only rendered HTML, no editor. Enable local image embedding (file:// protocol) and degrade remote image URLs to alt text. Support CommonMark spec, code block syntax highlighting, task lists. The preview updates in real time as the user types (debounced). Quote blocks render with a thin gray left border (`border-l-2 border-[#E6E2DB]`), slanted text, and left indent.

## Acceptance criteria

- [ ] 分栏 mode shows editor left + rendered preview right
- [ ] 预览 mode shows full-screen rendered preview, no editor
- [ ] Headings, bold, italic, lists, links, blockquotes render correctly
- [ ] Code blocks have syntax highlighting
- [ ] Task lists render as checkable items
- [ ] Local images (relative paths) display in preview
- [ ] Remote image URLs display alt text only (no network request)
- [ ] Quote blocks have thin gray left border and slanted text
- [ ] Preview updates in real time as source text changes
- [ ] `.txt` notes show a plain unformatted preview (no rendering)

## Blocked by

- 05-markdown-source-edit
