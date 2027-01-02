import { useState } from 'react'
import Layout from '../components/Layout'
import PostList from '../components/PostList'
import ReviewInvite from '../components/ReviewInvite'
import Seo from '../components/Seo'
import { POSTS, TAGS } from '../posts'

export default function Blog() {
  const [tag, setTag] = useState(null)
  return (
    <Layout depth={1}>
      <Seo title="The BookNook blog: cozy notes on reading" description="Short, cozy notes on reading more, finding the next book and keeping a reading life going." path="blog/" />
      <main className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <h1 className="font-display text-4xl font-semibold text-ink">From the nook</h1>
        <p className="mt-3 text-lg text-ink-soft">Little notes on reading.</p>
        <ReviewInvite className="mt-2" />
        <div role="group" aria-label="Filter posts by tag" className="my-8 flex flex-wrap gap-2">
          {[null, ...TAGS].map((t) => (
            <button key={t ?? 'All'} type="button" aria-pressed={tag === t} onClick={() => setTag(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold shadow-soft transition ${tag === t ? 'bg-primary text-on-primary' : 'bg-surface text-ink-soft hover:text-ink'}`}>
              {t ?? 'All'}
            </button>
          ))}
        </div>
        <PostList posts={tag ? POSTS.filter((p) => p.tag === tag) : POSTS} depth={1} />
      </main>
    </Layout>
  )
}
