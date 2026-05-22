<script lang="ts">
  import X from 'lucide-svelte/icons/x';

  let { open = false, onClose = () => {} }: {
    open?: boolean;
    onClose?: () => void;
  } = $props();

  let visible = $state(false);
  let animated = $state(false);

  $effect(() => {
    if (open) {
      visible = true;
      requestAnimationFrame(() => {
        animated = true;
      });
    } else {
      animated = false;
    }
  });

  function handleTransitionEnd() {
    if (!open) {
      visible = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      onClose();
    }
  }
</script>

{#if visible}
  <div
    class="settings-overlay"
    class:visible={animated}
    onclick={onClose}
    role="presentation"
  >
    <div
      class="settings-panel"
      class:open={animated}
      onclick={(e) => e.stopPropagation()}
      onkeydown={handleKeydown}
      ontransitionend={handleTransitionEnd}
      role="dialog"
      aria-label="设置"
      tabindex="-1"
    >
      <div class="settings-header">
        <h2 class="settings-title">设置</h2>
        <button class="settings-close" onclick={onClose} title="关闭">
          <X size={16} />
        </button>
      </div>
      <div class="settings-content">
      </div>
    </div>
  </div>
{/if}

<style>
  .settings-overlay {
    position: fixed;
    inset: 0;
    z-index: 99;
    background: rgba(0, 0, 0, 0.15);
    opacity: 0;
    transition: opacity 0.25s ease;
  }
  .settings-overlay.visible {
    opacity: 1;
  }

  .settings-panel {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: 320px;
    z-index: 100;
    background: #FAF8F4;
    border-left: 1px solid #EBE8E0;
    box-shadow: -4px 0 16px rgba(0, 0, 0, 0.06);
    transform: translateX(100%);
    transition: transform 0.25s ease;
    display: flex;
    flex-direction: column;
  }
  .settings-panel.open {
    transform: translateX(0);
  }

  .settings-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 40px;
    padding: 0 12px 0 16px;
    border-bottom: 1px solid #EBE8E0;
    flex-shrink: 0;
  }

  .settings-title {
    font-size: 14px;
    font-weight: 600;
    color: #2D2D2D;
    margin: 0;
  }

  .settings-close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    background: transparent;
    color: #6B6B6B;
    cursor: pointer;
    border-radius: 4px;
    transition: background-color 0.1s;
  }
  .settings-close:hover {
    background: rgba(0, 0, 0, 0.05);
  }

  .settings-content {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }
</style>
