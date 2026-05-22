import { describe, it, expect } from 'vitest'
import { PRESET_FONTS, DEFAULT_FONT, FONT_STORAGE_KEY } from '../lib/fonts'

describe('fonts', () => {
  it('exports PRESET_FONTS array with 5 fonts', () => {
    expect(PRESET_FONTS).toHaveLength(5)
  })

  it('each font has name, family, and source properties', () => {
    for (const font of PRESET_FONTS) {
      expect(font).toHaveProperty('name')
      expect(font).toHaveProperty('family')
      expect(font).toHaveProperty('source')
    }
  })

  it('includes JetBrains Mono as the first font', () => {
    expect(PRESET_FONTS[0].name).toBe('JetBrains Mono')
    expect(PRESET_FONTS[0].family).toBe("'JetBrains Mono', monospace")
  })

  it('includes Fira Code, Source Code Pro, Cascadia Code, IBM Plex Mono', () => {
    const names = PRESET_FONTS.map(f => f.name)
    expect(names).toContain('Fira Code')
    expect(names).toContain('Source Code Pro')
    expect(names).toContain('Cascadia Code')
    expect(names).toContain('IBM Plex Mono')
  })

  it('exports DEFAULT_FONT as JetBrains Mono', () => {
    expect(DEFAULT_FONT).toBe('JetBrains Mono')
  })

  it('exports FONT_STORAGE_KEY as sujian-editor-font', () => {
    expect(FONT_STORAGE_KEY).toBe('sujian-editor-font')
  })
})
