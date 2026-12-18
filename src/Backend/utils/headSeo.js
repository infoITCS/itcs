export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

export const htmlToPlainText = (value) => {
  const decodeNumericEntity = (match, hex, decimal) => {
    const codePoint = Number.parseInt(hex || decimal, hex ? 16 : 10)
    return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : match
  }

  return String(value ?? '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|iframe|object|svg|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<br\b[^>]*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|h[1-6]|tr|blockquote|section|article)>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;|&#xA0;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]{1,6});|&#([0-9]{1,7});/gi, decodeNumericEntity)
    .replace(/[ \t]+/g, ' ')
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export const injectJsonData = (html, id, value) => {
  const encoded = JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
  const script = `<script type="application/json" id="${id}">${encoded}</script>`
  const output = html.replace(/<\/head>/i, `${script}\n</head>`)

  if (output === html) {
    throw new Error('Cannot add SEO page data: document head was not found.')
  }
  return output
}

export const injectJsonLd = (html, value) => {
  const encoded = JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
  const script = `<script type="application/ld+json" data-rh="true">${encoded}</script>`
  const output = html.replace(/<\/head>/i, `${script}\n</head>`)

  if (output === html) {
    throw new Error('Cannot add structured data: document head was not found.')
  }
  return output
}

export const injectRootHtml = (html, content) => {
  const root = html.match(/<div\b(?=[^>]*\bid=["']root["'])[^>]*>\s*<\/div>/i)
  if (!root) {
    throw new Error('Cannot add SEO page content: empty #root container was not found.')
  }

  return html.replace(root[0], root[0].replace(/>\s*<\/div>$/i, `>${content}</div>`))
}

const replaceHeadTag = (html, pattern, replacement) => {
  let replaced = false
  const output = html.replace(pattern, () => {
    if (replaced) return ''
    replaced = true
    return replacement
  })
  if (replaced) return output
  return html.replace(/<\/head>/i, `${replacement}\n</head>`)
}

export const applyHeadSeo = (html, {
  title,
  description,
  canonicalUrl,
  image,
  type = 'website',
  robots = 'index, follow',
}) => {
  let output = replaceHeadTag(
    html,
    /<title\b[^>]*>[\s\S]*?<\/title>/gi,
    `<title data-rh="true">${escapeHtml(title)}</title>`,
  )

  const updateMeta = (name, content) => {
    output = replaceHeadTag(
      output,
      new RegExp(`<meta\\b(?=[^>]*\\bname=["']${name}["'])[^>]*>`, 'gi'),
      `<meta data-rh="true" name="${name}" content="${escapeHtml(content)}" />`,
    )
  }
  const updateProperty = (property, content) => {
    output = replaceHeadTag(
      output,
      new RegExp(`<meta\\b(?=[^>]*\\bproperty=["']${property}["'])[^>]*>`, 'gi'),
      `<meta data-rh="true" property="${property}" content="${escapeHtml(content)}" />`,
    )
  }

  const socialImage = image || 'https://itcs.com.pk/apple-touch-icon.png'
  updateMeta('description', description)
  updateMeta('robots', robots)
  updateMeta('googlebot', robots)
  updateMeta('twitter:card', 'summary_large_image')
  updateMeta('twitter:title', title)
  updateMeta('twitter:description', description)
  updateMeta('twitter:image', socialImage)
  updateProperty('og:type', type)
  updateProperty('og:site_name', 'ITCS')
  updateProperty('og:locale', 'en_PK')
  updateProperty('og:title', title)
  updateProperty('og:description', description)
  updateProperty('og:url', canonicalUrl)
  updateProperty('og:image', socialImage)
  updateProperty('og:image:alt', title)

  output = replaceHeadTag(
    output,
    /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi,
    `<link data-rh="true" rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  )

  return output
}
