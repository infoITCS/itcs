import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyJobPageSeo, buildActiveJobPageSeo, getActiveJobPageSeo } from './jobPageSeo.js'

const activeJob = {
  _id: '647f1f0c84b3e333612b1001',
  slug: 'it-sales-executive',
  title: 'IT Sales Executive',
  department: 'Sales',
  type: 'Full-time',
  location: 'Islamabad',
  experience: 'Fresh graduates',
  openings: 1,
  aboutRole: 'Join the ITCS sales team.',
  jobDescription:
    '<p>Build a strong sales pipeline.</p><script>window.bad = true</script><p>Support business growth.</p>',
  responsibilities: 'Generate leads\nClose sales',
  qualifications: 'Bachelor degree',
  createdAt: '2026-01-15T00:00:00.000Z',
  isActive: true,
}

test('active job SEO includes crawlable content, canonical, and JobPosting schema', () => {
  const seo = buildActiveJobPageSeo(activeJob)

  assert.equal(seo.title, 'IT Sales Executive | Careers at ITCS')
  assert.equal(seo.path, '/careers/it-sales-executive')
  assert.equal(seo.canonicalUrl, 'https://itcs.com.pk/careers/it-sales-executive')
  assert.equal(seo.robots, 'index, follow')
  assert.equal(seo.schema['@type'], 'JobPosting')
  assert.equal(seo.initialJob._id, activeJob._id)

  const html = applyJobPageSeo(
    '<html><head><title>Homepage</title><meta name="robots" content="index, follow"><link rel="canonical" href="https://itcs.com.pk/"></head><body><div id="root"></div></body></html>',
    seo,
  )

  assert.match(html, /name="robots" content="index, follow"/)
  assert.match(html, /rel="canonical" href="https:\/\/itcs\.com\.pk\/careers\/it-sales-executive"/)
  assert.match(html, /<h1>IT Sales Executive<\/h1>/)
  assert.match(html, /Build a strong sales pipeline\./)
  assert.match(html, /Generate leads/)
  assert.doesNotMatch(html, /<script>window\.bad/)

  const schema = html.match(
    /<script type="application\/ld\+json" data-rh="true">([\s\S]*?)<\/script>/,
  )
  assert.ok(schema)
  assert.equal(JSON.parse(schema[1])['@type'], 'JobPosting')

  const initialData = html.match(
    /<script type="application\/json" id="itcs-initial-job-data">([\s\S]*?)<\/script>/,
  )
  assert.ok(initialData)
  assert.equal(JSON.parse(initialData[1]).slug, activeJob.slug)
  assert.match(initialData[1], /\\u003cscript\\u003e/)
})

test('inactive or unknown job routes do not produce indexable job metadata', async () => {
  assert.equal(buildActiveJobPageSeo({ ...activeJob, isActive: false }), null)
  assert.equal(buildActiveJobPageSeo(null), null)
  assert.equal(await getActiveJobPageSeo('/careers'), null)
  assert.equal(await getActiveJobPageSeo('/about-us'), null)
})
