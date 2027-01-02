import Prose from '../components/Prose'
import PlayButton from '../components/PlayButton'
import Seo from '../components/Seo'
import { site } from '../siteInfo'
import { postDate } from '../posts'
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
  return (
    <Prose title={post.title} depth={2}>
      <Seo title={post.title} description={post.description} path={path} type="article" jsonLd={jsonLd} />
      <p className="text-sm text-ink-soft">By {post.author}, <time dateTime={post.date}>{postDate(post.date)}</time> · {post.tag}</p>
      <div data-post-body><Body /></div>
      <div className="mt-10 -mx-2 rounded-lg bg-background px-2 py-7 text-center sm:mx-0 sm:px-5">
        <p className="!mt-0 mb-5 font-display text-xl text-ink">BookNook is a cozy little place to keep the books you read.</p>
        <PlayButton />
      </div>
      <p><a href="../">More from the nook</a></p>
    </Prose>
  )
}
