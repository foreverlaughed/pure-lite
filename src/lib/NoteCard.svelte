<script lang="ts">
  import type { NoteInfo } from './types';

  let { note, isActive, onSelect, onContextMenu }: {
    note: NoteInfo;
    isActive: boolean;
    onSelect: (path: string) => void;
    onContextMenu?: (e: MouseEvent, path: string) => void;
  } = $props();

  function formatDate(ts: number): string {
    const d = new Date(ts * 1000);
    return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  }

  let truncatedPreview = $derived(
    note.first_line.length > 80
      ? note.first_line.slice(0, 80) + '...'
      : note.first_line
  );

  function handleContextMenu(e: MouseEvent) {
    e.preventDefault();
    onContextMenu?.(e, note.path);
  }
</script>

<button
  class="note-card"
  class:active={isActive}
  onclick={() => onSelect(note.path)}
  oncontextmenu={handleContextMenu}
>
  <div class="title">{note.name}</div>
  {#if truncatedPreview}
    <div class="preview">{truncatedPreview}</div>
  {/if}
  <div class="meta">
    <span class="date">{formatDate(note.modified_at)}</span>
    <span class="words">{note.word_count} 字</span>
  </div>
</button>

<style>
  .note-card {
    width: 100%;
    text-align: left;
    padding: 10px 12px;
    border: none;
    background: transparent;
    cursor: pointer;
    border-radius: 6px;
    font-family: inherit;
    transition: background-color 0.1s;
  }
  .note-card:hover {
    background-color: #F3EFE9;
  }
  .note-card.active {
    background-color: #F3EFE9;
  }
  .title {
    font-weight: 700;
    font-size: 14px;
    color: #2D2D2D;
    margin-bottom: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .preview {
    font-size: 12px;
    color: #8B8B8B;
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .meta {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: #B0B0B0;
  }
</style>
