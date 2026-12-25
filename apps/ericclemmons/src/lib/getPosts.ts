import { getCollection, type CollectionEntry } from 'astro:content'

export const postHref = (post: CollectionEntry<'blog'>) =>
  post.data.href ?? `/blog/${post.id}`

export async function getPosts() {
  const posts = await getCollection('blog')

  return posts.sort((a, z) => z.data.date.getTime() - a.data.date.getTime())
}
