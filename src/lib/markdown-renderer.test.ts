import { describe, it, expect } from 'vitest'
import { renderMarkdown } from './markdown-renderer'

describe('renderMarkdown', () => {
  it('renders headings', () => {
    const html = renderMarkdown('# Hello', 'md')
    expect(html).toContain('<h1>')
    expect(html).toContain('Hello')
  })

  it('renders bold and italic', () => {
    const html = renderMarkdown('**bold** and *italic*', 'md')
    expect(html).toContain('<strong>bold</strong>')
    expect(html).toContain('<em>italic</em>')
  })

  it('renders unordered lists', () => {
    const html = renderMarkdown('- item 1\n- item 2', 'md')
    expect(html).toContain('<ul>')
    expect(html).toContain('<li>item 1</li>')
    expect(html).toContain('<li>item 2</li>')
  })

  it('renders ordered lists', () => {
    const html = renderMarkdown('1. first\n2. second', 'md')
    expect(html).toContain('<ol>')
    expect(html).toContain('<li>first</li>')
    expect(html).toContain('<li>second</li>')
  })

  it('renders links', () => {
    const html = renderMarkdown('[text](https://example.com)', 'md')
    expect(html).toContain('<a href="https://example.com">text</a>')
  })

  it('renders blockquotes', () => {
    const html = renderMarkdown('> quote text', 'md')
    expect(html).toContain('<blockquote>')
    expect(html).toContain('quote text')
  })

  it('renders task lists with checkboxes', () => {
    const html = renderMarkdown('- [x] done\n- [ ] todo', 'md')
    expect(html).toContain('type="checkbox"')
    expect(html).toContain('checked')
    expect(html).toContain('disabled')
  })

  it('renders code blocks with syntax highlighting', () => {
    const html = renderMarkdown('```js\nconst x = 1;\n```', 'md')
    expect(html).toContain('<pre><code')
    expect(html).toContain('const')
  })

  it('degrades remote image URLs to alt text', () => {
    const html = renderMarkdown('![alt](https://example.com/img.png)', 'md')
    expect(html).not.toContain('<img')
    expect(html).toContain('[图片: alt]')
  })

  it('prefixes local image paths with file://', () => {
    const html = renderMarkdown('![local](image.png)', 'md')
    expect(html).toContain('file:///image.png')
  })

  it('does not alter file:// images', () => {
    const html = renderMarkdown('![local](file:///C:/img.png)', 'md')
    expect(html).toContain('src="file:///C:/img.png"')
  })

  it('renders plain text for .txt files', () => {
    const html = renderMarkdown('**not bold**', 'txt')
    expect(html).toContain('**not bold**')
    expect(html).toContain('<pre')
  })

  it('escapes HTML in .txt files', () => {
    const html = renderMarkdown('<script>alert(1)</script>', 'txt')
    expect(html).toContain('&lt;script&gt;')
  })

  it('renders inline code', () => {
    const html = renderMarkdown('Use `code` here', 'md')
    expect(html).toContain('<code>code</code>')
  })

  it('renders horizontal rules', () => {
    const html = renderMarkdown('---', 'md')
    expect(html).toContain('<hr')
  })

  it('renders tables', () => {
    const md = '| a | b |\n|---|---|\n| 1 | 2 |'
    const html = renderMarkdown(md, 'md')
    expect(html).toContain('<table>')
    expect(html).toContain('<td>1</td>')
  })

  it('renders inline HTML', () => {
    const html = renderMarkdown('<span class="test">hello</span>', 'md')
    expect(html).toContain('<span class="test">hello</span>')
  })

  it('wraps inline math with data-latex attribute', () => {
    const html = renderMarkdown('Inline $E=mc^2$ math', 'md')
    expect(html).toContain('data-latex="E=mc^2"')
    expect(html).toContain('math-inline')
  })

  it('wraps block math with data-latex attribute', () => {
    const html = renderMarkdown('$$\nE=mc^2\n$$', 'md')
    expect(html).toContain('data-latex="E=mc^2"')
    expect(html).toContain('math-block')
  })

  it('renders multiple math expressions', () => {
    const md = '$a^2$ and $b^2$ are $c^2$'
    const html = renderMarkdown(md, 'md')
    const matches = html.match(/data-latex/g)
    expect(matches).toHaveLength(3)
  })

  it('marks mermaid code blocks with language-mermaid class', () => {
    const html = renderMarkdown('```mermaid\ngraph TD\nA-->B\n```', 'md')
    expect(html).toContain('language-mermaid')
    expect(html).toContain('graph TD')
  })
})
