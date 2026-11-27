import { Helmet } from "react-helmet-async";
import { SITE_URL } from "../../config/seoMeta";
import { siteSchema, breadcrumbSchema, serviceSchema } from "../../config/structuredData";
import { buildCrumbs } from "../../config/breadcrumbs";

const SERVICE_PATHS = [
  "/services",
  "/cloud",
  "/cloud/design",
  "/cloud/migration",
  "/cloud/security",
  "/cybersecurity",
  "/cybersecurity/assessment",
  "/consulting",
  "/enterprise-solutions",
  "/it-services",
  "/network-solutions",
  "/network-solutions/design",
  "/network-solutions/security",
  "/network-solutions/support",
  "/web-development",
  "/ai",
];

/**
 * Sets unique document title + meta description (and social tags) per page.
 *
 * `schema` is an optional Schema.org object; it is emitted as JSON-LD next to
 * the site-wide Organization/WebSite graph. Breadcrumbs are derived from the
 * path automatically, so deep pages get BreadcrumbList markup for free.
 */
const PageSEO = ({
  title,
  description,
  path = "",
  noindex = false,
  image,
  type = "website",
  schema,
  breadcrumbName,
  withBreadcrumbs = true,
}) => {
  const fullTitle = title?.includes("ITCS") ? title : `${title} | ITCS`;
  const cleanPath = String(path || "")
    .split(/[?#]/)[0]
    .replace(/\/+$/, "");
  const isTagPage = cleanPath.startsWith("/tag/");
  const canonical = isTagPage
    ? `${SITE_URL}${cleanPath}/`
    : `${SITE_URL}${cleanPath.startsWith("/") ? cleanPath : cleanPath ? `/${cleanPath}` : "/"}`;
  const indexRobots = isTagPage
    ? "index, follow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  // Fall back to the site logo rather than the 32px favicon so link previews
  // are not a blurry square.
  const ogImage = image || `${SITE_URL}/apple-touch-icon.png`;
  const crumbs = withBreadcrumbs && path && path !== "/" ? buildCrumbs(path, { lastName: breadcrumbName }) : null;

  // Auto-generate service schema for service routes if not explicitly provided
  const activeSchema =
    schema ||
    (SERVICE_PATHS.some((sp) => path === sp || path.startsWith(`${sp}/`))
      ? serviceSchema({ name: fullTitle, description: description || fullTitle, path })
      : null);

  return (
    <Helmet>
      <title data-rh="true">{fullTitle}</title>
      {description && <meta data-rh="true" name="description" content={description} />}
      <link data-rh="true" rel="canonical" href={canonical} />
      <meta
        data-rh="true"
        name="robots"
        content={
          noindex
            ? "noindex, nofollow"
            : indexRobots
        }
      />
      <meta
        data-rh="true"
        name="googlebot"
        content={
          noindex
            ? "noindex, nofollow"
            : indexRobots
        }
      />
      <meta data-rh="true" property="og:type" content={type} />
      <meta data-rh="true" property="og:site_name" content="ITCS" />
      <meta data-rh="true" property="og:locale" content="en_PK" />
      <meta data-rh="true" property="og:title" content={fullTitle} />
      {description && <meta data-rh="true" property="og:description" content={description} />}
      <meta data-rh="true" property="og:url" content={canonical} />
      <meta data-rh="true" property="og:image" content={ogImage} />
      <meta data-rh="true" property="og:image:alt" content={fullTitle} />
      <meta data-rh="true" name="twitter:card" content="summary_large_image" />
      <meta data-rh="true" name="twitter:title" content={fullTitle} />
      {description && <meta data-rh="true" name="twitter:description" content={description} />}
      <meta data-rh="true" name="twitter:image" content={ogImage} />
      <script type="application/ld+json">{JSON.stringify(siteSchema())}</script>
      {activeSchema && <script type="application/ld+json">{JSON.stringify(activeSchema)}</script>}
      {crumbs && <script type="application/ld+json">{JSON.stringify(breadcrumbSchema(crumbs))}</script>}
    </Helmet>
  );
};

export default PageSEO;
