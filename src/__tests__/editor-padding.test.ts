import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('editor padding', () => {
  it('defines --editor-padding CSS variable in app.css', () => {
    const cssPath = path.resolve(__dirname, '../app.css')
    const css = fs.readFileSync(cssPath, 'utf-8')
    expect(css).toContain('--editor-padding: 20px')
  })

  it('applies --editor-padding to .cm-content in App.svelte', () => {
    const sveltePath = path.resolve(__dirname, '../App.svelte')
    const svelte = fs.readFileSync(sveltePath, 'utf-8')
    const styleMatch = svelte.match(/<style>[\s\S]*<\/style>/)
    expect(styleMatch).not.toBeNull()
    expect(styleMatch![0]).toContain('--editor-padding')
  })
})
