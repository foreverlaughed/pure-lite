<script lang="ts">
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import PanelLeftClose from 'lucide-svelte/icons/panel-left-close';
  import PanelLeftOpen from 'lucide-svelte/icons/panel-left-open';
  import Undo2 from 'lucide-svelte/icons/undo-2';
  import Save from 'lucide-svelte/icons/save';
  import Trash2 from 'lucide-svelte/icons/trash-2';
  import Settings from 'lucide-svelte/icons/settings';
  import Minus from 'lucide-svelte/icons/minus';
  import Square from 'lucide-svelte/icons/square';
  import X from 'lucide-svelte/icons/x';

  let {
    selectedNote = null,
    isSidebarCollapsed = false,
    isSaved = true,
    onToggleSidebar = () => {},
    onUndo = () => {},
    onSave = () => {},
    onDelete = () => {},
    onOpenSettings = () => {},
  }: {
    selectedNote?: string | null;
    isSidebarCollapsed?: boolean;
    isSaved?: boolean;
    onToggleSidebar?: () => void;
    onUndo?: () => void;
    onSave?: () => void;
    onDelete?: () => void;
    onOpenSettings?: () => void;
  } = $props();

  let titleText = $derived.by(() => {
    if (!selectedNote) return '素简';
    const fileName = selectedNote.replace(/^.*[\\/]/, '');
    const prefix = isSaved ? '' : '*';
    return `素简 — ${prefix}${fileName}`;
  });

  async function handleMinimize() {
    try {
      const win = getCurrentWindow();
      await win.minimize();
    } catch (e) {
      console.error('Failed to minimize window:', e);
    }
  }

  async function handleMaximize() {
    try {
      const win = getCurrentWindow();
      const isMaximized = await win.isMaximized();
      if (isMaximized) {
        await win.unmaximize();
      } else {
        await win.maximize();
      }
    } catch (e) {
      console.error('Failed to maximize window:', e);
    }
  }

  async function handleClose() {
    try {
      const win = getCurrentWindow();
      await win.close();
    } catch (e) {
      console.error('Failed to close window:', e);
    }
  }
</script>

<div class="titlebar">
  <div class="titlebar-actions">
    <button class="titlebar-btn" onclick={onToggleSidebar} title={isSidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}>
      {#if isSidebarCollapsed}
        <PanelLeftOpen size={16} />
      {:else}
        <PanelLeftClose size={16} />
      {/if}
    </button>
    <button class="titlebar-btn" onclick={onUndo} title="撤销">
      <Undo2 size={16} />
    </button>
    <button class="titlebar-btn" onclick={onSave} title="保存 (Ctrl+S)">
      <Save size={16} />
    </button>
    <button class="titlebar-btn" onclick={onDelete} title="删除" disabled={!selectedNote}>
      <Trash2 size={16} />
    </button>
  </div>

  <div class="titlebar-title" data-tauri-drag-region>
    <span class="titlebar-text">{titleText}</span>
  </div>

  <div class="titlebar-right">
    <button class="titlebar-btn" onclick={onOpenSettings} title="设置">
      <Settings size={16} />
    </button>
    <div class="titlebar-controls">
      <button class="titlebar-btn minimize" onclick={handleMinimize} title="最小化">
        <Minus size={12} />
      </button>
      <button class="titlebar-btn maximize" onclick={handleMaximize} title="最大化">
        <Square size={12} />
      </button>
      <button class="titlebar-btn close" onclick={handleClose} title="关闭">
        <X size={12} />
      </button>
    </div>
  </div>
</div>

<style>
  .titlebar {
    display: flex;
    align-items: center;
    height: 32px;
    background: linear-gradient(180deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
    border-bottom: 1px solid var(--border-color);
    user-select: none;
    flex-shrink: 0;
  }

  .titlebar-actions {
    display: flex;
    height: 100%;
    padding-left: 4px;
  }

  .titlebar-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 100%;
    border: none;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
    transition: background-color 0.1s, color 0.1s;
  }

  .titlebar-btn:hover {
    background: rgba(0, 0, 0, 0.05);
  }

  .titlebar-btn:active {
    background: rgba(0, 0, 0, 0.1);
  }

  .titlebar-title {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
    min-width: 0;
  }

  .titlebar-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .titlebar-right {
    display: flex;
    height: 100%;
  }

  .titlebar-controls {
    display: flex;
    height: 100%;
  }

  .titlebar-controls .titlebar-btn {
    width: 46px;
  }

  .titlebar-controls .titlebar-btn.close:hover {
    background: #E81123;
    color: white;
  }

  .titlebar-controls .titlebar-btn.close:active {
    background: #C50F1F;
    color: white;
  }
</style>
