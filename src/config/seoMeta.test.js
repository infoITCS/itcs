import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blogFilterSeo, SEO_META } from './seoMeta.js'

test('static page titles and descriptions stay within display guidance', () => {
  for (const [page, metadata] of Object.entries(SEO_META)) {
    const title = metadata.title.includes('ITCS')
      ? metadata.title
      : `${metadata.title} | ITCS`

    assert.ok(title.length <= 60, `${page} title is ${title.length} characters`)
    assert.ok(
      metadata.description.length <= 160,
      `${page} description is ${metadata.description.length} characters`,
    )
  }
})

test('all tag archives are indexable regardless of published-post count', () => {
  for (const postCount of [1, 2, 3, undefined]) {
    const seo = blogFilterSeo({
      tag: 'cloud',
      tagLabel: 'Cloud',
      postCount,
    })

    assert.equal(seo.noindex, false)
  }
})
