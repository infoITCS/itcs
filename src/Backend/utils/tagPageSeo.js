import { findBlogPublishedSummaries } from '../models/dbHelpers.js'
import { SITE_URL, blogFilterSeo } from '../../config/seoMeta.js'
import { toUrlSlug } from './slugify.js'

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const replaceHeadTags = (html, pattern, replacement) => {
  let replaced = false
  const output = html.replace(pattern, () => {
    if (replaced) return ''
    replaced = true
    return replacement
  })
  if (replaced) return output
  return html.replace(/<\/head>/i, `${replacement}\n</head>`)
}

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
  const title = escapeHtml(seo.title)
  const description = escapeHtml(seo.description)
  const canonical = escapeHtml(seo.canonicalUrl)
  let output = replaceHeadTags(
    html,
    /<title\b[^>]*>[\s\S]*?<\/title>/gi,
    `<title data-rh="true">${title}</title>`,
  )

  const updateMeta = (name, content) => {
    output = replaceHeadTags(
      output,
      new RegExp(`<meta\\b(?=[^>]*\\bname=["']${name}["'])[^>]*>`, 'gi'),
      `<meta data-rh="true" name="${name}" content="${content}" />`,
    )
  }
  const updateProperty = (property, content) => {
    output = replaceHeadTags(
      output,
      new RegExp(`<meta\\b(?=[^>]*\\bproperty=["']${property}["'])[^>]*>`, 'gi'),
      `<meta data-rh="true" property="${property}" content="${content}" />`,
    )
  }

  updateMeta('description', description)
  updateMeta('robots', 'index, follow')
  updateMeta('googlebot', 'index, follow')
  updateMeta('twitter:title', title)
  updateMeta('twitter:description', description)
  updateProperty('og:title', title)
  updateProperty('og:description', description)
  updateProperty('og:url', canonical)

  output = replaceHeadTags(
    output,
    /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi,
    `<link data-rh="true" rel="canonical" href="${canonical}" />`,
  )

  return output
}
