<script lang="ts">
  import { getAvailableModes, getModeLabel } from './view-mode';
  import type { ViewMode } from './types';

  let {
    currentMode,
    fileType,
    onModeChange,
  }: {
    currentMode: ViewMode;
    fileType: 'md' | 'txt';
    onModeChange?: (mode: ViewMode) => void;
  } = $props();

  let modes = $derived(getAvailableModes(fileType));

  function handleClick(mode: ViewMode) {
    if (mode !== currentMode) {
      onModeChange?.(mode);
    }
  }
</script>

<div class="switcher">
  {#each modes as mode}
    <button
      class="switcher-btn"
      class:active={currentMode === mode}
      class:disabled={!modes.includes(mode)}
      disabled={!modes.includes(mode)}
      onclick={() => handleClick(mode)}
    >
      {getModeLabel(mode)}
    </button>
  {/each}
</div>

<style>
  .switcher {
    display: inline-flex;
    background: var(--bg-hover);
    border-radius: 9999px;
    padding: 2px;
  }
  .switcher-btn {
    padding: 4px 14px;
    border: none;
    border-radius: 9999px;
    font-size: 12px;
    color: var(--text-secondary);
    cursor: pointer;
    background: transparent;
    transition: all 0.15s ease;
  }
  .switcher-btn.active {
    background: var(--bg-editor);
    color: var(--text-primary);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }
  .switcher-btn.disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .switcher-btn:not(.disabled):hover {
    color: var(--text-primary);
  }
</style>
