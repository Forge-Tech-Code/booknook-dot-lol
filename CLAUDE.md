# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The website for **BookNook**, a cozy Android reading tracker sold on Google Play for $2.99. It is served at
**https://booknook.lol/** and has these pages:

- `/`: the landing page.
- `/blog/` and `/blog/<slug>/`: the blog (below).
- `/privacy/`: the privacy policy.
- `/terms/`: the terms of use (app, sync, fair use, liability).
- `/delete-account/`: the account-deletion page.
- `/wishlist/#<token>`: someone's shared wishlist (below). Not in the sitemap, and `noindex`.

The Play Console links to the last two, which is the reason this site exists (see doopnet/booknook#1 on the forge).

The app lives in `~/repositories/f0rg3t3ch@git.doopnet.cloud/booknook`, and its `CLAUDE.md` describes it.
This site borrows the app's look: its six moods, its fonts, its icon and its window scene. It is a sibling of
`../word-and-rijec-dot-com` and shares its stack and deploy setup; when something here is unclear, look there.

**Tone:** cute, cozy, simple, and very little copy. Don't add feature lists, privacy or security selling points, or
FAQ-style padding to the landing page. The screenshots and the theme picker do the talking.

## Commands

```bash
source ~/.nvm/nvm.sh        # node 24; /usr/bin/node is an old 18
npm install
npm run dev                 # http://localhost:5173
npm run build               # prerenders every page to dist/, then writes the app's blog feed
npm test                    # checks dist/, so build first
npm run preview
```

`npm run build && npm test` is the gate, and `.github/workflows/ci.yml` runs it on every push. The tests
read the **built** site, so build first. Locally, `CHROMIUM_PATH=/usr/bin/google-chrome npm test` skips the
Playwright browser download.

- `tests/general.test.mjs`, `browser.test.mjs` and `lib.mjs` are the same in all ten sites, `forge-tech-dot-dev`
  included: a change to one goes in all of them.
- `tests/page.test.mjs` holds this site's own rules. `tests/site.config.mjs` holds its pages and domain: a new
  page needs a line there.
- When a test fails, fix the page, not the test, unless the rule itself changed.

There is no linter and no typechecker.

The helpers in `scripts/` are run by hand, and their output is committed:

```bash
uv run -q --with Pillow python3 scripts/build-icons.py   # PNG icons from scripts/icon-source.png
uv run -q --with Pillow python3 scripts/screens.py                       # raw captures -> public/screens/*.webp
uv run -q python3 scripts/make-backup.py rows.json                       # library rows -> backup zips (see Screenshots)
uv run -q --with Pillow python3 scripts/og.py holiday-light              # public/og.jpg for the default look
```

Add `?mood=dusk&mode=light` to any page URL to open it in one look. It is applied after mount like the saved
choice, and `firefox --headless --screenshot` shoots **before** that, so its shot of a query URL mixes the default
look's colours with the query's scene. Check other looks with a browser that can wait for the page to settle
(Playwright's cached headless Chromium works), or shoot the plain URL for the default look.
A first visit saves nothing: only a pick in the picker is stored (`booknook.theme.v2` in `localStorage`).

## Stack

- **Vite 8**, **React 19**, **Tailwind 3**, and **vite-react-ssg** in routes mode (`src/routes.jsx`, `dirStyle: 'nested'`).
- The router is only a list of pages to build. Links between pages are plain `<a>` with relative hrefs.
- The `'*'` route in `src/routes.jsx` is load-bearing. On the github.io fallback every path starts with
  `/booknook-dot-lol/`, the real routes don't match, and React Router replaces the page with a 404 on
  hydration. The catch-all picks the page from the path's last segment instead. A new page needs an entry
  in `PAGES` there too, and one in `tests/site.config.mjs`.
- No analytics or cookies. `localStorage` holds only the visitor's chosen theme. The one server call is the
  shared wishlist's.

### The relative base and pages one directory down

- `base: './'` in `vite.config.js` is load-bearing. One build serves both `booknook.lol` and the github.io
  project-pages fallback (`forge-tech-code.github.io/booknook-dot-lol/`), where an absolute `/asset` path 404s.
- `/privacy/`, `/terms/` and `/delete-account/` sit one directory down (blog posts two), so their `./` paths break. Two fixes cover this:
  - The `onPageRendered` hook in `vite.config.js` rewrites Vite's own `./` refs to `../`.
  - Our own references to `public/` go through `asset(path, depth)` and `prefix(depth)` in `src/images.js`.
- `Layout` takes `depth`. `Prose` (legal pages) passes its own on, 1 by default. Posts pass 2.
- **Never write a root-relative `/…` path.**

## Theme: the app's moods

- `src/moods.js` holds the app's six moods (Lo-fi Dusk, Rainy Café, Forest Cabin, Midnight Library, Croatian
  Coast, Holiday Nook), each with a light (day) and a dark (night) palette.
- They are copied from the app's `ui/theme/Mood.kt` (`paletteFor`). **That file is the source of truth**: if the
  app's colours change, copy them here.
- `moodCss()` turns the moods into CSS custom properties keyed on `<html data-mood data-mode>`. `Layout` puts that
  CSS in a `<style>` tag. Tailwind colour names (`bg-surface`, `text-ink`, `bg-primary`, `text-on-header`…) all
  point at those variables, so one class is right in all twelve looks.
- **Don't add hex colours to components.** Use the variables, or add a token to every mood.
- The default look is **Holiday Nook by day** until 7 January 2027, then Forest Cabin at night again (`DEFAULT_MOOD` and `DEFAULT_MODE` in `src/moods.js`). With no
  attributes (the prerendered HTML, or no JS), the page is that look, whatever the system's light/dark.
  `data-mode="light|dark"` forces one look, as the picker's Day/Night does. `data-mode="system"` follows
  `prefers-color-scheme`, like the app's "System" theme mode.
- `src/mood.jsx` (`MoodProvider`, `useMood`) applies the saved choice **only after mount**, so the first client
  render matches the prerendered HTML. Don't read `localStorage` or `matchMedia` during render. `dark` is `null`
  until mount in system mode, which means the CSS decides. A returning visitor briefly sees the default look
  before their saved one.
- Fonts are **Fredoka** (headings, `font-display`) and **Nunito** (body, `font-sans`). Both are the app's own
  variable TTFs from `booknook/app/src/main/res/font/`, subset to latin and latin-ext woff2 in `public/fonts/`.
- Corner radii are the app's shapes (12/18/26/32px, as `rounded-sm/md/lg/xl`).

## The paintings (`src/components/Painting.jsx`)

- The hero, the mood picker and the shared wishlist use `public/rooms/<mood>-<light|dark>.webp`, the same files
  as the app's `res/drawable-nodpi/` (its female set: reader, dog and cat; the app also has male and none variants the site does not show). Made with Z-Image-Turbo run locally, converted by `scripts/rooms.py`.
- The motes over the hero sit at fixed spots, because the page is prerendered.
- All motion is CSS `anim-*` classes inside `@media (prefers-reduced-motion: no-preference)`. Anything new must
  be inside that block too, like the app's `LocalMotionEnabled`.

## Shared wishlist (`src/pages/Wishlist.jsx`, `src/wishlist.js`)

- Calls `shared_wishlist(share_token)` on the app's Supabase project; the function and its table are defined in
  the app repo (`supabase/migrations/`). The token is the URL fragment, so no server logs it.
- The painting is the page: full width, feathered into a blurred copy of itself, with the books in a wooden
  bookcase (`.nook-*` and `.wish-*` in `src/index.css`).
- It wears the sharer's mood and day/night with `wear()`, which must never save to the visitor's `localStorage`.
- Covers load only from Open Library; rows are written by users, so no other image address is trusted.
- The header art is `public/rooms/<mood>-<light|dark>.webp`, painted by Z-Image-Turbo run locally and converted
  by `scripts/rooms.py`.

## Blog

- `src/posts.js` lists the posts (slug, title, description, date, author, tag), newest first. Each body is `src/posts/<slug>.jsx`.
- A new post needs: an entry in `src/posts.js`, its body, a line in `BODIES` in `src/pages/Post.jsx`, and a line in
  `public/sitemap.xml` (`lastmod` can't be in the future). Routes and tests follow from `src/posts.js`.
- A post with exactly one book shows its cover at the top, so it also needs `public/covers/<slug>.webp` (about 2:3, at most 400px
  wide, from Open Library). It is kept here because the page may load nothing from another origin.
- Posts have their own reading layout: `src/pages/Post.jsx` and `.post-*` in `src/index.css`. The first paragraph is set larger by CSS.
- `author` is a person, or `BookNook`. Each post has one `tag` (Tips, Book reviews, Reading lists); the filter buttons
  on `/blog/` follow from the tags in use, so reuse one before adding another.
- **Never edit a post by Beka**, unless the owner asks for that exact change. The `beka-voice` agent
  (`.claude/agents/`) rewrites the other posts in Beka's voice, and `.claude/hooks/guard-beka.mjs` blocks it from Beka's.
- `books` lists every book a post names, with its Open Library work and cover (`[]` for none). The app shows an "Add to my
  wishlist" card where each is first named. Look at each cover: the work's default can be a study guide or a translation. Listing a book never means touching the post's text.
- `scripts/feed.mjs` runs at the end of `npm run build` and turns the built posts into `dist/blog/feed.json`, which the
  app downloads. **Installed apps read it: add fields or block types, never remove or rename one.** The build fails on
  markup the app can't show (images, tables, numbered lists), or on a listed book the post never names.
- Titles stay within 65 characters and descriptions within 50–165; the tests check both.
- Posts are dated by hand and go live when `main` deploys. There is no scheduling.
- Never invent personal stories, reviews or reader quotes. Check book facts on Open Library.

## Screenshots

`<Phone screen="home">` shows `public/screens/<mood>-<light|dark>-<screen>-<360|720>.webp`.

- Moods are `dusk`, `rainy_cafe`, `forest`, `midnight`, `seaside` and `holiday`.
- `home` exists for every mood and both modes, because it follows the picker.
- The "peek inside" screens (`shelf`, `stats`, `book`, `themes`) exist in every mood too.
- A `<picture>` source serves the dark shot from `prefers-color-scheme` before JS runs.

The shots show a real library: the test user's synced books, loaded into the emulator **without signing in as
them**. To redo them:

1. Read the rows, **read-only**, with the Supabase MCP (project `zyaqqteivuzapbwuhvnx`):
   - the user's `public.books` rows where `deleted_at is null`;
   - their `public.user_settings.prefs`.
2. Save them as `{"books": [...], "prefs": {...}}` in `scripts/.work/rows.json`. Never write to the server, and
   never read `notes`.
3. Run `scripts/make-backup.py`. It writes one backup zip per mood × mode, in the app's `BackupFormat.kt` v1
   format. The zips have no notes and no photo covers.
4. In the app repo, build the debug APK and boot AVD `booknook` with `-gpu swangle_indirect`. Turn the three
   animation scales to 0 and turn on SystemUI demo mode (clock 09:30, full battery). Set wifi `fully true` and `mobile hide`, or stray status icons show.
5. Run `python3 scripts/capture-screens.py` (all looks), or name looks: `forest:dark`. For each look it:
   - pushes only that look's zip to Downloads;
   - imports it with **Replace all**;
   - captures the five screens into `scripts/.work/raw/<mood>-<mode>-<screen>.png`.

   The screens are:
   - home;
   - home scrolled to the Read shelf in spines (`shelf`);
   - stats scrolled to "Your year in books";
   - Pachinko's book page (`book`; it relies on that title being in her top 10);
   - Settings (`themes`).

   **The app must be signed out first.** A replace-import while signed in also replaces the synced account.
   `pm clear` the debug app before you start. Then import any one zip by hand, and tap **Show spines** on the
   Read shelf (a per-phone setting that backups don't carry). After that, every look shows spines there.
6. Run `scripts/screens.py`. Then run `adb shell pm clear dev.forgetech.booknook.debug`, and delete
   `scripts/.work/rows.json` and the zips.

`scripts/.work/` is gitignored, because it holds someone's real library. Keep it that way. Notes, email and the
account screen must never appear in a shot.

## Legal pages

- `src/pages/Privacy.jsx` is `booknook/PRIVACY.md` in JSX, plus a short "Payment" section (Google Play handles
  payment). **When either changes, change the other.**
- `src/pages/DeleteAccount.jsx` is the account-deletion page Play requires:
  - the in-app steps, which must match the app's Settings labels;
  - an email route to info@forge-tech.dev for people without the app.
- `src/pages/Terms.jsx` is the terms of use, also linked from the Play Console. It is a plain-language
  draft, not reviewed by a lawyer. It names no governing law on purpose (the company's country is not
  recorded here) and instead keeps the user's own consumer-law rights. The "Settings → Backup" label must
  match the app. Bump its "Last updated" date with any change.
- Bump `<lastmod>` in `public/sitemap.xml` when a page's content changes.

## What is real and what is placeholder

**Real:**
- the name, the price ($2.99, one-time), and Android 8.0+;
- the hero line ("A cozy little reading nook. Shelves for your books, and a cup of tea.") in `src/pages/Home.jsx`,
  in the owner's wording;
- the email `info@forge-tech.dev`;
- the moods and their taglines (from `Mood.kt`);
- the Play URL in `src/siteInfo.js`.

The Play listing is live (checked 2026-12-21).

**Placeholder:** the captions in the `PEEK` list. They were drafted here and await the owner's wording.

JSON-LD (`WebSite` and `MobileApplication` on the home page, `BlogPosting` on posts) claims only what's true. No ratings or reviews.

## Deployment

- Push to `main`, and `.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages. It sets
  `enablement: true`, but that does **not** work here: the workflow's built-in token can't create a Pages
  site ("Create Pages site failed … Resource not accessible by integration"). Pages was turned on by hand,
  once, in Settings → Pages → Source → **GitHub Actions**. If the repo is ever recreated, do that first.
- The repo is `Forge-Tech-Code/booknook-dot-lol` on GitHub.
- `public/CNAME` (`booknook.lol`) keeps the custom domain attached. Deleting it drops the site back to github.io
  on the next deploy.
- These files carry the origin `booknook.lol` and need the same edit if the domain changes:
  - `src/siteInfo.js`
  - `public/CNAME`
  - `public/sitemap.xml`
  - `public/robots.txt`
  - `tests/site.config.mjs`
  - `public/404.html`: absolute URLs, because GitHub Pages serves it at any depth.

### DNS, one time

At the registrar, point the apex `booknook.lol` at GitHub Pages:

```
A     @   185.199.108.153
A     @   185.199.109.153
A     @   185.199.110.153
A     @   185.199.111.153
AAAA  @   2606:50c0:8000::153
AAAA  @   2606:50c0:8001::153
AAAA  @   2606:50c0:8002::153
AAAA  @   2606:50c0:8003::153
CNAME www forge-tech-code.github.io.
```

Then, in the repo's **Settings → Pages**, check the custom domain, wait for the DNS check to pass, and tick
**Enforce HTTPS**.
