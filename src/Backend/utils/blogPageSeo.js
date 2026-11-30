import { findBlogOneBySlug } from '../models/dbHelpers.js'
import { blogSeoFromArticle, SITE_URL } from '../../config/seoMeta.js'
import {
  applyHeadSeo,
  escapeHtml,
  htmlToPlainText,
  injectJsonData,
  injectRootHtml,
} from './headSeo.js'
import { getBlogSlugFromPath } from './seoRouting.js'

export const buildPublishedBlogSeo = (blog) => {
  if (!blog || blog.status !== 'published' || !blog.slug) return null

  const path = `/${String(blog.slug).replace(/^\/+/, '')}`
  const seo = blogSeoFromArticle({
    title: blog.title,
    metaTitle: blog.metaTitle,
    metaDescription: blog.metaDescription || blog.excerpt,
    description: blog.excerpt || blog.metaDescription,
    excerpt: blog.excerpt,
    cover_image: blog.featuredImage,
    social_image: blog.ogImage,
  }, path)

  return {
    ...seo,
    canonicalUrl: `${SITE_URL}${path}`,
    type: 'article',
    robots: 'index, follow',
    articleTitle: blog.title,
    articleText: htmlToPlainText(blog.content),
    initialBlog: {
      status: 'published',
      title: blog.title,
      slug: blog.slug,
      content: blog.content || '',
      featuredImage: blog.featuredImage || '',
      ogImage: blog.ogImage || '',
      publishDate: blog.publishDate || blog.createdAt || null,
      author: blog.author || '',
      tags: Array.isArray(blog.tags) ? blog.tags : [],
      metaTitle: blog.metaTitle || '',
      metaDescription: blog.metaDescription || blog.excerpt || '',
      excerpt: blog.excerpt || '',
    },
  }
}

export const getPublishedBlogPageSeo = async (pathname) => {
  const slug = getBlogSlugFromPath(pathname)
  if (!slug) return null

  const blog = await findBlogOneBySlug(slug)
  return buildPublishedBlogSeo(blog)
}

export const applyPublishedBlogPageSeo = (html, seo) => {
  const withSeo = applyHeadSeo(html, seo)
  const withData = injectJsonData(withSeo, 'itcs-initial-blog-data', seo.initialBlog)
  const articleParagraphs = seo.articleText
    .split(/\n+/)
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join('')
  const fallback = `<main><article><h1>${escapeHtml(seo.articleTitle)}</h1>${articleParagraphs}</article></main>`

  return injectRootHtml(withData, fallback)
}
