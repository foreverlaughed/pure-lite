export interface FontOption {
  name: string
  family: string
  source: string
}

export interface ImportedFont {
  name: string
  base64: string
  type: string
}

export const FONT_STORAGE_KEY = 'sujian-editor-font'
export const IMPORTED_FONTS_STORAGE_KEY = 'sujian-imported-fonts'
export const MAX_FONT_SIZE = 512000

export const DEFAULT_FONT = 'JetBrains Mono'

export const PRESET_FONTS: FontOption[] = [
  {
    name: 'JetBrains Mono',
    family: "'JetBrains Mono', monospace",
    source: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
  },
  {
    name: 'Fira Code',
    family: "'Fira Code', monospace",
    source: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&display=swap',
  },
  {
    name: 'Source Code Pro',
    family: "'Source Code Pro', monospace",
    source: 'https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400;500;600&display=swap',
  },
  {
    name: 'Cascadia Code',
    family: "'Cascadia Code', monospace",
    source: 'https://fonts.googleapis.com/css2?family=Cascadia+Code:wght@400;500;600&display=swap',
  },
  {
    name: 'IBM Plex Mono',
    family: "'IBM Plex Mono', monospace",
    source: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap',
  },
]

export function loadImportedFonts(): ImportedFont[] {
  try {
    const data = localStorage.getItem(IMPORTED_FONTS_STORAGE_KEY)
    if (!data) return []
    return JSON.parse(data) as ImportedFont[]
  } catch {
    return []
  }
}

export function saveImportedFont(name: string, base64: string, type: string): void {
  const fonts = loadImportedFonts()
  fonts.push({ name, base64, type })
  localStorage.setItem(IMPORTED_FONTS_STORAGE_KEY, JSON.stringify(fonts))
}

export function deleteImportedFont(name: string): void {
  const fonts = loadImportedFonts().filter(f => f.name !== name)
  localStorage.setItem(IMPORTED_FONTS_STORAGE_KEY, JSON.stringify(fonts))
}

export function getImportedFonts(): ImportedFont[] {
  return loadImportedFonts()
}

function toFontFaceId(name: string): string {
  return 'sujian-font-' + name.replace(/\s+/g, '-')
}

export function injectFontFace(name: string, base64: string, type: string): string {
  const id = toFontFaceId(name)
  const format = type === 'truetype' ? 'truetype' : type === 'opentype' ? 'opentype' : type
  const css = `@font-face {
  font-family: '${name}';
  src: url(data:font/${type};base64,${base64}) format('${format}');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}`
  const style = document.createElement('style')
  style.id = id
  style.textContent = css
  document.head.appendChild(style)
  return id
}

export function removeFontFace(name: string): void {
  const id = toFontFaceId(name)
  const style = document.getElementById(id)
  if (style && style.parentElement) {
    style.parentElement.removeChild(style)
  }
}
