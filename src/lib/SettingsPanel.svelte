<script lang="ts">
  import X from 'lucide-svelte/icons/x';

  import { PRESET_FONTS } from './fonts';
  import type { ImportedFont } from './fonts';

  let { open = false, onClose = () => {}, theme = 'light' | 'dark' | 'system', onThemeChange = (_: 'light' | 'dark' | 'system') => {}, workspacePath = '', onChangeWorkspace = () => {}, autoSaveEnabled = true, autoSaveInterval = 5000, onAutoSaveToggle = (_: boolean) => {}, onAutoSaveIntervalChange = (_: number) => {}, editorFontSize = '14', onFontSizeChange = (_: string) => {}, showExtension = false, onShowExtensionToggle = (_: boolean) => {}, spellcheckEnabled = true, onSpellcheckToggle = (_: boolean) => {}, editorFont = 'JetBrains Mono', onFontChange = (_: string) => {}, importedFonts = [] as ImportedFont[], onImportFont = () => {}, onDeleteFont = (_: string) => {} }: {
    open?: boolean;
    onClose?: () => void;
    theme?: 'light' | 'dark' | 'system';
    onThemeChange?: (theme: 'light' | 'dark' | 'system') => void;
    workspacePath?: string;
    onChangeWorkspace?: () => void;
    autoSaveEnabled?: boolean;
    autoSaveInterval?: number;
    onAutoSaveToggle?: (enabled: boolean) => void;
    onAutoSaveIntervalChange?: (interval: number) => void;
    editorFontSize?: string;
    onFontSizeChange?: (size: string) => void;
    showExtension?: boolean;
    onShowExtensionToggle?: (enabled: boolean) => void;
    spellcheckEnabled?: boolean;
    onSpellcheckToggle?: (enabled: boolean) => void;
    editorFont?: string;
    onFontChange?: (font: string) => void;
    importedFonts?: ImportedFont[];
    onImportFont?: () => void;
    onDeleteFont?: (name: string) => void;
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
        <div class="settings-section workspace-section">
          <h3 class="section-title">工作区</h3>
          <div class="workspace-info">
            <div class="workspace-path" title={workspacePath}>
              {workspacePath}
            </div>
            <button class="workspace-change-btn" onclick={onChangeWorkspace}>
              修改工作区
            </button>
          </div>
        </div>
        <div class="settings-section">
          <h3 class="section-title">编辑</h3>

          <div class="setting-item">
            <label class="setting-label">自动保存</label>
            <button
              class="toggle-btn"
              class:active={autoSaveEnabled}
              onclick={() => onAutoSaveToggle(!autoSaveEnabled)}
            >
              {autoSaveEnabled ? '开' : '关'}
            </button>
          </div>

          {#if autoSaveEnabled}
            <div class="setting-item">
              <label class="setting-label">保存间隔</label>
              <select
                class="setting-select"
                value={autoSaveInterval}
                onchange={(e) => onAutoSaveIntervalChange(parseInt((e.target as HTMLSelectElement).value))}
              >
                <option value={3000}>3 秒</option>
                <option value={5000}>5 秒</option>
                <option value={10000}>10 秒</option>
                <option value={30000}>30 秒</option>
              </select>
            </div>
          {/if}

          <div class="setting-item">
            <label class="setting-label">拼写检查</label>
            <button
              class="toggle-btn"
              class:active={spellcheckEnabled}
              onclick={() => onSpellcheckToggle(!spellcheckEnabled)}
            >
              {spellcheckEnabled ? '开' : '关'}
            </button>
          </div>
        </div>

        <div class="settings-section">
          <h3 class="section-title">外观</h3>

          <div class="setting-item">
            <label class="setting-label">主题</label>
            <div class="theme-options">
              <button
                class="theme-btn"
                class:active={theme === 'light'}
                onclick={() => onThemeChange('light')}
              >
                浅色
              </button>
              <button
                class="theme-btn"
                class:active={theme === 'dark'}
                onclick={() => onThemeChange('dark')}
              >
                深色
              </button>
              <button
                class="theme-btn"
                class:active={theme === 'system'}
                onclick={() => onThemeChange('system')}
              >
                跟随系统
              </button>
            </div>
          </div>

          <div class="setting-item">
            <label class="setting-label">编辑器字号</label>
            <div class="font-size-control">
              <input
                type="range"
                class="font-size-slider"
                min="12"
                max="24"
                step="1"
                value={editorFontSize}
                oninput={(e) => {
                  const val = (e.target as HTMLInputElement).value;
                  onFontSizeChange(val);
                }}
              />
              <div class="font-size-value">{editorFontSize}px</div>
            </div>
          </div>

          <div class="setting-item">
            <label class="setting-label">编辑器字体</label>
            <div class="font-setting-row">
              <select
                class="setting-select"
                value={editorFont}
                onchange={(e) => onFontChange((e.target as HTMLSelectElement).value)}
              >
                <optgroup label="预置">
                  {#each PRESET_FONTS as font}
                    <option value={font.name}>{font.name}</option>
                  {/each}
                </optgroup>
                {#if importedFonts.length > 0}
                  <optgroup label="已导入">
                    {#each importedFonts as font}
                      <option value={font.name}>{font.name}</option>
                    {/each}
                  </optgroup>
                {/if}
              </select>
              <button class="import-font-btn" onclick={onImportFont} title="导入字体">
                导入字体
              </button>
            </div>
            {#if importedFonts.length > 0}
              <div class="imported-fonts-list">
                {#each importedFonts as font}
                  <div class="imported-font-item">
                    <span class="imported-font-name">{font.name}</span>
                    <button
                      class="delete-font-btn"
                      onclick={() => onDeleteFont(font.name)}
                      title="删除字体"
                    >
                      删除
                    </button>
                  </div>
                {/each}
              </div>
            {/if}
          </div>

          <div class="setting-item">
            <label class="setting-label">显示文件扩展名</label>
            <button
              class="toggle-btn"
              class:active={showExtension}
              onclick={() => onShowExtensionToggle(!showExtension)}
            >
              {showExtension ? '开' : '关'}
            </button>
          </div>
        </div>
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
    background: var(--bg-primary);
    border-left: 1px solid var(--border-color);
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
    border-bottom: 1px solid var(--border-color);
    flex-shrink: 0;
  }

  .settings-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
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
    color: var(--text-secondary);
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

  .settings-section {
    margin-bottom: 20px;
  }

  .section-title {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-muted);
    margin: 0 0 12px;
  }

  .setting-item {
    margin-bottom: 8px;
  }

  .setting-label {
    display: block;
    font-size: 13px;
    color: var(--text-secondary);
    margin-bottom: 8px;
  }

  .toggle-btn {
    padding: 6px 16px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    background: var(--bg-primary);
    color: var(--text-primary);
    transition: all 0.15s ease;
  }

  .toggle-btn:hover {
    background: var(--hover-bg);
  }

  .toggle-btn.active {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    border-color: var(--btn-primary-bg);
  }

  .setting-select {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    background: var(--bg-primary);
    color: var(--text-primary);
    cursor: pointer;
  }

  .theme-options {
    display: flex;
    gap: 6px;
  }

  .theme-btn {
    flex: 1;
    padding: 8px 12px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    background: var(--bg-primary);
    color: var(--text-primary);
    transition: all 0.15s ease;
  }

  .theme-btn:hover {
    background: var(--hover-bg);
  }

  .theme-btn.active {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    border-color: var(--btn-primary-bg);
  }

  .workspace-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .workspace-path {
    font-size: 13px;
    color: var(--text-secondary);
    padding: 8px 10px;
    background: var(--bg-secondary);
    border-radius: 6px;
    border: 1px solid var(--border-color);
    word-break: break-all;
    line-height: 1.4;
  }

  .workspace-change-btn {
    padding: 8px 12px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    background: var(--bg-primary);
    color: var(--text-primary);
    transition: all 0.15s ease;
    align-self: flex-start;
  }

  .workspace-change-btn:hover {
    background: var(--hover-bg);
  }

  .font-size-control {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .font-size-slider {
    flex: 1;
    height: 4px;
    -webkit-appearance: none;
    appearance: none;
    background: var(--border-color);
    border-radius: 2px;
    outline: none;
  }

  .font-size-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 16px;
    height: 16px;
    background: var(--btn-primary-bg);
    border-radius: 50%;
    cursor: pointer;
    transition: background 0.15s ease;
  }

  .font-size-slider::-webkit-slider-thumb:hover {
    background: var(--bg-btn-hover);
  }

  .font-size-slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    background: var(--btn-primary-bg);
    border-radius: 50%;
    cursor: pointer;
    border: none;
  }

  .font-size-value {
    min-width: 45px;
    text-align: right;
    font-size: 13px;
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .font-setting-row {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .font-setting-row .setting-select {
    flex: 1;
  }

  .import-font-btn {
    padding: 8px 12px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    background: var(--bg-primary);
    color: var(--text-primary);
    transition: all 0.15s ease;
    white-space: nowrap;
  }

  .import-font-btn:hover {
    background: var(--hover-bg);
  }

  .imported-fonts-list {
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .imported-font-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 8px;
    background: var(--bg-secondary);
    border-radius: 4px;
    font-size: 13px;
  }

  .imported-font-name {
    color: var(--text-primary);
  }

  .delete-font-btn {
    padding: 2px 8px;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    font-size: 12px;
    font-family: inherit;
    cursor: pointer;
    background: transparent;
    color: var(--text-danger, #e74c3c);
    transition: all 0.15s ease;
  }

  .delete-font-btn:hover {
    background: rgba(231, 76, 60, 0.1);
  }
</style>
