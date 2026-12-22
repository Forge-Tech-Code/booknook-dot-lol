/**
 * Writes dist/blog/feed.json, the blog as the BookNook app reads it. Runs after the site build, on the built pages.
 * Installed apps read this file: add fields or block types if needed, but never remove or rename one.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { POSTS } from '../src/posts.js'
import { site } from '../src/siteInfo.js'

const INLINE = new Set(['A', 'STRONG', 'EM', 'B', 'I', 'BR'])
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function inline(node, url) {
  return [...node.childNodes].map((n) => {
    if (n.nodeType === 3) return escape(n.textContent.replace(/\s+/g, ' '))
    if (n.nodeType === 8) return ''
    if (!INLINE.has(n.tagName)) throw new Error(`${url}: the app can't show <${n.localName}> inside text`)
    if (n.tagName === 'BR') return '<br>'
    const href = n.tagName === 'A' ? ` href="${escape(new URL(n.getAttribute('href'), url).href)}"` : ''
    return `<${n.localName}${href}>${inline(n, url)}</${n.localName}>`
  }).join('')
}

function blocksOf(parent, url) {
  return [...parent.childNodes].flatMap((n) => {
    if (n.nodeType === 8 || (n.nodeType === 3 && !n.textContent.trim())) return []
    const block = (type) => [{ type, html: inline(n, url).trim(), text: n.textContent }]
    switch (n.tagName) {
      case 'SECTION': case 'DIV': case 'UL': return blocksOf(n, url)
      case 'H2': case 'H3': return block('heading')
      case 'LI': return block('item')
      case 'P': return block(n.classList.contains('lede') ? 'lede' : n.classList.contains('text-sm') ? 'small' : 'paragraph')
      default: throw new Error(`${url}: the app can't show ${n.tagName ? `<${n.localName}>` : 'loose text'} in a post`)
    }
  })
}

/** Each book's card goes after the text that first names it: after the paragraph, or at the end of the section. */
function withBooks(blocks, books, url) {
  const after = blocks.map(() => [])
  books.forEach((b, book) => {
    let i = blocks.findIndex((x) => x.text.includes(b.title))
    if (i < 0) throw new Error(`${url}: the post never names "${b.title}"`)
    if (blocks[i].type === 'heading') while (i + 1 < blocks.length && blocks[i + 1].type !== 'heading') i++
    after[i].push({ type: 'book', book })
  })
  return blocks.flatMap(({ type, html }, i) => [{ type, html }, ...after[i]])
}

const posts = POSTS.map((post) => {
  const url = `${site.url}blog/${post.slug}/`
  const { document } = parseHTML(readFileSync(`dist/blog/${post.slug}/index.html`, 'utf8'))
  const body = document.querySelector('[data-post-body]')
  if (!body) throw new Error(`${url}: no [data-post-body] in the built page`)
  return { ...post, url, blocks: withBooks(blocksOf(body, url), post.books, url) }
})
writeFileSync('dist/blog/feed.json', JSON.stringify({ version: 1, posts }))
console.log(`feed: ${posts.length} posts`)
