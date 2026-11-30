const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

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
