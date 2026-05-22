<script lang="ts">
  import { onMount } from 'svelte';

  interface MenuItem {
    label: string;
    action: () => void;
  }

  let { x, y, items, onClose }: {
    x: number;
    y: number;
    items: MenuItem[];
    onClose: () => void;
  } = $props();

  let menuRef: HTMLDivElement;

  function handleItemClick(item: MenuItem) {
    item.action();
    onClose();
  }

  onMount(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef && !menuRef.contains(e.target as Node)) {
        onClose();
      }
    }
    window.addEventListener('click', handleClick);
    window.addEventListener('contextmenu', handleClick);
    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('contextmenu', handleClick);
    };
  });
</script>

<div
  bind:this={menuRef}
  class="context-menu"
  style="left: {x}px; top: {y}px;"
  role="menu"
>
  {#each items as item}
    <button
      role="menuitem"
      onclick={() => handleItemClick(item)}
    >
      {item.label}
    </button>
  {/each}
</div>

<style>
  .context-menu {
    position: fixed;
    z-index: 1000;
    min-width: 150px;
    background: var(--bg-dropdown);
    border: 1px solid var(--border-color);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    overflow: hidden;
    padding: 4px;
  }
  .context-menu button {
    display: block;
    width: 100%;
    padding: 7px 12px;
    text-align: left;
    background: none;
    border: none;
    font-size: 13px;
    font-family: inherit;
    color: var(--text-primary);
    cursor: pointer;
    border-radius: 4px;
  }
  .context-menu button:hover {
    background-color: var(--hover-bg);
  }
</style>
