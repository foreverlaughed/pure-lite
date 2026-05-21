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
  <button
    class="switcher-btn"
    class:active={currentMode === 'edit'}
    disabled={false}
    onclick={() => handleClick('edit')}
  >
    {getModeLabel('edit')}
  </button>
  <button
    class="switcher-btn"
    class:active={currentMode === 'split'}
    class:disabled={!modes.includes('split')}
    disabled={!modes.includes('split')}
    onclick={() => handleClick('split')}
  >
    {getModeLabel('split')}
  </button>
  <button
    class="switcher-btn"
    class:active={currentMode === 'preview'}
    class:disabled={!modes.includes('preview')}
    disabled={!modes.includes('preview')}
    onclick={() => handleClick('preview')}
  >
    {getModeLabel('preview')}
  </button>
</div>

<style>
  .switcher {
    display: inline-flex;
    background: #F0ECE5;
    border-radius: 9999px;
    padding: 2px;
  }
  .switcher-btn {
    padding: 4px 14px;
    border: none;
    border-radius: 9999px;
    font-size: 12px;
    color: #6B6B6B;
    cursor: pointer;
    background: transparent;
    transition: all 0.15s ease;
  }
  .switcher-btn.active {
    background: white;
    color: #2D2D2D;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }
  .switcher-btn.disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .switcher-btn:not(.disabled):hover {
    color: #2D2D2D;
  }
</style>
