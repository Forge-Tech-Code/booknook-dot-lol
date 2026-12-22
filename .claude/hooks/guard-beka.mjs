// PreToolUse hook for the beka-voice agent: it may edit only src/posts/<slug>.jsx, and never a post by Beka.
// Exit 2 blocks the edit. Any other failure would let it through, so every error exits 2 as well.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

try {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
  const { POSTS } = await import('../../src/posts.js')
  const file = path.resolve(root, JSON.parse(readFileSync(0, 'utf8')).tool_input.file_path)
  const post = POSTS.find((p) => file === path.join(root, 'src/posts', `${p.slug}.jsx`))
  if (!post?.author) throw new Error(`${file} is not the body of a post with an author`)
  if (/beka/i.test(post.author)) throw new Error(`${post.slug} is by Beka, and Beka's posts are never changed`)
} catch (error) {
  console.error(`Blocked: ${error.message}`)
  process.exit(2)
}
