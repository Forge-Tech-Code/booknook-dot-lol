import { site } from '../siteInfo'

/** The invitation to send in a review, on the blog's overview and under every post. */
export default function ReviewInvite({ className = '' }) {
  return (
    <p className={`text-sm text-ink-soft ${className}`}>
      If you wish to publish a book review, <a href={`mailto:${site.email}`}>send us an email</a>!
    </p>
  )
}
