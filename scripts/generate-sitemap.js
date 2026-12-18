import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { fileURLToPath } from 'url';
import { toUrlSlug } from '../src/utils/slugify.js';
import { applyTagArchiveSeo, buildTagArchiveSeo } from '../src/Backend/utils/tagPageSeo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://itcs.com.pk';
const API_BASE = 'https://itcs.com.pk/api';

const STATIC_PATHS = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/services', changefreq: 'weekly', priority: '0.9' },
  { path: '/cloud', changefreq: 'weekly', priority: '0.9' },
  { path: '/cloud/design', changefreq: 'monthly', priority: '0.8' },
  { path: '/cloud/migration', changefreq: 'monthly', priority: '0.8' },
  { path: '/cloud/security', changefreq: 'monthly', priority: '0.8' },
  { path: '/cybersecurity', changefreq: 'weekly', priority: '0.9' },
  { path: '/cybersecurity/assessment', changefreq: 'monthly', priority: '0.8' },
  { path: '/consulting', changefreq: 'monthly', priority: '0.8' },
  { path: '/enterprise-solutions', changefreq: 'monthly', priority: '0.8' },
  { path: '/it-services', changefreq: 'monthly', priority: '0.8' },
  { path: '/network-solutions', changefreq: 'monthly', priority: '0.8' },
  { path: '/network-solutions/design', changefreq: 'monthly', priority: '0.7' },
  { path: '/network-solutions/security', changefreq: 'monthly', priority: '0.7' },
  { path: '/network-solutions/support', changefreq: 'monthly', priority: '0.7' },
  { path: '/web-development', changefreq: 'monthly', priority: '0.8' },
  { path: '/ai', changefreq: 'weekly', priority: '0.9' },
  { path: '/chatgpt-promo-30off', changefreq: 'weekly', priority: '0.8' },
  { path: '/microsoft', changefreq: 'weekly', priority: '0.9' },
  { path: '/microsoft/ai-workforce', changefreq: 'weekly', priority: '0.9' },
  { path: '/microsoft/ai-business-process', changefreq: 'weekly', priority: '0.9' },
  { path: '/microsoft/security', changefreq: 'weekly', priority: '0.9' },
  { path: '/microsoft/cloud-ai-platforms', changefreq: 'weekly', priority: '0.9' },
  { path: '/microsoft/surface', changefreq: 'weekly', priority: '0.9' },
  { path: '/microsoft/enterprise-ai-services', changefreq: 'weekly', priority: '0.9' },
  { path: '/mission-vision', changefreq: 'monthly', priority: '0.7' },
  { path: '/about-us', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  { path: '/careers', changefreq: 'weekly', priority: '0.7' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/blog', changefreq: 'daily', priority: '0.8' },
];

const xmlEscape = (str) =>
  String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const toDateOnly = (val) => {
  if (!val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};

async function generate() {
  console.log('Generating sitemap...');

  const entries = new Map();

  STATIC_PATHS.forEach((p) => {
    entries.set(p.path, {
      loc: `${BASE_URL}${p.path === '/' ? '/' : p.path}`,
    });
  });

  // Fetch blogs
  const res = await axios.get(`${API_BASE}/custom-blogs/published`, { timeout: 15000 });
  const blogs = Array.isArray(res.data) ? res.data : [];
  console.log(`Fetched ${blogs.length} published blogs from API.`);
  blogs.forEach((b) => {
    if (!b?.slug) return;
    const cleanSlug = String(b.slug).replace(/^\/+/, '');
    const path = `/${cleanSlug}`;
    entries.set(path, {
      loc: `${BASE_URL}${path}`,
      lastmod: toDateOnly(b.updatedAt || b.publishDate || b.createdAt),
    });
  });

  // Only tags attached to a published post are indexable.
  const tagDates = new Map();
  blogs.forEach((b) => {
    if (!Array.isArray(b.tags)) return;
    const lastmod = toDateOnly(b.updatedAt || b.publishDate || b.createdAt);
    const seenSlugs = new Set();
    b.tags.forEach((tag) => {
      const tagSlug = toUrlSlug(tag);
      if (!tagSlug || seenSlugs.has(tagSlug)) return;
      seenSlugs.add(tagSlug);
      if (!tagDates.has(tagSlug) || (lastmod && lastmod > tagDates.get(tagSlug))) {
        tagDates.set(tagSlug, lastmod || null);
      }
    });
  });

  const tagArchives = buildTagArchiveSeo(blogs);
  console.log(`Extracted ${tagArchives.size} unique tags from blogs.`);
  const distPath = path.join(__dirname, '../dist');
  const distIndexPath = path.join(distPath, 'index.html');
  if (!fs.existsSync(distIndexPath)) {
    throw new Error('The production index.html is missing; run the Vite build first.');
  }
  const indexTemplate = fs.readFileSync(distIndexPath, 'utf8');

  tagArchives.forEach((seo, tagSlug) => {
    const tagPath = `/tag/${tagSlug}/`;
    const tagDir = path.join(distPath, 'tag', tagSlug);
    fs.mkdirSync(tagDir, { recursive: true });
    fs.writeFileSync(
      path.join(tagDir, 'index.html'),
      applyTagArchiveSeo(indexTemplate, seo),
      'utf8',
    );
    entries.set(tagPath, {
      loc: `${BASE_URL}${tagPath}`,
      lastmod: tagDates.get(tagSlug) || null,
    });
  });

  // Fetch jobs
  try {
    const res = await axios.get(`${API_BASE}/jobsAdd`, { timeout: 15000 });
    const jobs = Array.isArray(res.data) ? res.data : [];
    console.log(`Fetched ${jobs.length} jobs from API.`);
    jobs.forEach((j) => {
      if (j?.isActive === false) return;
      const slug = j?.slug || toUrlSlug(j?.title);
      if (!slug) return;
      const cleanSlug = String(slug).replace(/^\/+/, '');
      const path = `/careers/${cleanSlug}`;
      entries.set(path, {
        loc: `${BASE_URL}${path}`,
        lastmod: toDateOnly(j.updatedAt || j.createdAt),
      });
    });
  } catch (err) {
    console.warn('Could not fetch jobs from live API:', err.message);
  }

  const isExcludedPath = (p) =>
    /^\/(uploads|media|attachments|wp-content|admin|api)(\/|$)/i.test(p) ||
    /[?#]/.test(p) ||
    /\.[a-z0-9]{2,8}$/i.test(p);

  const urlElements = Array.from(entries.entries())
    .filter(([p]) => !isExcludedPath(p))
    .map(([, e]) => {
      const lines = ['  <url>', `    <loc>${xmlEscape(e.loc)}</loc>`];
      if (e.lastmod) lines.push(`    <lastmod>${xmlEscape(e.lastmod)}</lastmod>`);
      lines.push('  </url>');
      return lines.join('\n');
    });

  const xmlContent = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlElements.join('\n'),
    '</urlset>\n',
  ].join('\n');

  const publicSitemapPath = path.join(__dirname, '../public/sitemap.xml');
  fs.writeFileSync(publicSitemapPath, xmlContent, 'utf8');
  console.log(`Successfully written ${urlElements.length} URLs to ${publicSitemapPath}`);

  // Also if dist exists, update dist/sitemap.xml
  const distSitemapPath = path.join(__dirname, '../dist/sitemap.xml');
  if (fs.existsSync(path.join(__dirname, '../dist'))) {
    fs.writeFileSync(distSitemapPath, xmlContent, 'utf8');
    console.log(`Successfully written ${urlElements.length} URLs to ${distSitemapPath}`);
  }

}

generate().catch((err) => {
  console.error('Sitemap generation failed:', err.message);
  process.exitCode = 1;
});
