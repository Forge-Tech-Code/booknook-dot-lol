/**
 * The blog's posts, newest first. `author` is a person's name; without one, a post is by the company. Each body is src/posts/<slug>.jsx, registered in src/pages/Post.jsx.
 * Plain data without JSX, so tests/site.config.mjs can read it too. A new post also needs a line in
 * public/sitemap.xml.
 */
export const POSTS = [
  {
    slug: 'the-poisonwood-bible-review',
    title: 'The Poisonwood Bible by Barbara Kingsolver: a review',
    description: 'A personal review of Barbara Kingsolver’s novel about the Price family in the Congo, told by five women, and why it is a book to feel seen in.',
    date: '2026-12-21',
    author: 'Beka',
  },
  {
    slug: 'reading-goal-you-will-keep',
    title: 'How to set a reading goal you’ll actually keep',
    description: 'Pick a small number, leave room for the bad weeks, and let yourself quit books. A gentle way to read more in the new year.',
    date: '2026-12-21',
  },
  {
    slug: 'short-books-for-the-quiet-week',
    title: 'Short books for the quiet week after Christmas',
    description: 'Eight books you can finish between Christmas and New Year, most of them in an evening or two, with a page count for each.',
    date: '2026-12-21',
  },
]

/** "21 December 2026". Fixed to UTC, so the prerendered page and the browser agree. */
export const postDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
