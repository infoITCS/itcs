import { formatSalary, hasSalary } from "../utils/jobFormat.js";

/** Canonical site origin used for OG / canonical URLs */
export const SITE_URL = "https://itcs.com.pk";

/**
 * Social-preview images must be absolute URLs — Facebook, X and LinkedIn all
 * ignore relative paths and data: URIs. CMS image fields come back as
 * "/uploads/..." (or a legacy data: URI), so normalise them here.
 */
export const toAbsoluteUrl = (value) => {
  if (!value || typeof value !== "string") return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("data:")) return null; // not usable as an og:image
  return `${SITE_URL}${value.startsWith("/") ? value : `/${value}`}`;
};

/**
 * Unique Meta Title + Meta Description for every public page.
 * Titles stay under ~60 chars where practical; descriptions ~120–160 chars.
 * PageSEO appends " | ITCS" only when the title does not already contain "ITCS".
 */
export const SEO_META = {
  home: {
    path: "/",
    title: "ITCS Pakistan | Enterprise IT, Cloud & Cybersecurity",
    description:
      "ITCS helps Pakistan businesses modernize with cloud, cybersecurity, managed IT and enterprise networks. Talk to our team about your needs.",
  },
  services: {
    path: "/services",
    title: "Enterprise IT Services in Pakistan | ITCS",
    description:
      "Explore ITCS cloud, cybersecurity, network, consulting and enterprise technology services for businesses in Pakistan.",
  },
  cloud: {
    path: "/cloud",
    title: "Managed Cloud Services in Pakistan | ITCS",
    description:
      "Plan, migrate and manage Azure, AWS and Google Cloud environments with ITCS cloud specialists in Pakistan. Discuss your requirements.",
  },
  cloudDesign: {
    path: "/cloud/design",
    title: "Cloud Architecture & Hybrid Design Services | ITCS",
    description:
      "Design secure, scalable hybrid and multi-cloud environments around your business needs, workloads and budget with ITCS.",
  },
  cloudMigration: {
    path: "/cloud/migration",
    title: "Zero-Downtime Cloud Migration Services in Pakistan | ITCS",
    description:
      "Plan and execute AWS, Azure and Google Cloud migrations with clear milestones, cutover planning and post-migration optimization from ITCS.",
  },
  cloudSecurity: {
    path: "/cloud/security",
    title: "Advanced Cloud Security Solutions & Threat Defense | ITCS",
    description:
      "Protect Azure, AWS and Google Cloud workloads with identity controls, encryption, compliance support and threat monitoring from ITCS.",
  },
  cybersecurity: {
    path: "/cybersecurity",
    title: "Cybersecurity & 24/7 SOC Services in Pakistan | ITCS",
    description:
      "Explore ITCS security monitoring, endpoint protection, vulnerability assessments and incident response services for Pakistan businesses.",
  },
  securityAssessment: {
    path: "/cybersecurity/assessment",
    title: "Cybersecurity Assessment & Pen Testing | ITCS",
    description:
      "Identify security weaknesses with vulnerability assessments, penetration testing and practical remediation guidance from ITCS.",
  },
  consulting: {
    path: "/consulting",
    title: "IT Consulting & Digital Transformation | ITCS",
    description:
      "Plan technology roadmaps, infrastructure modernization and digital transformation with ITCS consultants in Pakistan.",
  },
  enterprise: {
    path: "/enterprise-solutions",
    title: "Enterprise IT & Systems Integration | ITCS",
    description:
      "Connect and modernize enterprise systems, collaboration platforms and infrastructure with ITCS solutions for complex organizations.",
  },
  itServices: {
    path: "/it-services",
    title: "Managed IT Services & 24/7 Support | ITCS",
    description:
      "Get proactive IT monitoring, helpdesk support and infrastructure maintenance for your business from ITCS managed services teams.",
  },
  network: {
    path: "/network-solutions",
    title: "Enterprise Network Solutions in Pakistan | ITCS",
    description:
      "Design, secure and support LAN, WAN, SD-WAN and wireless networks for businesses in Pakistan with ITCS.",
  },
  networkDesign: {
    path: "/network-solutions/design",
    title: "High-Availability Network Design | ITCS",
    description:
      "Plan scalable network architecture for offices, campuses and data centers with ITCS network design specialists.",
  },
  networkSecurity: {
    path: "/network-solutions/security",
    title: "Network Security & Firewall Services | ITCS",
    description:
      "Protect network traffic with firewall deployment, segmentation, secure VPNs and intrusion prevention services from ITCS.",
  },
  networkSupport: {
    path: "/network-solutions/support",
    title: "24/7 Managed Network Support | ITCS",
    description:
      "Keep business networks reliable with monitoring, troubleshooting and lifecycle support from ITCS managed network services.",
  },
  webDevelopment: {
    path: "/web-development",
    title: "Custom Web Development & Modern Enterprise Web Apps | ITCS",
    description:
      "Build custom websites, enterprise portals and web applications with ITCS product, design and development teams.",
  },
  ai: {
    path: "/ai",
    title: "Enterprise AI & Microsoft Copilot Services | ITCS",
    description:
      "Plan and adopt Microsoft Copilot and enterprise AI with ITCS support for governance, deployment and team enablement in Pakistan.",
  },
  missionVision: {
    path: "/mission-vision",
    title: "Our Vision & Mission | Empowering Digital Excellence | ITCS",
    description:
      "Learn about ITCS values and mission to help organizations in Pakistan and beyond use technology with confidence.",
  },
  about: {
    path: "/about-us",
    title: "About ITCS | Technology Partner in Pakistan",
    description:
      "Meet ITCS, a Pakistan-based technology partner for cloud, cybersecurity, networking and digital transformation.",
  },
  contact: {
    path: "/contact",
    title: "Contact ITCS | Schedule a Free IT & Cloud Consultation",
    description:
      "Contact ITCS in Karachi, Lahore or Islamabad about cloud, cybersecurity, IT support and enterprise technology services.",
  },
  careers: {
    path: "/careers",
    title: "Technology Careers in Pakistan | Join ITCS",
    description:
      "Explore exciting career opportunities in cloud engineering, cybersecurity, sales, and software development at ITCS. Shape the future of technology with us.",
  },
  apply: {
    path: "/apply",
    title: "Apply for a Job at ITCS",
    description:
      "Submit your application to join ITCS. Share your experience and resume for open technology and professional roles across our teams.",
  },
  privacy: {
    path: "/privacy-policy",
    title: "Privacy Policy | ITCS",
    description:
      "Read the ITCS privacy policy to understand how we collect, use, and protect personal information when you use our website and services.",
  },
  blog: {
    path: "/blog",
    title: "ITCS Blog | Insights on Cloud, Security & IT",
    description:
      "Articles and insights from ITCS on cloud computing, cybersecurity, networking, digital transformation, and practical technology guidance for businesses.",
  },
  microsoftHub: {
    path: "/microsoft",
    title: "Microsoft Solutions & Enterprise AI | ITCS Certified Partner",
    description:
      "Explore ITCS Microsoft services for Copilot, business process automation, security, Azure, Surface and enterprise AI in Pakistan.",
  },
  microsoftAiWorkforce: {
    path: "/microsoft/ai-workforce",
    title: "Microsoft 365 Copilot & AI Workforce | ITCS",
    description:
      "Adopt Microsoft 365 Copilot with ITCS. AI Workforce solutions for secure productivity, Copilot Studio, and enterprise rollout across Pakistan.",
  },
  microsoftAiBusinessProcess: {
    path: "/microsoft/ai-business-process",
    title: "AI Business Process with Power Platform | ITCS",
    description:
      "Automate business processes with Microsoft Power Platform and Dynamics 365. ITCS delivers AI-powered workflows and apps for enterprises in Pakistan.",
  },
  microsoftSecurity: {
    path: "/microsoft/security",
    title: "Microsoft Security & Zero Trust | ITCS",
    description:
      "Deploy Microsoft Defender, Entra ID, Sentinel, and Purview with ITCS. Enterprise security and Zero Trust solutions for organizations in Pakistan.",
  },
  microsoftCloudAiPlatforms: {
    path: "/microsoft/cloud-ai-platforms",
    title: "Azure Cloud & AI Platforms | ITCS",
    description:
      "Design and run Microsoft Azure Cloud & AI Platforms with ITCS — landing zones, Azure OpenAI, Fabric, and secure hybrid cloud for Pakistan enterprises.",
  },
  microsoftSurface: {
    path: "/microsoft/surface",
    title: "Microsoft Surface for Business | ITCS",
    description:
      "Deploy Microsoft Surface devices with ITCS — Surface Laptop, Pro, Hub, and accessories with Autopilot, Intune, and Microsoft 365 readiness in Pakistan.",
  },
  enterpriseAiServices: {
    path: "/microsoft/enterprise-ai-services",
    title: "Enterprise AI Services & Licensing | ITCS",
    description:
      "Enterprise AI licensing for Microsoft Copilot, Claude, ChatGPT and Cursor, plus Power BI, governance, automation and training from ITCS Pakistan.",
  },
  notFound: {
    path: "",
    title: "Page Not Found | ITCS",
    description:
      "The page you requested could not be found. Return to the ITCS homepage to explore our IT services, blog, and company information.",
    noindex: true,
  },
};

