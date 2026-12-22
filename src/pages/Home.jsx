import Layout from '../components/Layout'
import Painting from '../components/Painting'
import Phone from '../components/Phone'
import MoodPicker from '../components/MoodPicker'
import PlayButton from '../components/PlayButton'
import Seo from '../components/Seo'
import PostList from '../components/PostList'
import { site } from '../siteInfo'
import { POSTS } from '../posts'
import { useMood } from '../mood'
import { asset } from '../images'

// The "peek inside" strip: screen name (file slug), its caption, and the alt text.
const PEEK = [
  ['shelf', 'Spines', 'The Read, Reading and Wishlist shelves, with finished books shown as spines'],
  ['stats', 'Your year in stacks', 'Reading stats: pages read, books finished each month, and a top 10'],
  ['book', 'Notes & stars', 'A book’s page with its cover, dates, star rating and notes'],
  ['themes', 'Six nooks', 'The theme settings, with six painted reading nooks to pick from'],
]

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: site.name, url: site.url },
    {
      '@type': 'MobileApplication',
      name: site.name,
      url: site.url,
      operatingSystem: 'Android 8.0+',
      applicationCategory: 'LifestyleApplication',
      installUrl: site.playUrl,
      offers: { '@type': 'Offer', price: site.priceValue, priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: site.company, url: site.companyUrl },
    },
  ],
}

/** The painting across the top, melting into a blurred copy of itself behind the page. */
function Hero() {
  const { mood, dark } = useMood()
  const art = asset(`rooms/${mood}-${dark === false ? 'light' : 'dark'}.webp`)
  return (
    <>
      <div className="nook-backdrop is-quiet" aria-hidden="true" style={{ backgroundImage: `url(${art})` }} />
      <div className="nook-hero home-hero">
        <Painting />
        <h1 className="home-title">BookNook</h1>
        <a href="./blog/" className="home-blog">Blog</a>
      </div>
    </>
  )
}

export default function Home() {
  return (
    <Layout header={false}>
      <Seo
        title="BookNook: a cozy reading tracker for Android"
        description={`Keep the books you've read, are reading and want to read on three little shelves, in cozy painted nooks. One-time ${site.price} on Google Play.`}
        jsonLd={jsonLd}
      />
      <main>
        <Hero />
        <section className="home-intro">
          <div className="text-center lg:text-left">
            <p className="mx-auto max-w-xl font-display text-2xl leading-snug text-ink sm:text-4xl sm:leading-snug lg:mx-0">
              A cozy little reading nook. Shelves for your books, and a cup of tea.
            </p>
            <div className="mt-7 flex flex-col items-center gap-3 lg:items-start">
              <PlayButton />
              <p className="text-sm text-ink-soft">A reading tracker for Android 8.0 and up · one-time purchase, no ads</p>
            </div>
          </div>
          <div className="mx-auto w-56 sm:w-64 lg:w-full">
            <Phone screen="home" eager alt="BookNook's home screen: a painted reading scene above shelves of book covers and spines" />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
          <div className="rounded-xl bg-surface px-4 py-7 shadow-soft sm:px-8">
            <h2 className="text-center font-display text-2xl text-ink">Pick your nook</h2>
            <div className="mt-5"><MoodPicker /></div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl pt-20" aria-labelledby="peek">
          <h2 id="peek" className="px-4 text-center font-display text-3xl text-ink sm:px-6">A peek inside</h2>
          {/* Focusable, so a keyboard can scroll it sideways on a phone. */}
          <ul className="peek mt-8" tabIndex={0} aria-labelledby="peek">
            {PEEK.map(([screen, caption, alt]) => (
              <li key={screen}>
                <Phone screen={screen} alt={alt} sizes="(min-width: 1024px) 240px, 60vw" />
                <p className="mt-3 text-center font-display text-lg text-ink-soft">{caption}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-4xl px-4 pt-16 sm:px-6" aria-labelledby="notes">
          <h2 id="notes" className="mb-8 text-center font-display text-3xl text-ink">From the blog</h2>
          <PostList posts={POSTS.slice(0, 2)} as="h3" />
        </section>
      </main>
    </Layout>
  )
}
