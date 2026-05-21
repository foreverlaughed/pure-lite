Status: ready-for-agent

## What to build

Integrate Mermaid.js and KaTeX into the Markdown rendering pipeline. Mermaid code blocks (```` ```mermaid ````) render as interactive diagrams in the preview. LaTeX math expressions (`$...$` for inline, `$$...$$` for block) render via KaTeX. Both renderers are client-side only with zero network requests. Bundle size should be minimized — use dynamic imports for Mermaid and KaTeX libraries so they only load when a note contains diagrams or math.

## Acceptance criteria

- [ ] ` ```mermaid ` fenced code blocks render as Mermaid diagrams
- [ ] Inline math (`$E=mc^2$`) renders correctly
- [ ] Block math (`$$...$$`) renders correctly
- [ ] All rendering happens client-side, no network requests
- [ ] Mermaid and KaTeX libraries are loaded lazily (not in initial bundle)
- [ ] Package size impact is documented

## Blocked by

- 06-markdown-preview
