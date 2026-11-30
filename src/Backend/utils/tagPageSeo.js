import { findBlogPublishedSummaries } from '../models/dbHelpers.js'
import { SITE_URL, blogFilterSeo } from '../../config/seoMeta.js'
import { toUrlSlug } from './slugify.js'
import {
  applyHeadSeo,
  escapeHtml,
  htmlToPlainText,
  injectJsonData,
  injectRootHtml,
} from './headSeo.js'

export const buildTagArchiveSeo = (blogs) => {
  const tags = new Map()

  blogs.forEach((blog) => {
    const seenSlugs = new Set()
    ;(blog?.tags || []).forEach((tag) => {
      const slug = toUrlSlug(tag)
      if (!slug || seenSlugs.has(slug)) return
      seenSlugs.add(slug)
      const entry = tags.get(slug) || { label: String(tag).trim(), count: 0, posts: [] }
      entry.count += 1
      entry.posts.push(blog)
      tags.set(slug, entry)
    })
  })

  return new Map(
    Array.from(tags, ([slug, { label, count, posts }]) => [
      slug,
      {
        ...blogFilterSeo({ tag: slug, tagLabel: label, postCount: count }),
        canonicalUrl: `${SITE_URL}/tag/${slug}/`,
        tagSlug: slug,
        tagLabel: label,
        initialPosts: posts.map((blog) => ({
          _id: blog._id ? String(blog._id) : '',
          title: blog.title || '',
          slug: blog.slug || '',
          author: blog.author || '',
          excerpt: blog.excerpt || '',
          metaTitle: blog.metaTitle || '',
          metaDescription: blog.metaDescription || '',
          tags: Array.isArray(blog.tags) ? blog.tags : [],
          featuredImage: blog.featuredImage || '',
          ogImage: blog.ogImage || '',
          publishDate: blog.publishDate || blog.createdAt || null,
          updatedAt: blog.updatedAt || null,
        })),
      },
    ]),
  )
}

export const getTagArchiveSeo = async (pathname) => {
  const match = String(pathname || '').match(/^\/tag\/([^/]+)\/?$/)
  if (!match) return null

  const archives = buildTagArchiveSeo(await findBlogPublishedSummaries())
  return archives.get(match[1]) || null
}

export const applyTagArchiveSeo = (html, seo) => {
  const withSeo = applyHeadSeo(html, {
    ...seo,
    robots: 'index, follow',
  })
  const withData = injectJsonData(withSeo, 'itcs-initial-tag-data', {
    slug: seo.tagSlug,
    posts: seo.initialPosts,
  })
  const articles = seo.initialPosts
    .map((post) => {
      const slug = String(post.slug || '').replace(/^\/+/, '')
      const title = escapeHtml(post.title)
      const excerpt = escapeHtml(htmlToPlainText(post.excerpt || post.metaDescription))
      return `<li><a href="/${escapeHtml(slug)}">${title}</a>${excerpt ? `<p>${excerpt}</p>` : ''}</li>`
    })
    .join('')
  const fallback = `<main><h1>${escapeHtml(seo.tagLabel)}</h1><p>${escapeHtml(seo.description)}</p><ul>${articles}</ul></main>`

  return injectRootHtml(withData, fallback)
}
