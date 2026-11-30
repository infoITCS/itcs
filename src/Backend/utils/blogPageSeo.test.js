import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  applyPublishedBlogPageSeo,
  buildPublishedBlogSeo,
} from './blogPageSeo.js'
import { getBlogSlugFromPath } from './seoRouting.js'
import { applyTagArchiveSeo, buildTagArchiveSeo } from './tagPageSeo.js'

test('published blog SEO uses its own canonical URL and indexable directives', () => {
  const seo = buildPublishedBlogSeo({
    status: 'published',
    slug: 'enterprise-cloud-guide',
    title: 'Enterprise Cloud Guide',
    metaTitle: 'Cloud Guide for Enterprises',
    metaDescription: 'A practical guide to enterprise cloud.',
    featuredImage: '/uploads/cloud-guide.jpg',
  })

  assert.equal(seo.title, 'Cloud Guide for Enterprises | ITCS Insights')
  assert.equal(seo.canonicalUrl, 'https://itcs.com.pk/enterprise-cloud-guide')
  assert.equal(seo.robots, 'index, follow')
  assert.equal(seo.type, 'article')

  const html = applyPublishedBlogPageSeo(
    '<html><head><title>Homepage</title><meta name="robots" content="index, follow"><link rel="canonical" href="https://itcs.com.pk/"></head></html>',
    seo,
  )

  assert.match(html, /<title data-rh="true">Cloud Guide for Enterprises \| ITCS Insights<\/title>/)
  assert.match(html, /name="robots" content="index, follow"/)
  assert.match(html, /name="googlebot" content="index, follow"/)
  assert.match(html, /rel="canonical" href="https:\/\/itcs\.com\.pk\/enterprise-cloud-guide"/)
  assert.match(html, /property="og:type" content="article"/)
  assert.match(html, /property="og:url" content="https:\/\/itcs\.com\.pk\/enterprise-cloud-guide"/)
})

test('only published posts produce article SEO', () => {
  assert.equal(buildPublishedBlogSeo({ status: 'pending', slug: 'draft-post' }), null)
  assert.equal(buildPublishedBlogSeo({ status: 'published', title: 'Missing slug' }), null)
})

test('blog SEO routing does not override known static pages', () => {
  assert.equal(getBlogSlugFromPath('/enterprise-cloud-guide'), 'enterprise-cloud-guide')
  assert.equal(getBlogSlugFromPath('/enterprise-cloud-guide/'), 'enterprise-cloud-guide')
  assert.equal(getBlogSlugFromPath('/blog'), null)
  assert.equal(getBlogSlugFromPath('/about-us'), null)
  assert.equal(getBlogSlugFromPath('/chatgpt-promo-30off'), null)
})

test('tags on published posts produce indexable archive metadata', () => {
  const [seo] = buildTagArchiveSeo([
    { title: 'Cloud Guide', tags: ['Cloud Architecture'] },
  ]).values()

  assert.equal(seo.noindex, false)
  assert.equal(seo.canonicalUrl, 'https://itcs.com.pk/tag/cloud-architecture/')

  const html = applyTagArchiveSeo(
    '<html><head><title>Homepage</title><meta name="robots" content="noindex, nofollow"></head></html>',
    seo,
  )

  assert.match(html, /name="robots" content="index, follow"/)
  assert.match(html, /name="googlebot" content="index, follow"/)
  assert.match(html, /rel="canonical" href="https:\/\/itcs\.com\.pk\/tag\/cloud-architecture\/"/)
})
