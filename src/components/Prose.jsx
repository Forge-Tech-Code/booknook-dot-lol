import Layout from './Layout'

/** A legal page or a blog post: one card of readable prose. `depth` = directories below the root. */
export default function Prose({ title, depth = 1, children }) {
  return (
    <Layout depth={depth}>
      <main className="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
        <article className="prose-card">
          <h1 className="font-display text-4xl font-semibold text-ink">{title}</h1>
          {children}
        </article>
      </main>
    </Layout>
  )
}
