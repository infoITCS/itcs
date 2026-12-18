import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  applyPublishedBlogPageSeo,
  buildPublishedBlogSeo,
} from './blogPageSeo.js'
import { getBlogSlugFromPath } from './seoRouting.js'
import { applyTagArchiveSeo, buildTagArchiveSeo } from './tagPageSeo.js'
import { blogFilterSeo } from '../../config/seoMeta.js'

test('published blog SEO uses its own canonical URL and indexable directives', () => {
  const seo = buildPublishedBlogSeo({
    status: 'published',
    slug: 'enterprise-cloud-guide',
    title: 'Enterprise Cloud Guide',
    metaTitle: 'Cloud Guide for Enterprises',
    metaDescription: 'A practical guide to enterprise cloud.',
    featuredImage: '/uploads/cloud-guide.jpg',
    content: '<p>First &amp; useful paragraph.</p><script>window.bad = true</script><p>More &lt;details&gt;.</p>',
  })

  assert.equal(seo.title, 'Cloud Guide for Enterprises | ITCS Insights')
  assert.equal(seo.canonicalUrl, 'https://itcs.com.pk/enterprise-cloud-guide')
  assert.equal(seo.robots, 'index, follow')
  assert.equal(seo.type, 'article')

  const html = applyPublishedBlogPageSeo(
    '<html><head><title>Homepage</title><meta name="robots" content="index, follow"><link rel="canonical" href="https://itcs.com.pk/"></head><body><div id="root"></div></body></html>',
    seo,
  )

  assert.match(html, /<title data-rh="true">Cloud Guide for Enterprises \| ITCS Insights<\/title>/)
  assert.match(html, /name="robots" content="index, follow"/)
  assert.match(html, /name="googlebot" content="index, follow"/)
  assert.match(html, /rel="canonical" href="https:\/\/itcs\.com\.pk\/enterprise-cloud-guide"/)
  assert.match(html, /property="og:type" content="article"/)
  assert.match(html, /property="og:url" content="https:\/\/itcs\.com\.pk\/enterprise-cloud-guide"/)
  assert.match(html, /<h1>Enterprise Cloud Guide<\/h1>/)
  assert.match(html, /First &amp; useful paragraph\./)
  assert.match(html, /More &lt;details&gt;\./)
  assert.doesNotMatch(html, /<script>window\.bad/)

  const initialData = html.match(/<script type="application\/json" id="itcs-initial-blog-data">([\s\S]*?)<\/script>/)
  assert.ok(initialData)
  const parsedData = JSON.parse(initialData[1])
  assert.equal(parsedData.slug, 'enterprise-cloud-guide')
  assert.equal(parsedData.content, '<p>First &amp; useful paragraph.</p><script>window.bad = true</script><p>More &lt;details&gt;.</p>')
  assert.match(initialData[1], /\\u003cscript\\u003e/)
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

test('one-post tag archives remain indexable', () => {
  const [seo] = buildTagArchiveSeo([
    {
      title: 'Cloud Guide',
      slug: 'enterprise-cloud-guide',
      excerpt: 'A practical cloud article.',
      tags: ['Cloud Architecture'],
    },
  ]).values()

  assert.equal(seo.noindex, false)
  assert.equal(seo.canonicalUrl, 'https://itcs.com.pk/tag/cloud-architecture/')

  const html = applyTagArchiveSeo(
    '<html><head><title>Homepage</title><meta name="robots" content="index, follow"></head><body><div id="root"></div></body></html>',
    seo,
  )

  assert.match(html, /name="robots" content="index, follow"/)
  assert.match(html, /name="googlebot" content="index, follow"/)
  assert.match(html, /rel="canonical" href="https:\/\/itcs\.com\.pk\/tag\/cloud-architecture\/"/)
  assert.match(html, /<h1>Cloud Architecture<\/h1>/)
  assert.match(html, /<a href="\/enterprise-cloud-guide">Cloud Guide<\/a>/)
  assert.match(html, /id="itcs-initial-tag-data"/)
})

test('tag archives remain indexable with multiple published posts', () => {
  const posts = ['one', 'two', 'three'].map((slug) => ({
    title: `Cloud Guide ${slug}`,
    slug,
    excerpt: 'A practical cloud article.',
    tags: ['Cloud Architecture'],
  }))
  const [seo] = buildTagArchiveSeo(posts).values()

  assert.equal(seo.noindex, false)

  const html = applyTagArchiveSeo(
    '<html><head><title>Homepage</title></head><body><div id="root"></div></body></html>',
    seo,
  )

  assert.match(html, /name="robots" content="index, follow"/)
  assert.match(html, /name="googlebot" content="index, follow"/)
})

test('tag archive descriptions fit search-result display guidance', () => {
  const seo = blogFilterSeo({
    tag: 'enterprise-cloud-architecture-and-migration',
    tagLabel: 'Enterprise Cloud Architecture and Migration',
    postCount: 12,
  })

  assert.ok(seo.description.length <= 160)
})
