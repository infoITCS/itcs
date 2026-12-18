import { findAllJobs, findJobById, findJobBySlug } from '../models/dbHelpers.js'
import { jobPostingSchema } from '../../config/structuredData.js'
import { SITE_URL, jobSeoFromJob } from '../../config/seoMeta.js'
import { isMongoObjectId, toUrlSlug } from './slugify.js'
import {
  applyHeadSeo,
  escapeHtml,
  htmlToPlainText,
  injectJsonData,
  injectJsonLd,
  injectRootHtml,
} from './headSeo.js'

const INITIAL_JOB_FIELDS = [
  'title',
  'department',
  'type',
  'location',
  'experience',
  'education',
  'openings',
  'shiftTiming',
  'isRemote',
  'featured',
  'isActive',
  'applyDeadline',
  'skills',
  'keyHighlights',
  'requirements',
  'perks',
  'benefits',
  'responsibilities',
  'qualifications',
  'jobDescription',
  'aboutRole',
  'salaryMin',
  'salaryMax',
  'salaryCurrency',
  'salaryPeriod',
  'createdAt',
  'datePosted',
  'updatedAt',
  'url',
]

const resolveJob = async (slug) => {
  let job = await findJobBySlug(slug)
  if (job) return job

  if (isMongoObjectId(slug)) {
    job = await findJobById(slug)
    if (job) return job
  }

  const jobs = await findAllJobs()
  return jobs.find((candidate) => (candidate.slug || toUrlSlug(candidate.title)) === slug) || null
}

export const buildActiveJobPageSeo = (job) => {
  if (!job || job.isActive === false || !String(job.title || '').trim()) return null

  const slug = job.slug || toUrlSlug(job.title) || String(job._id || '')
  if (!slug) return null

  const path = `/careers/${slug}`
  const initialJob = Object.fromEntries(
    INITIAL_JOB_FIELDS
      .filter((field) => job[field] !== undefined)
      .map((field) => [field, job[field]]),
  )
  initialJob._id = job._id ? String(job._id) : ''
  initialJob.slug = slug

  const seo = jobSeoFromJob({ ...job, slug })
  const schemaJob = {
    ...initialJob,
    jobDescription: htmlToPlainText(job.jobDescription),
    aboutRole: htmlToPlainText(job.aboutRole),
  }

  return {
    ...seo,
    path,
    canonicalUrl: `${SITE_URL}${path}`,
    robots: 'index, follow',
    schema: jobPostingSchema({ job: schemaJob, path }),
    initialJob,
  }
}

export const getActiveJobPageSeo = async (pathname) => {
  const match = String(pathname || '').match(/^\/careers\/([^/]+)\/?$/)
  if (!match) return null

  return buildActiveJobPageSeo(await resolveJob(match[1]))
}

const renderParagraphs = (value) =>
  htmlToPlainText(value)
    .split(/\n+/)
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join('')

const renderList = (title, value) => {
  const items = String(value || '')
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
  if (!items.length) return ''

  return `<section><h2>${escapeHtml(title)}</h2><ul>${items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')}</ul></section>`
}

export const applyJobPageSeo = (html, seo) => {
  const withSeo = applyHeadSeo(html, seo)
  const withSchema = injectJsonLd(withSeo, seo.schema)
  const withData = injectJsonData(withSchema, 'itcs-initial-job-data', seo.initialJob)
  const location = escapeHtml(seo.initialJob.location)
  const department = escapeHtml(seo.initialJob.department)
  const type = escapeHtml(seo.initialJob.type)
  const fallback = [
    '<main><article>',
    `<h1>${escapeHtml(seo.initialJob.title)}</h1>`,
    `<p>${[department, type, location].filter(Boolean).join(' · ')}</p>`,
    renderParagraphs(seo.initialJob.aboutRole),
    '<section><h2>Job Description</h2>',
    renderParagraphs(seo.initialJob.jobDescription),
    '</section>',
    renderList('Key Highlights', seo.initialJob.keyHighlights),
    renderList('Key Responsibilities', seo.initialJob.responsibilities),
    renderList('Requirements', seo.initialJob.requirements),
    renderList('Qualifications & Skills', seo.initialJob.qualifications),
    '</article></main>',
  ].join('')

  return injectRootHtml(withData, fallback)
}
