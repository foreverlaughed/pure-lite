export async function enhancePreview(container: HTMLElement): Promise<void> {
  const mathElements = container.querySelectorAll<HTMLElement>('[data-latex]')
  if (mathElements.length > 0) {
    const [katex] = await Promise.all([
      import('katex'),
      import('katex/dist/katex.min.css'),
    ])
    mathElements.forEach((el) => {
      if (el.classList.contains('katex')) return
      const latex = el.getAttribute('data-latex') || ''
      const displayMode = el.tagName === 'DIV'
      try {
        katex.render(latex, el, { displayMode, throwOnError: false })
      } catch {
        el.textContent = latex
      }
    })
  }

  const mermaidBlocks = container.querySelectorAll<HTMLElement>('code.language-mermaid')
  if (mermaidBlocks.length > 0) {
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({ startOnLoad: false })
    for (const block of mermaidBlocks) {
      const pre = block.closest('pre')
      if (!pre) continue
      if (pre.classList.contains('mermaid-rendered')) continue
      const def = block.textContent || ''
      try {
        const id = 'm-' + Math.random().toString(36).slice(2, 10)
        const { svg, bindFunctions } = await mermaid.render(id, def)
        pre.innerHTML = svg
        pre.classList.add('mermaid-rendered')
        bindFunctions?.(pre)
      } catch {
        // leave as-is on render failure
      }
    }
  }
}
