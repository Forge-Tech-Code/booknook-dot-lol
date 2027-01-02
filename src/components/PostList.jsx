import { prefix } from '../images'
import { postDate } from '../posts'

/** Cards linking to posts. `as` is the heading level that fits the page. */
export default function PostList({ posts, depth = 0, as: Heading = 'h2' }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2">
      {posts.map((p) => (
        <li key={p.slug}>
          <a href={`${prefix(depth)}blog/${p.slug}/`} className="post-card">
            <p className="mb-2 text-sm font-bold text-primary">{p.tag}</p>
            <Heading className="font-display text-2xl leading-snug text-ink [text-wrap:balance]">{p.title}</Heading>
            <p className="mt-3 text-ink-soft">{p.description}</p>
            <time dateTime={p.date} className="mt-4 block text-sm text-ink-soft">{postDate(p.date)}</time>
          </a>
        </li>
      ))}
    </ul>
  )
}
