<script lang="ts">
  import { invoke } from '@tauri-apps/api/core';

  let { onSelect }: { onSelect: (path: string) => void } = $props();
  let error = $state('');

  async function handlePick() {
    try {
      const path = await invoke<string | null>('pick_directory');
      if (path) {
        onSelect(path);
      }
    } catch (e) {
      error = String(e);
    }
  }
</script>

<div class="welcome">
  <h1 class="logo">素简</h1>
  <p class="subtitle">SuJian — 轻量级文本编辑器</p>
  <p class="hint">首次使用，请选择一个工作目录</p>
  <button class="pick-btn" onclick={handlePick}>
    选择工作目录
  </button>
  {#if error}
    <p class="error">{error}</p>
  {/if}
</div>

<style>
  .welcome {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: 2rem;
  }
  .logo {
    font-size: 48px;
    font-weight: 300;
    color: #2D2D2D;
    margin-bottom: 8px;
  }
  .subtitle {
    font-size: 16px;
    color: #8B8B8B;
    margin-bottom: 32px;
  }
  .hint {
    font-size: 14px;
    color: #B0B0B0;
    margin-bottom: 24px;
  }
  .pick-btn {
    padding: 12px 32px;
    font-size: 16px;
    background-color: #2D2D2D;
    color: #FBF9F6;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-family: inherit;
  }
  .pick-btn:hover {
    background-color: #404040;
  }
  .error {
    margin-top: 16px;
    font-size: 13px;
    color: #C0392B;
  }
</style>
