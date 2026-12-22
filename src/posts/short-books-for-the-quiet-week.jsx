// Page counts are Open Library's median over all editions, rounded, checked 19 December 2026.
const BOOKS = [
  ['A Christmas Carol', 'Charles Dickens', 115, 'You know the story already, and still the telling is funnier and stranger than most of the films, and just as welcome on the 27th.'],
  ['Small Things Like These', 'Claire Keegan', 110, 'A coal merchant in an Irish town, in the weeks before Christmas 1985, and a choice he can’t look away from.'],
  ['84, Charing Cross Road', 'Helene Hanff', 120, 'Twenty years of real letters, going back and forth between a New York writer and a London bookshop, for anyone who loves books about books.'],
  ['Animal Farm', 'George Orwell', 130, 'The animals take over the farm, and it goes the way these things go. If you last read it at school, it is well worth coming back to.'],
  ['The Old Man and the Sea', 'Ernest Hemingway', 130, 'One man, one boat and one very large fish, and that is all it needs.'],
  ['Strange Case of Dr Jekyll and Mr Hyde', 'Robert Louis Stevenson', 130, 'Fog, locked doors and a bad idea in a laboratory, best read after dark.'],
  ['Convenience Store Woman', 'Sayaka Murata', 160, 'Keiko is perfectly happy working in a convenience store, while everyone else has a problem with it.'],
  ['We Have Always Lived in the Castle', 'Shirley Jackson', 190, 'Two sisters, a big house and a village that doesn’t like them, in a book that is cozy and unsettling at once.'],
]

export default function Body() {
  return (
    <>
      <p className="lede">
        A blanket, a lamp, the window already dark, and nobody quite sure what day it is. The days between Christmas and
        New Year are slow and a little strange, and they make the best reading week of the year.
      </p>
      <p>
        Here are eight books to keep you company, each one short enough to start and finish before midnight on the 31st.
        Page counts are approximate, since every edition is a little different.
      </p>

      {BOOKS.map(([title, author, pages, why]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p className="text-sm text-ink-soft">{author} · about {pages} pages</p>
          <p>{why}</p>
        </section>
      ))}

      <h2>One more idea</h2>
      <p>
        Finish one of these this week, and you step into January with the habit already begun and a story still warm in
        your mind. If you would like to keep it going, here
        is <a href="../reading-goal-you-will-keep/">how to set a reading goal you’ll actually keep</a>.
      </p>
    </>
  )
}
