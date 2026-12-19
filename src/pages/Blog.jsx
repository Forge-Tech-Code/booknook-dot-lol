import Layout from '../components/Layout'
import PostList from '../components/PostList'
import Seo from '../components/Seo'
import { POSTS } from '../posts'

export default function Blog() {
  return (
    <Layout depth={1}>
      <Seo title="The BookNook blog: cozy notes on reading" description="Short, cozy notes on reading more, finding the next book and keeping a reading life going." path="blog/" />
      <main className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <h1 className="font-display text-4xl font-semibold text-ink">From the nook</h1>
        <p className="mb-8 mt-3 text-lg text-ink-soft">Little notes on reading.</p>
        <PostList posts={POSTS} depth={1} />
      </main>
    </Layout>
  )
}
