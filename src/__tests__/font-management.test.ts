import { describe, it, expect, beforeEach, vi } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'

const projectRoot = resolve(import.meta.dirname, '../..')

function readSource(relative: string): string {
  return readFileSync(resolve(projectRoot, 'src', relative), 'utf-8')
}

describe('SettingsPanel - 字体选择器', () => {
  const settingsPanel = readSource('lib/SettingsPanel.svelte')

  it('接收 editorFont prop', () => {
    expect(settingsPanel).toContain('editorFont')
  })

  it('接收 onFontChange prop', () => {
    expect(settingsPanel).toContain('onFontChange')
  })

  it('包含字体选择下拉框', () => {
    const selectMatch = settingsPanel.match(/<select[^>]*>[\s\S]*?<\/select>/g)
    expect(selectMatch).not.toBeNull()
    const fontSelect = selectMatch!.find(s => s.includes('editorFont'))
    expect(fontSelect).toBeTruthy()
  })

  it('下拉选项通过 PRESET_FONTS 生成', () => {
    expect(settingsPanel).toContain('PRESET_FONTS')
    expect(settingsPanel).toContain('{#each PRESET_FONTS')
  })
})

describe('SettingsPanel - 字体导入', () => {
  const settingsPanel = readSource('lib/SettingsPanel.svelte')

  it('接收 importedFonts prop', () => {
    expect(settingsPanel).toContain('importedFonts')
  })

  it('接收 onImportFont prop', () => {
    expect(settingsPanel).toContain('onImportFont')
  })

  it('接收 onDeleteFont prop', () => {
    expect(settingsPanel).toContain('onDeleteFont')
  })

  it('包含"导入字体"按钮', () => {
    expect(settingsPanel).toContain('导入字体')
  })

  it('已导入字体显示在 optgroup 分组中', () => {
    expect(settingsPanel).toContain('optgroup')
    expect(settingsPanel).toContain('已导入')
  })

  it('已导入字体有删除按钮', () => {
    expect(settingsPanel).toContain('onDeleteFont')
    expect(settingsPanel).toContain('delete-font-btn')
  })
})

describe('App.svelte - 字体管理', () => {
  const appSvelte = readSource('App.svelte')

  it('管理 editorFont 状态', () => {
    expect(appSvelte).toContain('editorFont')
  })

  it('从 localStorage 读取字体设置', () => {
    expect(appSvelte).toContain('localStorage.getItem(')
    expect(appSvelte).toContain('sujian-editor-font')
  })

  it('字体选择持久化到 localStorage', () => {
    expect(appSvelte).toContain('localStorage.setItem(')
    expect(appSvelte).toContain('sujian-editor-font')
  })

  it('默认字体为 JetBrains Mono', () => {
    expect(appSvelte).toContain('DEFAULT_FONT')
  })

  it('将 editorFont 传递给 SettingsPanel', () => {
    expect(appSvelte).toContain('editorFont')
    expect(appSvelte).toContain('onFontChange')
  })

  it('将 editorFont 传递给 Editor', () => {
    expect(appSvelte).toContain('{editorFont}')
  })
})

describe('App.svelte - 字体导入管理', () => {
  const appSvelte = readSource('App.svelte')

  it('管理 importedFonts 状态', () => {
    expect(appSvelte).toContain('importedFonts')
  })

  it('加载已导入字体', () => {
    expect(appSvelte).toContain('loadImportedFonts')
  })

  it('将 importedFonts 传递给 SettingsPanel', () => {
    expect(appSvelte).toContain('importedFonts')
    expect(appSvelte).toContain('SettingsPanel')
  })

  it('处理字体导入', () => {
    expect(appSvelte).toContain('handleImportFont')
  })

  it('处理字体删除', () => {
    expect(appSvelte).toContain('handleDeleteImportedFont')
  })

  it('导入后注入 @font-face', () => {
    expect(appSvelte).toContain('injectFontFace')
  })

  it('选择字体时考虑已导入字体', () => {
    expect(appSvelte).toContain('importedFonts')
    expect(appSvelte).toContain('FONT_STORAGE_KEY')
  })
})

describe('Editor.svelte - 字体应用', () => {
  const editorSvelte = readSource('lib/Editor.svelte')

  it('接收 editorFont prop', () => {
    expect(editorSvelte).toContain('editorFont')
  })

  it('通过 EditorView.theme 动态应用 font-family', () => {
    expect(editorSvelte).toContain('fontFamily')
    expect(editorSvelte).toContain('editorFont')
  })
})

describe('app.css - 本地字体 @font-face', () => {
  const appCss = readSource('app.css')

  it('包含 JetBrains Mono 的 @font-face', () => {
    expect(appCss).toContain("font-family: 'JetBrains Mono'")
    expect(appCss).toContain('JetBrainsMono-Regular.ttf')
  })

  it('包含 Fira Code 的 @font-face', () => {
    expect(appCss).toContain("font-family: 'Fira Code'")
    expect(appCss).toContain('FiraCode-Regular.ttf')
  })

  it('包含 Source Code Pro 的 @font-face', () => {
    expect(appCss).toContain("font-family: 'Source Code Pro'")
    expect(appCss).toContain('SourceCodePro-Regular.ttf')
  })

  it('包含 Cascadia Code 的 @font-face', () => {
    expect(appCss).toContain("font-family: 'Cascadia Code'")
    expect(appCss).toContain('CascadiaCode-Regular.ttf')
  })

  it('包含 IBM Plex Mono 的 @font-face', () => {
    expect(appCss).toContain("font-family: 'IBM Plex Mono'")
    expect(appCss).toContain('IBMPlexMono-Regular.ttf')
  })
})
