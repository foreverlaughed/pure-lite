<script lang="ts">
  import type { EditorStateInfo } from './types';
  import { formatFileSize } from './note-utils';

  let { info }: {
    info: EditorStateInfo | null;
  } = $props();
</script>

<footer class="status-bar">
  {#if info}
    <span>Ln {info.line} · {info.mode}</span>
    <span>{info.encoding} · {formatFileSize(info.fileSize)}</span>
  {/if}
</footer>

<style>
  .status-bar {
    display: flex;
    justify-content: space-between;
    padding: 3px 12px;
    font-size: 11px;
    color: var(--text-muted);
    background-color: var(--bg-statusbar);
    border-top: 1px solid var(--border-color);
    user-select: none;
  }
</style>
