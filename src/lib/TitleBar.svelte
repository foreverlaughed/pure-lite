<script lang="ts">
  import { getCurrentWindow } from '@tauri-apps/api/window';

  let { title = '素简' }: { title?: string } = $props();

  async function handleMinimize() {
    const win = getCurrentWindow();
    await win.minimize();
  }

  async function handleMaximize() {
    const win = getCurrentWindow();
    const isMaximized = await win.isMaximized();
    if (isMaximized) {
      await win.unmaximize();
    } else {
      await win.maximize();
    }
  }

  async function handleClose() {
    const win = getCurrentWindow();
    await win.close();
  }
</script>

<div class="titlebar" data-tauri-drag-region>
  <div class="titlebar-title" data-tauri-drag-region>
    <span class="titlebar-icon">📄</span>
    <span class="titlebar-text">{title}</span>
  </div>
  <div class="titlebar-controls">
    <button class="titlebar-btn minimize" onclick={handleMinimize} aria-label="最小化">
      <svg width="12" height="12" viewBox="0 0 12 12">
        <rect x="2" y="5.5" width="8" height="1" fill="currentColor"/>
      </svg>
    </button>
    <button class="titlebar-btn maximize" onclick={handleMaximize} aria-label="最大化">
      <svg width="12" height="12" viewBox="0 0 12 12">
        <rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1"/>
      </svg>
    </button>
    <button class="titlebar-btn close" onclick={handleClose} aria-label="关闭">
      <svg width="12" height="12" viewBox="0 0 12 12">
        <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
      </svg>
    </button>
  </div>
</div>

<style>
  .titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 32px;
    background: linear-gradient(180deg, #FAF8F4 0%, #F5F2ED 100%);
    border-bottom: 1px solid #EBE8E0;
    user-select: none;
    flex-shrink: 0;
  }

  .titlebar-title {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-left: 12px;
    font-size: 12px;
    color: #6B6B6B;
  }

  .titlebar-icon {
    font-size: 14px;
  }

  .titlebar-text {
    font-weight: 500;
  }

  .titlebar-controls {
    display: flex;
    height: 100%;
  }

  .titlebar-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 100%;
    border: none;
    background: transparent;
    color: #6B6B6B;
    cursor: pointer;
    transition: background-color 0.1s, color 0.1s;
  }

  .titlebar-btn:hover {
    background: rgba(0, 0, 0, 0.05);
  }

  .titlebar-btn.close:hover {
    background: #E81123;
    color: white;
  }

  .titlebar-btn:active {
    background: rgba(0, 0, 0, 0.1);
  }

  .titlebar-btn.close:active {
    background: #C50F1F;
    color: white;
  }
</style>
