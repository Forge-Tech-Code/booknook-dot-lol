import Layout from '../components/Layout'
import PlayButton from '../components/PlayButton'
import PostList from '../components/PostList'
import ReviewInvite from '../components/ReviewInvite'
import Seo from '../components/Seo'
import { asset } from '../images'
import { site } from '../siteInfo'
import { POSTS, postDate } from '../posts'
import DailyHabit from '../posts/how-i-made-reading-a-daily-habit'
import ReadingGoal from '../posts/reading-goal-you-will-keep'
import ShortBooks from '../posts/short-books-for-the-quiet-week'
import PoisonwoodBible from '../posts/the-poisonwood-bible-review'
import TheWall from '../posts/the-wall-review'

const BODIES = {
  'how-i-made-reading-a-daily-habit': DailyHabit,
  'reading-goal-you-will-keep': ReadingGoal,
  'short-books-for-the-quiet-week': ShortBooks,
  'the-poisonwood-bible-review': PoisonwoodBible,
  'the-wall-review': TheWall,
}

export default function Post({ post }) {
  const Body = BODIES[post.slug]
  const path = `blog/${post.slug}/`
  const publisher = { '@type': 'Organization', name: site.company, url: site.companyUrl }
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        image: `${site.url}og.jpg`,
        mainEntityOfPage: `${site.url}${path}`,
        author: post.author === site.name ? { '@type': 'Organization', name: site.name, url: site.url } : { '@type': 'Person', name: post.author },
        publisher,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Blog', item: `${site.url}blog/` },
          { '@type': 'ListItem', position: 2, name: post.title },
        ],
      },
    ],
  }
  // A post about one book shows its cover, from public/covers/<slug>.webp.
  const book = post.books.length === 1 ? post.books[0] : null
  const more = POSTS.filter((p) => p !== post).slice(0, 2)
  return (
    <Layout depth={2}>
      <Seo title={post.title} description={post.description} path={path} type="article" jsonLd={jsonLd} />
      <main className="px-4 pt-10 sm:px-6 sm:pt-16">
        <article className="post">
          <header className="post-head">
            {book && <img src={asset(`covers/${post.slug}.webp`, 2)} alt={`The cover of ${book.title}`} width="400" height="600" className="post-cover" />}
            <div>
              <p className="font-bold text-primary">{post.tag}</p>
              <h1 className="post-title">{post.title}</h1>
              <p className="mt-4 text-ink-soft">By {post.author} · <time dateTime={post.date}>{postDate(post.date)}</time></p>
            </div>
          </header>
          <div data-post-body className="post-body"><Body /></div>
        </article>
        <aside className="mx-auto mt-16 max-w-[38rem] rounded-lg bg-surface px-5 py-8 text-center shadow-soft">
          <p className="mb-5 font-display text-xl text-ink [text-wrap:balance]">BookNook is a cozy little place to keep the books you read.</p>
          <PlayButton />
        </aside>
        <section aria-labelledby="more" className="mx-auto mt-16 max-w-4xl">
          <h2 id="more" className="mb-6 font-display text-2xl font-medium text-ink">More from the nook</h2>
          <PostList posts={more} depth={2} as="h3" />
          <ReviewInvite className="mt-8 text-center" />
        </section>
      </main>
    </Layout>
  )
}
