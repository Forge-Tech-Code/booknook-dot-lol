// What the shared tests (general / browser) need to know about this site.
import { POSTS } from '../src/posts.js'

export const site = {
  origin: 'https://booknook.lol',
  // The github.io project-pages path, which the same build must also work under.
  subPath: '/booknook-dot-lol/',
  pages: [
    { path: '/', lang: 'en', indexable: true },
    { path: '/privacy/', lang: 'en', indexable: true, jsonLd: false },
    { path: '/terms/', lang: 'en', indexable: true, jsonLd: false },
    { path: '/delete-account/', lang: 'en', indexable: true, jsonLd: false },
    { path: '/wishlist/', lang: 'en', indexable: false, minDescription: 20, jsonLd: false },
    { path: '/blog/', lang: 'en', indexable: true, minText: 300, jsonLd: false },
    ...POSTS.map((p) => ({ path: `/blog/${p.slug}/`, lang: 'en', indexable: true })),
  ],
  notFoundPage: true,
  // axe rules switched off here, and why.
  axeOff: { 'color-contrast': 'some brand colours are below 4.5:1; changing them is a design decision' },
}