const stripHtml = (html) =>
  String(html || "")
    .replace(/<[^>]*>?/gm, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Build meta for a published blog post (CMS fields preferred with high-CTR fallback). */
export const blogSeoFromArticle = (article, path = "") => {
  const rawTitle = article?.metaTitle || article?.title;
  const title = rawTitle
    ? rawTitle.includes("ITCS") ? rawTitle : `${rawTitle} | ITCS Insights`
    : "Technology Insights & Engineering Articles | ITCS";

  const rawDesc =
    article?.metaDescription ||
    article?.description ||
    article?.excerpt ||
    (article?.title
      ? `Discover actionable strategies, technical architecture, and best practices in “${article.title}” from enterprise specialists at ITCS.`
      : SEO_META.blog.description);

  const cleanDesc = stripHtml(rawDesc);
  const truncatedDesc =
    cleanDesc.length > 158
      ? `${cleanDesc.slice(0, 155).trim()}...`
      : cleanDesc;

  return {
    title,
    description: truncatedDesc,
    path,
    image: toAbsoluteUrl(article?.cover_image || article?.social_image || article?.ogImage),
  };
};

/** Build meta for a job detail page. */
export const jobSeoFromJob = (job) => {
  const title = job?.title
    ? `${job.title} | Careers at ITCS`
    : SEO_META.careers.title;
  const location = job?.location ? ` in ${job.location}` : "";
  const salary = hasSalary(job) ? ` Salary: ${formatSalary(job)}.` : "";
  const description = job?.title
    ? `Apply for ${job.title}${location} at ITCS. View responsibilities, requirements, and apply online to join our technology team.${salary}`
    : SEO_META.careers.description;
  return {
    title,
    description: description.slice(0, 160),
    path: job ? `/careers/${job.slug || job._id}` : "/careers",
  };
};

/** Meta for tag / author filtered blog views. */
const toTitleCase = (str) =>
  String(str || "")
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

export const blogFilterSeo = ({ tag, tagLabel, authorSlug, authorLabel, postCount }) => {
  if (tag) {
    const rawLabel = tagLabel || tag.replace(/-/g, " ");
    const pretty = toTitleCase(rawLabel);
    const count = Number.isFinite(postCount) && postCount > 0
      ? ` Browse ${postCount} ${postCount === 1 ? "article" : "articles"} written by ITCS engineers.`
      : "";
    const rawDescription =
      `Explore practical tutorials and technical insights on ${pretty} from ITCS authors.${count}`;
    return {
      title: `${pretty} Articles, Guides & Insights | ITCS Blog`,
      description:
        rawDescription.length > 160
          ? `${rawDescription.slice(0, 157).trimEnd()}...`
          : rawDescription,
      path: `/tag/${tag}/`,
      noindex: false,
    };
  }
  if (authorSlug) {
    const label = authorLabel || authorSlug.replace(/-/g, " ");
    return {
      title: `Articles by ${label} | ITCS Expert Authors`,
      description: `Read technical articles and strategic IT commentary by ${label} on cloud architecture, cybersecurity, and digital infrastructure at ITCS.`,
      path: `/author/${authorSlug}`,
      // Author archives are thin listing pages and must not compete with the
      // articles themselves in the search results.
      noindex: true,
    };
  }
  return SEO_META.blog;
};
