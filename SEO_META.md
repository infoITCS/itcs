# ITCS SEO Meta Titles & Descriptions

Reference for unique **meta titles** and **meta descriptions** on every public page of [itcs.com.pk](https://itcs.com.pk).

---

## How it works

| Piece | Path | Role |
|--------|------|------|
| Meta copy (source of truth) | `src/config/seoMeta.js` | All static titles & descriptions |
| Helmet wrapper | `src/Components/Common/PageSEO.jsx` | Sets `<title>`, description, canonical, Open Graph, Twitter |
| Static page prerendering | `scripts/prerender-static-pages.js` | Renders every static route into its own crawlable HTML during production builds |
| Dynamic page metadata and content | `src/Backend/utils/blogPageSeo.js`, `src/Backend/utils/tagPageSeo.js`, `src/Backend/utils/jobPageSeo.js`, `src/Backend/utils/headSeo.js` | Sends published post/tag/job metadata and crawlable page content in the initial HTML |
| Server routing | `src/Backend/server.js` | Plesk/Passenger serves prerendered pages and routes dynamic blog/tag/job URLs |
| App provider | `src/main.jsx` | Hydrates prerendered pages and mounts the client-only fallback |
| Default HTML fallback | `index.html` | Base title/description before React hydrates |

**To change any static page’s SEO copy:** edit only `src/config/seoMeta.js`. Page components read from `SEO_META` — you do not need to edit each page for text updates.

Production builds run `vite build`, `scripts/generate-sitemap.js`, then `scripts/prerender-static-pages.js`. Plesk/Passenger serves each generated route as initial HTML; `src/main.jsx` hydrates that same React page in the browser.

Each page also gets:

- `rel="canonical"`
- Open Graph (`og:title`, `og:description`, `og:url`, `og:image`)
- Twitter card tags
- `robots` (`index, follow` by default; `noindex` where noted)

---

## Static pages

| URL | Page | Meta title | Meta description |
|-----|------|------------|------------------|
| `/` | Home | ITCS Pakistan \| Enterprise IT, Cloud & Cybersecurity | ITCS helps Pakistan businesses modernize with cloud, cybersecurity, managed IT and enterprise networks. Talk to our team about your needs. |
| `/services` | Services hub | Enterprise IT Services in Pakistan \| ITCS | Explore ITCS cloud, cybersecurity, network, consulting and enterprise technology services for businesses in Pakistan. |
| `/cloud` | Cloud | Managed Cloud Services in Pakistan \| ITCS | Plan, migrate and manage Azure, AWS and Google Cloud environments with ITCS cloud specialists in Pakistan. Discuss your requirements. |
| `/cloud/design` | Cloud design | Cloud Architecture & Hybrid Design Services \| ITCS | Design secure, scalable hybrid and multi-cloud environments around your business needs, workloads and budget with ITCS. |
| `/cloud/migration` | Cloud migration | Zero-Downtime Cloud Migration Services in Pakistan \| ITCS | Plan and execute AWS, Azure and Google Cloud migrations with clear milestones, cutover planning and post-migration optimization from ITCS. |
| `/cloud/security` | Cloud security | Advanced Cloud Security Solutions & Threat Defense \| ITCS | Protect Azure, AWS and Google Cloud workloads with identity controls, encryption, compliance support and threat monitoring from ITCS. |
| `/cybersecurity` | Cybersecurity | Cybersecurity & 24/7 SOC Services in Pakistan \| ITCS | Explore ITCS security monitoring, endpoint protection, vulnerability assessments and incident response services for Pakistan businesses. |
| `/cybersecurity/assessment` | Security assessment | Cybersecurity Assessment & Pen Testing \| ITCS | Identify security weaknesses with vulnerability assessments, penetration testing and practical remediation guidance from ITCS. |
| `/consulting` | Consulting | IT Consulting & Digital Transformation \| ITCS | Plan technology roadmaps, infrastructure modernization and digital transformation with ITCS consultants in Pakistan. |
| `/enterprise-solutions` | Enterprise | Enterprise IT & Systems Integration \| ITCS | Connect and modernize enterprise systems, collaboration platforms and infrastructure with ITCS solutions for complex organizations. |
| `/it-services` | IT services | Managed IT Services & 24/7 Support \| ITCS | Get proactive IT monitoring, helpdesk support and infrastructure maintenance for your business from ITCS managed services teams. |
| `/network-solutions` | Network | Enterprise Network Solutions in Pakistan \| ITCS | Design, secure and support LAN, WAN, SD-WAN and wireless networks for businesses in Pakistan with ITCS. |
| `/network-solutions/design` | Network design | High-Availability Network Design \| ITCS | Plan scalable network architecture for offices, campuses and data centers with ITCS network design specialists. |
| `/network-solutions/security` | Network security | Network Security & Firewall Services \| ITCS | Protect network traffic with firewall deployment, segmentation, secure VPNs and intrusion prevention services from ITCS. |
| `/network-solutions/support` | Network support | 24/7 Managed Network Support \| ITCS | Keep business networks reliable with monitoring, troubleshooting and lifecycle support from ITCS managed network services. |
| `/web-development` | Web development | Custom Web Development & Modern Enterprise Web Apps \| ITCS | Build custom websites, enterprise portals and web applications with ITCS product, design and development teams. |
| `/ai` | AI | Enterprise AI & Microsoft Copilot Services \| ITCS | Plan and adopt Microsoft Copilot and enterprise AI with ITCS support for governance, deployment and team enablement in Pakistan. |
| `/mission-vision` | Vision & mission | Our Vision & Mission \| Empowering Digital Excellence \| ITCS | Learn about ITCS values and mission to help organizations in Pakistan and beyond use technology with confidence. |
| `/about-us` | About us | About ITCS \| Technology Partner in Pakistan | Meet ITCS, a Pakistan-based technology partner for cloud, cybersecurity, networking and digital transformation. |
| `/contact` | Contact | Contact ITCS \| Schedule a Free IT & Cloud Consultation | Contact ITCS in Karachi, Lahore or Islamabad about cloud, cybersecurity, IT support and enterprise technology services. |
| `/careers` | Careers | Technology Careers in Pakistan \| Join ITCS | Explore exciting career opportunities in cloud engineering, cybersecurity, sales, and software development at ITCS. Shape the future of technology with us. |
| `/apply` | Apply job | Apply for a Job at ITCS | Submit your application to join ITCS. Share your experience and resume for open technology and professional roles across our teams. |
| `/privacy-policy` | Privacy policy | Privacy Policy \| ITCS | Read the ITCS privacy policy to understand how we collect, use, and protect personal information when you use our website and services. |
| `/blog` | Blog index | ITCS Blog \| Insights on Cloud, Security & IT | Articles and insights from ITCS on cloud computing, cybersecurity, networking, digital transformation, and practical technology guidance for businesses. |
| `/microsoft` | Microsoft hub | Microsoft Solutions & Enterprise AI \| ITCS Certified Partner | Explore ITCS Microsoft services for Copilot, business process automation, security, Azure, Surface and enterprise AI in Pakistan. |
| `/microsoft/ai-workforce` | Microsoft AI workforce | Microsoft 365 Copilot & AI Workforce \| ITCS | Adopt Microsoft 365 Copilot with ITCS. AI Workforce solutions for secure productivity, Copilot Studio, and enterprise rollout across Pakistan. |
| `/microsoft/ai-business-process` | Microsoft AI business process | AI Business Process with Power Platform \| ITCS | Automate business processes with Microsoft Power Platform and Dynamics 365. ITCS delivers AI-powered workflows and apps for enterprises in Pakistan. |
| `/microsoft/security` | Microsoft security | Microsoft Security & Zero Trust \| ITCS | Deploy Microsoft Defender, Entra ID, Sentinel, and Purview with ITCS. Enterprise security and Zero Trust solutions for organizations in Pakistan. |
| `/microsoft/cloud-ai-platforms` | Microsoft cloud & AI | Azure Cloud & AI Platforms \| ITCS | Design and run Microsoft Azure Cloud & AI Platforms with ITCS — landing zones, Azure OpenAI, Fabric, and secure hybrid cloud for Pakistan enterprises. |
| `/microsoft/surface` | Microsoft Surface | Microsoft Surface for Business \| ITCS | Deploy Microsoft Surface devices with ITCS — Surface Laptop, Pro, Hub, and accessories with Autopilot, Intune, and Microsoft 365 readiness in Pakistan. |
| `/microsoft/enterprise-ai-services` | Enterprise AI services | Enterprise AI Services & Licensing \| ITCS | Enterprise AI licensing for Microsoft Copilot, Claude, ChatGPT and Cursor, plus Power BI, governance, automation and training from ITCS Pakistan. |
| *(404)* | Not found | Page Not Found \| ITCS | The page you requested could not be found. Return to the ITCS homepage to explore our IT services, blog, and company information. **(noindex)** |

---

## Dynamic pages

These titles/descriptions are generated at runtime.

| URL pattern | Type | Meta title pattern | Meta description pattern | Notes |
|-------------|------|--------------------|--------------------------|--------|
| `/{blog-slug}` | Blog post | CMS `metaTitle`, or `{Post Title} \| ITCS Insights` | CMS `metaDescription` / excerpt (max 160 chars), or auto fallback from title | Published posts return `index, follow`, a per-post canonical, and article metadata before React loads |
| `/careers/{job-slug}` | Job detail | `{Job Title} \| Careers at ITCS` | `Apply for {Job Title} [in {location}] at ITCS…` | Active jobs return server-rendered content, JobPosting schema, `index, follow`, and a canonical job URL |
| `/tag/{tag}` | Tag landing page | `{Tag} Articles, Guides & Insights \| ITCS Blog` | Concise technical overview of {Tag}, with an article count where available. | Every tag used by at least one published post is indexable and included in the sitemap. Empty/unknown tags return 404 + `noindex`. |
| `/author/{author}` | Author filter | `Articles by {Author} \| ITCS Expert Authors` | Read technical articles and strategic IT commentary by {Author}… | **noindex, nofollow** (thin listing) |
| `/blog/{legacyId}` | Removed legacy article URL | — | — | **410 Gone** — content removed, never in sitemap |

Published article, tag, and active job content is included in the server response before React loads; the same data is embedded for the React page to use on its initial render. Static public routes are prerendered at build time and then hydrated by React. Unknown blog slugs, job slugs, and empty tag archives continue to use the existing 404 handling.

### Blog CMS fields (admin)

When publishing a custom blog, fill:

- **Meta Title** (recommended 10–60 characters)
- **Meta Description** (recommended 50–160 characters)

These are applied on the public post page via `blogSeoFromArticle()` in `seoMeta.js`.

The dynamic `/sitemap.xml` includes every published post, active job and tag archive used by published content. It reflects newly published posts on the next sitemap request (cached for up to five minutes). Sitemap discovery and `index, follow` make a page eligible to be indexed; Google still decides when and whether to index it.

---

## Length guidelines

| Field | Ideal | Soft max |
|-------|--------|----------|
| Meta title | ≤ 60 characters | ≤ 70 |
| Meta description | 120–155 characters | ≤ 160 |

Google may truncate longer titles/descriptions in search results.

---

## Adding SEO to a new page

1. Add an entry to `SEO_META` in `src/config/seoMeta.js` (`path`, `title`, `description`).
2. In the page component:

```jsx
import PageSEO from "../Common/PageSEO";
import { SEO_META } from "../../config/seoMeta";

const seo = SEO_META.yourKey;

return (
  <>
    <PageSEO title={seo.title} description={seo.description} path={seo.path} />
    {/* page content */}
  </>
);
```

3. Update this README with the new URL row.

For `noindex` pages:

```jsx
<PageSEO title={...} description={...} path={...} noindex />
```

---

## Related SEO files

| File | Purpose |
|------|---------|
| `src/Backend/utils/sitemap.js` | Dynamic `/sitemap.xml` (static routes, published custom posts, live tags, active jobs) |
| `scripts/generate-sitemap.js` | Build-time `public/sitemap.xml` / `dist/sitemap.xml` generator |
| `scripts/prerender-static-pages.js` | Build-time React rendering for crawlable static route HTML |
| `public/robots.txt` | Crawler rules + sitemap URL |
| `src/config/seoMeta.js` | Titles, descriptions, helpers |
| `src/Components/Common/PageSEO.jsx` | Helmet / head tags |
| `src/Backend/utils/seoRouting.js` | Shared 200/404/410 status logic for the Plesk Express server |
| `docs/plesk-nginx-seo.conf` | nginx directives required for real 404 statuses in production |

---

## Site origin

Canonical and social URLs use:

```text
https://itcs.com.pk
```

Defined as `SITE_URL` in `src/config/seoMeta.js`.
