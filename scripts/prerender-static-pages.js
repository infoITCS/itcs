import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { PassThrough } from 'node:stream'
import React, { StrictMode } from 'react'
import { renderToPipeableStream } from 'react-dom/server'
import { HelmetProvider } from 'react-helmet-async'
import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'
import { STATIC_SITEMAP_PATHS } from '../src/Backend/utils/sitemap.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distPath = path.join(root, 'dist')
const templatePath = path.join(distPath, 'index.html')
const manifestPath = path.join(distPath, '.vite', 'manifest.json')
const require = createRequire(import.meta.url)

const toVitePath = (filePath) =>
  `/${path.relative(root, filePath).replace(/\\/g, '/')}`

const routerDomEsm = require.resolve('react-router-dom').replace(/\.js$/i, '.mjs')
const routerEsm = require.resolve('react-router').replace(/\.js$/i, '.mjs')

const renderApp = (App, StaticRouter, location) =>
  new Promise((resolve, reject) => {
    const helmetContext = {}
    const output = new PassThrough()
    const chunks = []
    const errors = []
    let stream
    let timeout

    output.on('data', (chunk) => chunks.push(chunk))
    output.on('error', reject)
    output.on('end', () => {
      clearTimeout(timeout)
      if (errors.length) {
        reject(new Error(`SSR failed for ${location}: ${errors.map((e) => e.message).join('; ')}`))
        return
      }
      resolve({
        body: Buffer.concat(chunks).toString('utf8'),
        helmet: helmetContext.helmet,
      })
    })

    const app = React.createElement(
      StrictMode,
      null,
      React.createElement(
        HelmetProvider,
        { context: helmetContext },
        React.createElement(StaticRouter, { location }, React.createElement(App)),
      ),
    )

    stream = renderToPipeableStream(app, {
      onAllReady() {
        stream.pipe(output)
      },
      onShellError(error) {
        clearTimeout(timeout)
        reject(error)
      },
      onError(error) {
        errors.push(error)
      },
    })

    timeout = setTimeout(() => {
      stream.abort()
      reject(new Error(`SSR timed out for ${location}`))
    }, 20000)
  })

const replaceReactHelmetTags = (template, helmet) => {
  const headTags = [
    helmet.title.toString(),
    helmet.meta.toString(),
    helmet.link.toString(),
    helmet.script.toString(),
    helmet.style.toString(),
  ]
    .filter(Boolean)
    .join('\n')
    .replace(/(?:\sdata-rh="true"){2,}/g, ' data-rh="true"')

  const cleanedTemplate = template
    .replace(/<title\b[^>]*data-rh="true"[^>]*>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b[^>]*data-rh="true"[^>]*\/?>/gi, '')
    .replace(/<link\b[^>]*data-rh="true"[^>]*\/?>/gi, '')
    .replace(/<script\b[^>]*data-rh="true"[^>]*>[\s\S]*?<\/script>/gi, '')

  return cleanedTemplate.replace(/<\/head>/i, `${headTags}\n</head>`)
}

const rewriteAssetUrls = (html, manifest) => {
  let output = html
  for (const [source, entry] of Object.entries(manifest)) {
    if (!source.startsWith('src/assets/') || !entry.file) continue
    const devUrl = `/src/${source.slice('src/'.length)}`
    output = output.replaceAll(devUrl, `/${entry.file}`)
  }

  const unresolved = [...new Set(output.match(/\/src\/assets\/[^"'`\s)]+/g) || [])]
  for (const devUrl of unresolved) {
    const sourcePath = path.resolve(root, `.${devUrl}`)
    const assetsPath = path.resolve(root, 'src', 'assets')
    if (!sourcePath.startsWith(`${assetsPath}${path.sep}`)) {
      throw new Error(`SSR output contains an invalid asset path: ${devUrl}`)
    }

    const asset = fs.readFileSync(sourcePath)
    if (asset.length > 4096) {
      throw new Error(`SSR asset is missing from the Vite manifest: ${devUrl}`)
    }

    const mimeTypes = {
      '.avif': 'image/avif',
      '.gif': 'image/gif',
      '.jpeg': 'image/jpeg',
      '.jpg': 'image/jpeg',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.webp': 'image/webp',
    }
    const mimeType = mimeTypes[path.extname(sourcePath).toLowerCase()]
    if (!mimeType) {
      throw new Error(`SSR asset has an unsupported inline type: ${devUrl}`)
    }

    output = output.replaceAll(devUrl, `data:${mimeType};base64,${asset.toString('base64')}`)
  }

  return output
}

const renderTemplate = (template, body, helmet, manifest, location) => {
  let html = replaceReactHelmetTags(template, helmet)
  const rootPattern = /<div\b(?=[^>]*\bid=["']root["'])[^>]*>\s*<\/div>/i
  if (!rootPattern.test(html)) {
    throw new Error(`Production HTML has no empty #root element for ${location}`)
  }
  html = html.replace(rootPattern, `<div id="root" data-prerendered="react">${body}</div>`)
  return rewriteAssetUrls(html, manifest)
}

async function main() {
  if (!fs.existsSync(templatePath) || !fs.existsSync(manifestPath)) {
    throw new Error('Production HTML or Vite manifest is missing; run the Vite build first.')
  }
  if (!fs.existsSync(routerDomEsm) || !fs.existsSync(routerEsm)) {
    throw new Error('React Router ESM entry points could not be resolved for prerendering.')
  }

  const template = fs.readFileSync(templatePath, 'utf8')
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  const vite = await createServer({
    root,
    appType: 'custom',
    server: { middlewareMode: true, watch: null },
    optimizeDeps: { noDiscovery: true, entries: [] },
    resolve: {
      alias: [
        { find: 'react-router-dom', replacement: routerDomEsm },
        { find: 'react-router', replacement: routerEsm },
      ],
    },
  })

  try {
    const [{ default: App }, { StaticRouter }] = await Promise.all([
      vite.ssrLoadModule('/src/App.jsx'),
      vite.ssrLoadModule(toVitePath(routerEsm)),
    ])

    let renderedCount = 0
    for (const { path: routePath } of STATIC_SITEMAP_PATHS) {
      const { body, helmet } = await renderApp(App, StaticRouter, routePath)
      if (!helmet?.title || !helmet?.meta || !helmet?.link) {
        throw new Error(`SSR did not produce required SEO tags for ${routePath}`)
      }

      const html = renderTemplate(template, body, helmet, manifest, routePath)
      const outputPath =
        routePath === '/'
          ? templatePath
          : path.join(distPath, routePath.slice(1), 'index.html')
      fs.mkdirSync(path.dirname(outputPath), { recursive: true })
      fs.writeFileSync(outputPath, html, 'utf8')
      renderedCount += 1
    }

    console.log(`Prerendered ${renderedCount} static routes.`)
  } finally {
    await vite.close()
  }
}

main().catch((error) => {
  console.error('Static page prerendering failed:', error)
  process.exitCode = 1
})
