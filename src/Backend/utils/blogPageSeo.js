import { findBlogOneBySlug } from '../models/dbHelpers.js'
import { blogSeoFromArticle, SITE_URL } from '../../config/seoMeta.js'
import { applyHeadSeo } from './headSeo.js'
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
  }
}

export const getPublishedBlogPageSeo = async (pathname) => {
  const slug = getBlogSlugFromPath(pathname)
  if (!slug) return null

  const blog = await findBlogOneBySlug(slug)
  return buildPublishedBlogSeo(blog)
}

export const applyPublishedBlogPageSeo = (html, seo) =>
  applyHeadSeo(html, seo)
