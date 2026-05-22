<script lang="ts">
  import { renderMarkdown } from './markdown-renderer'
  import { enhancePreview } from './enhance-preview'

  let { content = '', fileType = 'md' }: { content: string; fileType: 'md' | 'txt' } = $props()
  let container: HTMLDivElement

  let html = $derived(renderMarkdown(content, fileType))

  $effect(() => {
    html
    if (container) {
      enhancePreview(container)
    }
  })
</script>

<div bind:this={container} class="markdown-renderer" class:is-plain={fileType === 'txt'}>
  {@html html}
</div>

<style>
  .markdown-renderer {
    height: 100%;
    overflow-y: auto;
    padding: 32px 40px;
    background: var(--bg-primary);
    color: var(--text-primary);
    font-size: 15px;
    line-height: 1.7;
    scroll-behavior: smooth;
    box-sizing: border-box;
  }

  .markdown-renderer.is-plain {
    padding: 24px 32px;
  }

  :global(.markdown-renderer h1) {
    font-size: 28px;
    font-weight: 700;
    margin: 0 0 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border-color);
    color: var(--text-heading);
  }

  :global(.markdown-renderer h2) {
    font-size: 22px;
    font-weight: 600;
    margin: 28px 0 12px;
    color: var(--text-heading);
  }

  :global(.markdown-renderer h3) {
    font-size: 18px;
    font-weight: 600;
    margin: 24px 0 8px;
    color: var(--text-heading);
  }

  :global(.markdown-renderer p) {
    margin: 0 0 12px;
  }

  :global(.markdown-renderer a) {
    color: var(--text-link);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  :global(.markdown-renderer a:hover) {
    color: var(--text-link);
    opacity: 0.8;
  }

  :global(.markdown-renderer strong) {
    font-weight: 600;
    color: var(--text-heading);
  }

  :global(.markdown-renderer em) {
    font-style: italic;
  }

  :global(.markdown-renderer ul),
  :global(.markdown-renderer ol) {
    margin: 0 0 12px;
    padding-left: 24px;
  }

  :global(.markdown-renderer li) {
    margin-bottom: 4px;
  }

  :global(.markdown-renderer li > ul),
  :global(.markdown-renderer li > ol) {
    margin-bottom: 0;
  }

  :global(.markdown-renderer blockquote) {
    margin: 0 0 12px;
    padding: 4px 16px;
    border-left: 2px solid var(--border-code);
    font-style: italic;
    color: var(--text-secondary);
  }

  :global(.markdown-renderer blockquote p) {
    margin-bottom: 4px;
  }

  :global(.markdown-renderer hr) {
    border: none;
    border-top: 1px solid var(--border-color);
    margin: 24px 0;
  }

  :global(.markdown-renderer pre) {
    margin: 0 0 16px;
    padding: 16px;
    background: var(--bg-code);
    border-radius: 6px;
    overflow-x: auto;
    font-size: 13px;
    line-height: 1.5;
  }

  :global(.markdown-renderer pre code) {
    padding: 0;
    background: none;
    border-radius: 0;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
  }

  :global(.markdown-renderer code) {
    padding: 2px 6px;
    background: var(--bg-code);
    border-radius: 4px;
    font-size: 13px;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
    color: var(--text-code-error);
  }

  :global(.markdown-renderer table) {
    border-collapse: collapse;
    margin: 0 0 16px;
    width: 100%;
    font-size: 14px;
  }

  :global(.markdown-renderer th),
  :global(.markdown-renderer td) {
    border: 1px solid var(--border-color);
    padding: 8px 12px;
    text-align: left;
  }

  :global(.markdown-renderer th) {
    background: var(--bg-code);
    font-weight: 600;
  }

  :global(.markdown-renderer img) {
    max-width: 100%;
    border-radius: 6px;
    margin: 8px 0;
  }

  :global(.markdown-renderer .remote-image-alt) {
    display: inline-block;
    padding: 8px 12px;
    background: var(--bg-code);
    border-radius: 4px;
    font-style: italic;
    color: var(--text-muted);
    font-size: 13px;
  }

  :global(.markdown-renderer .plain-text-preview) {
    margin: 0;
    padding: 0;
    background: none;
    border-radius: 0;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
    font-size: 14px;
    line-height: 1.6;
    color: var(--text-primary);
  }

  :global(.markdown-renderer input[type="checkbox"]) {
    margin-right: 6px;
    pointer-events: none;
  }
</style>
