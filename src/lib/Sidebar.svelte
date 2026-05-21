<script lang="ts">
  import type { NoteInfo } from './types';
  import { filterNotes } from './workspace';
  import NoteCard from './NoteCard.svelte';

  let { notes, selectedNote, onNoteSelect }: {
    notes: NoteInfo[];
    selectedNote: string | null;
    onNoteSelect: (path: string) => void;
  } = $props();

  let searchQuery = $state('');

  let filteredNotes = $derived(filterNotes(notes, searchQuery));
</script>

<aside>
  <div class="search-box">
    <svg class="search-icon" viewBox="0 0 16 16" fill="none" width="14" height="14">
      <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" stroke-width="1.5"/>
      <path d="M10.5 10.5L14.5 14.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    <input
      type="text"
      placeholder="搜索笔记..."
      bind:value={searchQuery}
    />
  </div>
  <div class="section-label">笔记</div>
  <div class="note-list">
    {#each filteredNotes as note (note.path)}
      <NoteCard {note} isActive={note.path === selectedNote} onSelect={onNoteSelect} />
    {/each}
  </div>
  {#if filteredNotes.length === 0}
    <div class="empty">无匹配笔记</div>
  {/if}
</aside>

<style>
  aside {
    width: 240px;
    min-width: 240px;
    height: 100%;
    background-color: #FAF7F2;
    display: flex;
    flex-direction: column;
    border-right: 1px solid #EBE8E0;
    overflow: hidden;
  }
  .search-box {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 12px 12px 8px;
    position: relative;
  }
  .search-icon {
    position: absolute;
    left: 18px;
    top: 18px;
    color: #B0B0B0;
    pointer-events: none;
  }
  .search-box input {
    width: 100%;
    padding: 7px 10px 7px 28px;
    border: 1px solid #EBE8E0;
    border-radius: 6px;
    background: #FFFFFF;
    font-size: 13px;
    font-family: inherit;
    color: #2D2D2D;
    outline: none;
  }
  .search-box input::placeholder {
    color: #B0B0B0;
  }
  .search-box input:focus {
    border-color: #C0B8A8;
  }
  .section-label {
    padding: 8px 12px 4px;
    font-size: 11px;
    font-weight: 600;
    color: #B0B0B0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .note-list {
    flex: 1;
    overflow-y: auto;
    padding: 4px 8px;
  }
  .empty {
    padding: 24px 12px;
    text-align: center;
    font-size: 13px;
    color: #B0B0B0;
  }
</style>
