import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import rehypeRaw from 'rehype-raw'
import rehypeHighlight from 'rehype-highlight'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function imagePlugin() {
  return function transformer(tree: any) {
    function visit(node: any) {
      if (node.type === 'element' && node.tagName === 'img') {
        const src = node.properties?.src || ''
        const alt = node.properties?.alt || ''
        if (src.startsWith('http://') || src.startsWith('https://')) {
          node.tagName = 'span'
          node.properties = { className: 'remote-image-alt' }
          node.children = [{ type: 'text', value: `[图片: ${alt}]` }]
        } else if (src && !src.startsWith('file://') && !src.startsWith('data:')) {
          node.properties.src = `file:///${src.replace(/^\/+/, '')}`
        }
      }
      if (node.children) {
        node.children.forEach(visit)
      }
    }
    if (tree.children) {
      tree.children.forEach(visit)
    }
  }
}

export function renderMarkdown(content: string, fileType: 'md' | 'txt'): string {
  if (fileType === 'txt') {
    return `<pre class="plain-text-preview">${escapeHtml(content)}</pre>`
  }

  const result = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, {
      allowDangerousHtml: true,
      handlers: {
        inlineMath(state, node: any) {
          return {
            type: 'element',
            tagName: 'span',
            properties: { className: ['math-inline'], 'data-latex': node.value || '' },
            children: [],
          }
        },
        math(state, node: any) {
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['math-block'], 'data-latex': node.value || '' },
            children: [],
          }
        },
      },
    })
    .use(rehypeRaw)
    .use(imagePlugin)
    .use(rehypeHighlight)
    .use(rehypeStringify)
    .processSync(content)

  return String(result)
}
