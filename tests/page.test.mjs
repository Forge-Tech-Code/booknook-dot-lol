// Checks specific to the BookNook site, most of them rules from CLAUDE.md.
import { test, describe, before, after } from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { chromium } from 'playwright'
import { site, DIST, loadPage, nodeOfType, textOf, norm, isFile, serveDist } from './lib.mjs'
import { site as siteInfo } from '../src/siteInfo.js'
import { POSTS, TAGS } from '../src/posts.js'
import { MOODS, DEFAULT_MOOD, DEFAULT_MODE } from '../src/moods.js'

const pages = site.pages.map((p) => ({ ...p, ...loadPage(p.path) }))

describe('page: BookNook', () => {
  test('P01 no root-relative paths, which break under the github.io sub-path', () => {
    for (const { path, html } of pages) assert.doesNotMatch(html, /\s(?:href|src|srcset)="\/(?!\/)/, path)
  })

  test('P02 the Play button has the listing and the price from siteInfo.js', () => {
    const play = [...loadPage('/').document.querySelectorAll('a[href*="play.google.com"]')]
    assert.ok(play.length > 0, 'no Play button')
    for (const a of play) {
      assert.equal(a.getAttribute('href'), siteInfo.playUrl)
      assert.ok(textOf(a).includes(siteInfo.price), `the button does not show ${siteInfo.price}`)
    }
  })

  test('P05 the structured data claims the real price, and no ratings', () => {
    const app = nodeOfType(loadPage('/').document, 'MobileApplication')
    assert.equal(`$${app.offers.price}`, siteInfo.price)
    assert.equal(app.installUrl, siteInfo.playUrl)
    assert.equal(app.aggregateRating ?? app.review, undefined)
  })

  test('P06 every mood has its day and night painting and screenshots', () => {
    const missing = MOODS.flatMap(({ id }) => ['light', 'dark'].flatMap((mode) => [
      `rooms/${id}-${mode}.webp`,
      ...['home', 'shelf', 'stats', 'book', 'themes'].flatMap((s) => [360, 720].map((w) => `screens/${id}-${mode}-${s}-${w}.webp`)),
    ])).filter((f) => !isFile(path.join(DIST, f)))
    assert.deepEqual(missing, [])
  })

  test('P12 the app\'s feed holds every post, all of its text, and one card per book', () => {
    const { posts } = JSON.parse(readFileSync(path.join(DIST, 'blog/feed.json'), 'utf8'))
    assert.deepEqual(posts.map((p) => p.slug), POSTS.map((p) => p.slug))
    const squash = (s) => norm(s).replace(/\s/g, '')
    for (const { slug, blocks, books } of posts) {
      const { document } = loadPage(`/blog/${slug}/`)
      const text = document.createElement('div')
      text.innerHTML = blocks.map((b) => b.html ?? '').join('')
      assert.equal(squash(text.textContent), squash(document.querySelector('[data-post-body]').textContent), slug)
      assert.deepEqual(blocks.filter((b) => b.type === 'book').map((b) => b.book).sort(), books.map((_, i) => i), slug)
      for (const a of text.querySelectorAll('a')) assert.match(a.getAttribute('href'), /^https:\/\//, slug)
    }
  })

  test('P11 the beka-voice agent can edit a BookNook post, and nothing by Beka or outside the posts', () => {
    const root = path.resolve(import.meta.dirname, '..')
    const guard = (input) => spawnSync(process.execPath, [path.join(root, '.claude/hooks/guard-beka.mjs')], { input }).status
    const edit = (file) => guard(JSON.stringify({ tool_input: { file_path: path.join(root, file) } }))
    for (const { slug, author } of POSTS) assert.equal(edit(`src/posts/${slug}.jsx`), author === 'Beka' ? 2 : 0, slug)
    assert.equal(edit('src/posts.js'), 2)
    assert.equal(edit('src/posts/unlisted.jsx'), 2)
    assert.equal(guard('not json'), 2)
  })
})

describe('page: BookNook in the browser', () => {
  let server
  let browser
  before(async () => {
    server = await serveDist()
    browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  })
  after(async () => {
    await browser?.close()
    await server?.close()
  })

  /** A fresh visitor. `outside` collects every request to another origin; all are blocked. */
  async function visit(urlPath, options = {}) {
    const context = await browser.newContext(options)
    const page = await context.newPage()
    const outside = []
    await page.route('**/*', (route) => {
      if (route.request().url().startsWith(server.origin)) return route.continue()
      outside.push(route.request().url())
      return route.abort()
    })
    await page.goto(server.origin + urlPath, { waitUntil: 'networkidle' })
    return { page, context, outside }
  }

  test('P03 nothing is loaded from another origin', async () => {
    for (const { path } of pages) {
      const { context, outside } = await visit(path)
      await context.close()
      assert.deepEqual(outside, [], path)
    }
  })

  test('P04 every page survives hydration under the github.io sub-path', async () => {
    for (const { path } of pages) {
      const context = await browser.newContext()
      const page = await context.newPage()
      const bad = []
      await page.route('**/*', async (route) => {
        const url = new URL(route.request().url())
        if (url.origin !== server.origin) return route.abort()
        if (!url.pathname.startsWith(site.subPath)) { bad.push(url.pathname); return route.abort() }
        const response = await route.fetch({ url: server.origin + url.pathname.slice(site.subPath.length - 1) })
        if (!response.ok()) bad.push(url.pathname)
        return route.fulfill({ response })
      })
      await page.goto(server.origin + site.subPath + path.slice(1), { waitUntil: 'networkidle' })
      const h1 = await page.locator('h1').allTextContents()
      await context.close()
      assert.deepEqual(bad, [], `${path}: requests outside the sub-path, or missing`)
      // The wishlist page has no token here, so it moves on from its prerendered "loading" heading.
      const expected = [path === '/wishlist/' ? 'This wishlist isn’t shared' : textOf(loadPage(path).document.querySelector('h1'))]
      assert.deepEqual(h1, expected, `${path} was replaced on hydration`)
    }
  })

  const KEY = 'booknook.theme.v2'
  const look = (page) => page.evaluate((key) => [
    document.documentElement.dataset.mood, document.documentElement.dataset.mode, localStorage.getItem(key),
  ], KEY)

  test('P07 a mood is saved only when the visitor picks it, and then sticks', async () => {
    const { page, context } = await visit('/')
    assert.deepEqual(await look(page), [DEFAULT_MOOD, DEFAULT_MODE, null])
    await page.goto(`${server.origin}/?mood=dusk&mode=light`, { waitUntil: 'networkidle' })
    assert.deepEqual(await look(page), ['dusk', 'light', null], 'a ?mood= link must not be saved')
    await page.goto(`${server.origin}/`, { waitUntil: 'networkidle' })
    await page.getByRole('radio', { name: 'Croatian Coast' }).click()
    await page.getByRole('radio', { name: 'Day', exact: true }).click()
    const saved = JSON.stringify({ mood: 'seaside', mode: 'light' })
    assert.deepEqual(await look(page), ['seaside', 'light', saved])
    await page.goto(`${server.origin}/privacy/`, { waitUntil: 'networkidle' })
    assert.deepEqual(await look(page), ['seaside', 'light', saved])
    await context.close()
  })

  test('P10 every post has an author and a tag, and the blog filters by tag', async () => {
    for (const p of POSTS) assert.ok(p.author && p.tag, p.slug)
    const { page, context } = await visit('/blog/')
    const titles = () => page.locator('.post-card h2').allTextContents()
    for (const tag of TAGS) {
      await page.getByRole('button', { name: tag, exact: true }).click()
      assert.deepEqual(await titles(), POSTS.filter((p) => p.tag === tag).map((p) => p.title), tag)
    }
    await page.getByRole('button', { name: 'All', exact: true }).click()
    assert.equal((await titles()).length, POSTS.length)
    await context.close()
  })

  const TOKEN = '00000000-0000-4000-8000-000000000000'

  /** Open a shared wishlist with the server's answer faked. */
  async function wishlist(hash, reply) {
    const context = await browser.newContext()
    const page = await context.newPage()
    const outside = []
    await page.route('**/*', (route) => {
      const url = route.request().url()
      if (url.startsWith(server.origin)) return route.continue()
      outside.push(url)
      return url.startsWith(siteInfo.supabaseUrl) && reply
        ? route.fulfill({ ...reply, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } })
        : route.abort()
    })
    await page.goto(`${server.origin}/wishlist/${hash}`, { waitUntil: 'networkidle' })
    return { page, context, outside }
  }

  test('P08 a shared wishlist wears its owner\'s look without saving it, and loads covers only from Open Library', async () => {
    const { page, context, outside } = await wishlist(`#${TOKEN}`, {
      json: {
        name: 'Ana', mood: 'SEASIDE', mode: 'LIGHT',
        books: [
          { id: '1', title: 'Pachinko', authors: ['Min Jin Lee'], cover_url: 'https://tracker.example/pixel.jpg' },
          { id: '2', title: 'Emma', authors: ['Jane Austen'], cover_url: 'https://covers.openlibrary.org/b/id/1-L.jpg' },
        ],
      },
    })
    assert.equal(await page.locator('h1').textContent(), 'Ana’s wishlist')
    assert.equal(await page.locator('.wish-case li').count(), 2)
    assert.deepEqual(await look(page), ['seaside', 'light', null])
    await page.locator('.wish-case li').last().scrollIntoViewIfNeeded()
    await page.waitForLoadState('networkidle')
    await context.close()
    assert.ok(outside.some((u) => u.startsWith('https://covers.openlibrary.org/')), 'the Open Library cover was never requested')
    const others = outside.filter((u) => !u.startsWith(siteInfo.supabaseUrl) && !u.startsWith('https://covers.openlibrary.org/'))
    assert.deepEqual(others, [])
  })

  test('P09 a broken wishlist link, a switched-off list and a server error each say so', async () => {
    const heading = async (...args) => {
      const { page, context, outside } = await wishlist(...args)
      const h1 = await page.locator('h1').textContent()
      await context.close()
      return [h1, outside.length]
    }
    assert.deepEqual(await heading('#nonsense'), ['This wishlist isn’t shared', 0], 'a bad token must not reach the server')
    assert.equal((await heading(`#${TOKEN}`, { json: null }))[0], 'This wishlist isn’t shared')
    assert.equal((await heading(`#${TOKEN}`, { status: 500, body: '' }))[0], 'Couldn’t open the nook')
  })
})
