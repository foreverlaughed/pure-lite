<script lang="ts">
  import { enhancePreview } from './enhance-preview'

  let { html = '', fileType = 'md' }: { html: string; fileType: 'md' | 'txt' } = $props()
  let container: HTMLDivElement

  $effect(() => {
    html // track
    fileType // track
    if (container) {
      enhancePreview(container)
    }
  })
</script>

<div bind:this={container} class="preview-container" class:is-plain={fileType === 'txt'}>
  {@html html}
</div>

<style>
  .preview-container {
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

  .preview-container.is-plain {
    padding: 24px 32px;
  }

  :global(.preview-container h1) {
    font-size: 28px;
    font-weight: 700;
    margin: 0 0 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border-color);
    color: var(--text-heading);
  }

  :global(.preview-container h2) {
    font-size: 22px;
    font-weight: 600;
    margin: 28px 0 12px;
    color: var(--text-heading);
  }

  :global(.preview-container h3) {
    font-size: 18px;
    font-weight: 600;
    margin: 24px 0 8px;
    color: var(--text-heading);
  }

  :global(.preview-container p) {
    margin: 0 0 12px;
  }

  :global(.preview-container a) {
    color: var(--text-link);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  :global(.preview-container a:hover) {
    color: var(--text-link);
    opacity: 0.8;
  }

  :global(.preview-container strong) {
    font-weight: 600;
    color: var(--text-heading);
  }

  :global(.preview-container em) {
    font-style: italic;
  }

  :global(.preview-container ul),
  :global(.preview-container ol) {
    margin: 0 0 12px;
    padding-left: 24px;
  }

  :global(.preview-container li) {
    margin-bottom: 4px;
  }

  :global(.preview-container li > ul),
  :global(.preview-container li > ol) {
    margin-bottom: 0;
  }

  :global(.preview-container blockquote) {
    margin: 0 0 12px;
    padding: 4px 16px;
    border-left: 2px solid var(--border-code);
    font-style: italic;
    color: var(--text-secondary);
  }

  :global(.preview-container blockquote p) {
    margin-bottom: 4px;
  }

  :global(.preview-container hr) {
    border: none;
    border-top: 1px solid var(--border-color);
    margin: 24px 0;
  }

  :global(.preview-container pre) {
    margin: 0 0 16px;
    padding: 16px;
    background: var(--bg-code);
    border-radius: 6px;
    overflow-x: auto;
    font-size: 13px;
    line-height: 1.5;
  }

  :global(.preview-container pre code) {
    padding: 0;
    background: none;
    border-radius: 0;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
  }

  :global(.preview-container code) {
    padding: 2px 6px;
    background: var(--bg-code);
    border-radius: 4px;
    font-size: 13px;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
    color: var(--text-code-error);
  }

  :global(.preview-container table) {
    border-collapse: collapse;
    margin: 0 0 16px;
    width: 100%;
    font-size: 14px;
  }

  :global(.preview-container th),
  :global(.preview-container td) {
    border: 1px solid var(--border-color);
    padding: 8px 12px;
    text-align: left;
  }

  :global(.preview-container th) {
    background: var(--bg-code);
    font-weight: 600;
  }

  :global(.preview-container img) {
    max-width: 100%;
    border-radius: 6px;
    margin: 8px 0;
  }

  :global(.preview-container .remote-image-alt) {
    display: inline-block;
    padding: 8px 12px;
    background: var(--bg-code);
    border-radius: 4px;
    font-style: italic;
    color: var(--text-muted);
    font-size: 13px;
  }

  :global(.preview-container .plain-text-preview) {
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

  :global(.preview-container input[type="checkbox"]) {
    margin-right: 6px;
    pointer-events: none;
  }
</style>
