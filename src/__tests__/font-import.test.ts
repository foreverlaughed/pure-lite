import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  IMPORTED_FONTS_STORAGE_KEY,
  MAX_FONT_SIZE,
  loadImportedFonts,
  saveImportedFont,
  deleteImportedFont,
  getImportedFonts,
  injectFontFace,
  removeFontFace,
} from '../lib/fonts'

function mockDocument() {
  const headChildren: any[] = []
  function removeFromHead(el: any) {
    const i = headChildren.indexOf(el)
    if (i >= 0) headChildren.splice(i, 1)
  }
  const mockHead = {
    innerHTML: '',
    appendChild: (el: any) => { headChildren.push(el); el._parent = mockHead },
    removeChild: (el: any) => { removeFromHead(el); el._parent = null },
  } as any

  const mockDoc = {
    head: mockHead,
    createElement: (tag: string) => {
      const attrs: Record<string, string> = {}
      let textContent = ''
      const el: any = {
        tagName: tag.toUpperCase(),
        set id(v: string) { attrs['id'] = v },
        get id() { return attrs['id'] ?? '' },
        setAttribute: (k: string, v: string) => { attrs[k] = v },
        matches: (sel: string) => {
          if (sel.startsWith('#')) return attrs['id'] === sel.slice(1)
          return false
        },
        get textContent() { return textContent },
        set textContent(v: string) { textContent = v },
        getAttribute: (k: string) => attrs[k] ?? null,
        _parent: null,
        get parentElement() { return this._parent },
      }
      return el
    },
    getElementById: (id: string) => headChildren.find(c => c.id === id) ?? null,
    querySelector: (sel: string) => headChildren.find(c => c.matches?.(sel)) ?? null,
  } as any

  vi.stubGlobal('document', mockDoc)
}

describe('font import functions', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('exports IMPORTED_FONTS_STORAGE_KEY', () => {
    expect(IMPORTED_FONTS_STORAGE_KEY).toBe('sujian-imported-fonts')
  })

  it('exports MAX_FONT_SIZE as 512000', () => {
    expect(MAX_FONT_SIZE).toBe(512000)
  })

  it('loadImportedFonts returns empty array when no fonts stored', () => {
    const fonts = loadImportedFonts()
    expect(fonts).toEqual([])
  })

  it('saveImportedFont persists font to localStorage', () => {
    saveImportedFont('MyFont', 'dGVzdA==', 'truetype')
    const stored = JSON.parse(localStorage.getItem(IMPORTED_FONTS_STORAGE_KEY)!)
    expect(stored).toHaveLength(1)
    expect(stored[0]).toEqual({ name: 'MyFont', base64: 'dGVzdA==', type: 'truetype' })
  })

  it('loadImportedFonts returns saved fonts', () => {
    saveImportedFont('FontA', 'AAAA', 'truetype')
    saveImportedFont('FontB', 'BBBB', 'opentype')
    const fonts = loadImportedFonts()
    expect(fonts).toHaveLength(2)
    expect(fonts[0].name).toBe('FontA')
    expect(fonts[1].name).toBe('FontB')
  })

  it('deleteImportedFont removes a font by name', () => {
    saveImportedFont('FontA', 'AAAA', 'truetype')
    saveImportedFont('FontB', 'BBBB', 'opentype')
    deleteImportedFont('FontA')
    const fonts = loadImportedFonts()
    expect(fonts).toHaveLength(1)
    expect(fonts[0].name).toBe('FontB')
  })

  it('deleteImportedFont does nothing for non-existent font', () => {
    saveImportedFont('FontA', 'AAAA', 'truetype')
    deleteImportedFont('NonExistent')
    expect(loadImportedFonts()).toHaveLength(1)
  })

  it('getImportedFonts returns current list', () => {
    saveImportedFont('FontA', 'AAAA', 'truetype')
    const fonts = getImportedFonts()
    expect(fonts).toHaveLength(1)
    expect(fonts[0].name).toBe('FontA')
  })

  it('injectFontFace adds @font-face style to document head', () => {
    mockDocument()
    const styleId = injectFontFace('TestFont', 'dGVzdA==', 'truetype')
    const style = document.getElementById(styleId)
    expect(style).not.toBeNull()
    expect(style!.tagName).toBe('STYLE')
    expect(style!.textContent).toContain('@font-face')
    expect(style!.textContent).toContain('TestFont')
    expect(style!.textContent).toContain('dGVzdA==')
    expect(style!.textContent).toContain('truetype')
  })

  it('injectFontFace uses unique id based on font name', () => {
    mockDocument()
    const id = injectFontFace('My Font', 'AAAA', 'truetype')
    expect(id).toContain('My-Font')
  })

  it('removeFontFace removes the style tag from document head', () => {
    mockDocument()
    const styleId = injectFontFace('TestFont', 'dGVzdA==', 'truetype')
    expect(document.getElementById(styleId)).not.toBeNull()
    removeFontFace('TestFont')
    expect(document.getElementById(styleId)).toBeNull()
  })

  it('injectFontFace works for woff fonts', () => {
    mockDocument()
    const styleId = injectFontFace('WoffFont', 'dGVzdA==', 'woff')
    const style = document.getElementById(styleId)
    expect(style).not.toBeNull()
    expect(style!.textContent).toContain('woff')
  })

  it('injectFontFace works for opentype fonts', () => {
    mockDocument()
    const styleId = injectFontFace('OtfFont', 'dGVzdA==', 'opentype')
    const style = document.getElementById(styleId)
    expect(style).not.toBeNull()
    expect(style!.textContent).toContain('opentype')
  })
})
