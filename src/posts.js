/**
 * The blog's posts, newest first. `author` is a person's name, or 'BookNook'. `tag` is one tag; the blog's
 * filter buttons follow from the tags in use. Each body is src/posts/<slug>.jsx, registered in src/pages/Post.jsx.
 * `books` lists every book the post names, from Open Library; the app shows an "Add to my wishlist" card for each.
 * Plain data without JSX, so tests/site.config.mjs can read it too. A new post also needs a line in
 * public/sitemap.xml.
 */
const cover = (id) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`

export const POSTS = [
  {
    slug: 'the-wall-review',
    title: 'The Wall by Marlen Haushofer: a review',
    description: 'A personal review of Marlen Haushofer’s novel about a woman cut off by an invisible wall in the Austrian mountains, and what it asks about being alone.',
    date: '2027-01-02',
    author: 'Beka',
    tag: 'Book reviews',
    books: [
      { title: 'The Wall', authors: ['Marlen Haushofer'], workKey: '/works/OL2756289W', coverUrl: cover(15255786), publishYear: 1963, pageCount: 244 },
    ],
  },
  {
    slug: 'how-i-made-reading-a-daily-habit',
    title: 'How I made reading a daily habit',
    description: 'Becoming a regular reader doesn’t mean you need to carve out loads of time each day to read 50 pages. I started with just a few pages a day, usually before bed.',
    date: '2026-12-28',
    author: 'Beka',
    tag: 'Tips',
    books: [],
  },
  {
    slug: 'the-poisonwood-bible-review',
    title: 'The Poisonwood Bible by Barbara Kingsolver: a review',
    description: 'A personal review of Barbara Kingsolver’s novel about the Price family in the Congo, told by five women, and why it is a book to feel seen in.',
    date: '2026-12-21',
    author: 'Beka',
    tag: 'Book reviews',
    books: [
      { title: 'The Poisonwood Bible', authors: ['Barbara Kingsolver'], workKey: '/works/OL1846845W', coverUrl: cover(14817091), publishYear: 1998, pageCount: 576 },
    ],
  },
  {
    slug: 'reading-goal-you-will-keep',
    title: 'How to set a reading goal you’ll actually keep',
    description: 'Pick a small number, leave room for the bad weeks, and let yourself put a book down. A gentle, hopeful way to read more in the new year.',
    date: '2026-12-21',
    author: 'BookNook',
    tag: 'Tips',
    books: [],
  },
  {
    slug: 'short-books-for-the-quiet-week',
    title: 'Short books for the quiet week after Christmas',
    description: 'Eight books to keep you company between Christmas and New Year, most of them finished in an evening or two, with a page count for each.',
    date: '2026-12-21',
    author: 'BookNook',
    tag: 'Reading lists',
    books: [
      { title: 'A Christmas Carol', authors: ['Charles Dickens'], workKey: '/works/OL32466W', coverUrl: cover(381654), publishYear: 1843, pageCount: 115 },
      { title: 'Small Things Like These', authors: ['Claire Keegan'], workKey: '/works/OL23020966W', coverUrl: cover(12408055), publishYear: 2020, pageCount: 110 },
      { title: '84, Charing Cross Road', authors: ['Helene Hanff'], workKey: '/works/OL3738761W', coverUrl: cover(95718), publishYear: 1970, pageCount: 120 },
      { title: 'Animal Farm', authors: ['George Orwell'], workKey: '/works/OL1168007W', coverUrl: cover(11261770), publishYear: 1945, pageCount: 130 },
      { title: 'The Old Man and the Sea', authors: ['Ernest Hemingway'], workKey: '/works/OL63073W', coverUrl: cover(463307), publishYear: 1952, pageCount: 130 },
      { title: 'Strange Case of Dr Jekyll and Mr Hyde', authors: ['Robert Louis Stevenson'], workKey: '/works/OL24156W', coverUrl: cover(295773), publishYear: 1875, pageCount: 130 },
      { title: 'Convenience Store Woman', authors: ['Sayaka Murata'], workKey: '/works/OL19744024W', coverUrl: cover(9315164), publishYear: 2018, pageCount: 160 },
      { title: 'We Have Always Lived in the Castle', authors: ['Shirley Jackson'], workKey: '/works/OL3171087W', coverUrl: cover(11545332), publishYear: 1962, pageCount: 190 },
    ],
  },
]

export const TAGS = [...new Set(POSTS.map((p) => p.tag))]

/** "21 December 2026". Fixed to UTC, so the prerendered page and the browser agree. */
export const postDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
