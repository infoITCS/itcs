import { findBlogPublishedSummaries } from '../models/dbHelpers.js'
import { SITE_URL, blogFilterSeo } from '../../config/seoMeta.js'
import { toUrlSlug } from './slugify.js'
import { applyHeadSeo } from './headSeo.js'

export const buildTagArchiveSeo = (blogs) => {
  const tags = new Map()

  blogs.forEach((blog) => {
    const seenSlugs = new Set()
    ;(blog?.tags || []).forEach((tag) => {
      const slug = toUrlSlug(tag)
      if (!slug || seenSlugs.has(slug)) return
      seenSlugs.add(slug)
      const entry = tags.get(slug) || { label: String(tag).trim(), count: 0 }
      entry.count += 1
      tags.set(slug, entry)
    })
  })

  return new Map(
    Array.from(tags, ([slug, { label, count }]) => [
      slug,
      {
        ...blogFilterSeo({ tag: slug, tagLabel: label, postCount: count }),
        canonicalUrl: `${SITE_URL}/tag/${slug}/`,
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
  return applyHeadSeo(html, {
    ...seo,
    robots: 'index, follow',
  })
}
