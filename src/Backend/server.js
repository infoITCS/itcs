import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import { existsSync, mkdirSync, readFileSync } from 'fs'
import { fileURLToPath, pathToFileURL } from 'url'
import authRoutes from './routes/authRoutes.js'
import jobRoutes from './routes/jobRoutes.js'
import blogRoutes from './routes/blogRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import jobsRoutes from './routes/jobs.js'
import uploadRoutes from './routes/uploadRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import diagRoutes from './routes/diagRoutes.js'
import {
  setDb,
  isReady,
} from './models/dbHelpers.js'
import { assertJwtSecretStrength } from './utils/validation.js'
import {
  buildSitemapXml,
  getSiteOrigin,
  STATIC_SITEMAP_PATHS,
} from './utils/sitemap.js'
import {
  NOINDEX_HEADER,
  getFrontendStatus,
  isMediaPath,
} from './utils/seoRouting.js'
import { applyTagArchiveSeo, getTagArchiveSeo } from './utils/tagPageSeo.js'
import { applyPublishedBlogPageSeo, getPublishedBlogPageSeo } from './utils/blogPageSeo.js'
import { applyJobPageSeo, getActiveJobPageSeo } from './utils/jobPageSeo.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../../.env') })
dotenv.config()

assertJwtSecretStrength()

if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI not set. Create .env file with MONGO_URI=mongodb+srv://...')
}

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : process.env.NODE_ENV === 'production'
    ? ['https://itcs.com.pk', 'https://www.itcs.com.pk']
    : ['http://localhost:5173', 'http://localhost:5000']

const app = express()
app.set('trust proxy', 1)

// Canonical Host & HTTPS Enforcer (301)
app.use((req, res, next) => {
  const host = (req.headers.host || '').toLowerCase()
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || '').toLowerCase()
  const isLocal = host.includes('localhost') || host.includes('127.0.0.1')

  if (!isLocal && process.env.NODE_ENV === 'production') {
    const isCanonicalHost = host === 'itcs.com.pk'
    const isHttps = proto === 'https'

    if (!isCanonicalHost || !isHttps) {
      const canonicalUrl = `https://itcs.com.pk${req.originalUrl}`
      return res.redirect(301, canonicalUrl)
    }
  }
  next()
})

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups')
  next()
})

// Blog listing payloads are large JSON (hundreds of KB). Without this they go
// out uncompressed, which dominated the home page's transfer size.
//
// `compression` is loaded defensively: if the backend dependencies have not
// been installed yet (for example on a fresh deploy) the API must still start
// and simply serve uncompressed responses, rather than crash on boot.
try {
  const { default: compression } = await import('compression')
  app.use(
    compression({
      threshold: 1024,
      filter: (req, res) => {
        const type = res.getHeader('Content-Type') || ''
        if (/^text\/|application\/(json|javascript|xml|rss\+xml)/.test(type)) return true
        return compression.filter(req, res)
      },
    })
  )
} catch (err) {
  console.warn(
    '[server] "compression" package unavailable - responses will not be gzipped. Run: npm install --prefix src/Backend'
  )
}

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', allowedOrigins[0] || '*')
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  next()
})

// Long blogs often include base64 cover images; keep under MongoDB's 16MB doc limit
app.use(express.json({ limit: '15mb' }))
app.use(express.urlencoded({ extended: true, limit: '15mb' }))

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    database: isReady() ? 'connected' : 'disconnected',
    mongoState: mongoose.connection.readyState,
    environment: process.env.NODE_ENV || 'development',
  })
})

const uploadsPath = path.join(__dirname, 'uploads')
if (!existsSync(uploadsPath)) {
  mkdirSync(uploadsPath, { recursive: true })
}
app.use('/uploads', express.static(uploadsPath, {
  setHeaders(res) {
    // Uploaded media are assets, not pages. The header keeps them out of the
    // index while still allowing crawlers to fetch the image for blog previews.
    res.setHeader('X-Robots-Tag', NOINDEX_HEADER)
  },
}))

app.use('/api', (req, res, next) => {
  if (!isReady()) {
    return res.status(503).json({
      error: 'Database not connected yet. Try again in a few seconds.',
      mongoState: mongoose.connection.readyState,
    })
  }
  next()
})

app.use('/api/auth', authRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/blogs', blogRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/jobsAdd', jobsRoutes)
app.use('/api/custom-blogs', blogRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/contact', contactRoutes)
app.use('/diag', diagRoutes)

// Dynamic sitemap (static pages + published blogs). Must be before express.static
// so it is not overridden by the built public/sitemap.xml in dist/.
const sendSitemap = async (req, res) => {
  try {
    const xml = await buildSitemapXml(getSiteOrigin(req))
    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    res.status(200).send(xml)
  } catch (error) {
    console.error('Sitemap generation error:', error)
    res.status(500).json({ error: 'Failed to generate sitemap' })
  }
}
app.get('/sitemap.xml', sendSitemap)
app.get('/api/sitemap.xml', sendSitemap)
app.get('/index.html', (req, res) => res.redirect(301, '/'))
app.get('/home', (req, res) => res.redirect(301, '/'))

app.get('/robots.txt', (req, res) => {
  const robotsPath = existsSync(path.join(distPath, 'robots.txt'))
    ? path.join(distPath, 'robots.txt')
    : path.join(__dirname, '../../public/robots.txt')
  
  if (existsSync(robotsPath)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=3600')
    return res.sendFile(robotsPath)
  }
  
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.send(`User-agent: *\nAllow: /\nAllow: /assets/\nAllow: /uploads/\nAllow: /api/sitemap.xml\nDisallow: /api/\nDisallow: /admin\nDisallow: /admin/\nDisallow: /login\nDisallow: /signup\nDisallow: /forgot-password\nDisallow: /reset-password\nDisallow: /uploads/resumes/\nDisallow: /*?q=\nDisallow: /*?sort=\nDisallow: /*?range=\nDisallow: /*&sort=\nDisallow: /*&range=\n\nSitemap: https://itcs.com.pk/sitemap.xml\n`)
})

const distPath = path.join(__dirname, '../../dist')
const indexHtmlPath = path.join(distPath, 'index.html')
const staticPagePaths = new Set(STATIC_SITEMAP_PATHS.map(({ path: routePath }) => routePath))

if (existsSync(distPath)) {
  app.use(
    express.static(distPath, {
      index: false,
      setHeaders(res, filePath) {
        if (filePath.endsWith(`${path.sep}index.html`) || filePath.endsWith('/index.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
          return
        }

        if (filePath.includes(`${path.sep}assets${path.sep}`) || filePath.includes('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        }
      },
    }),
  )
}

// A missing image/PDF must return 404, never the SPA shell with a 200 status.
app.use((req, res, next) => {
  if (!isMediaPath(req.path)) return next()
  res.setHeader('X-Robots-Tag', NOINDEX_HEADER)
  res.status(404).json({ error: 'Media not found' })
})

if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    })
    .then(() => {
      const db = mongoose.connection.client.db('ITCSwebsite')
      setDb(db)
      console.log('✅ MongoDB Connected —', db.databaseName)
    })
    .catch((err) => {
      console.error('❌ MongoDB Connection Error:', err.message)
    })
} else {
  console.error('❌ MONGO_URI not set — API routes that need the database will return 503')
}

app.use((err, req, res, next) => {
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'CORS policy blocked this request.' })
  }

  if (err.type === 'entity.too.large' || err.status === 413) {
    return res.status(413).json({
      message: 'Blog is too large. Please use a smaller image or reduce content length.',
    })
  }

  console.error('Unhandled error:', err)
  res.status(500).json({ error: 'Internal server error', message: err.message })
})

app.get('/custom-blog/:slug', (req, res) => {
  res.redirect(301, `/${encodeURIComponent(req.params.slug)}`)
})

app.get('/blog/:slug', (req, res, next) => {
  if (/^\d+$/.test(req.params.slug)) {
    return next()
  }

  res.redirect(301, `/${encodeURIComponent(req.params.slug)}`)
})

const serviceRedirects = {
  '/services/cloud': '/cloud',
  '/services/cloud/design': '/cloud/design',
  '/services/cloud/migration': '/cloud/migration',
  '/services/cloud/security': '/cloud/security',
  '/services/cyber-security': '/cybersecurity',
  '/services/cyber-security/assessment': '/cybersecurity/assessment',
  '/cyber-security': '/cybersecurity',
  '/cyber-security/assessment': '/cybersecurity/assessment',
  '/services/consulting': '/consulting',
  '/services/enterprise-solutions': '/enterprise-solutions',
  '/services/it-services': '/it-services',
  '/services/network-solutions': '/network-solutions',
  '/services/network-solutions/design': '/network-solutions/design',
  '/services/network-solutions/security': '/network-solutions/security',
  '/services/network-solutions/support': '/network-solutions/support',
  '/services/web-development': '/web-development',
}

Object.entries(serviceRedirects).forEach(([from, to]) => {
  app.get(from, (req, res) => {
    res.redirect(301, to)
  })
})

app.get('*', async (req, res) => {
  if (req.path.startsWith('/api/')) {
    res.setHeader('X-Robots-Tag', NOINDEX_HEADER)
    return res.status(404).json({ error: 'API route not found' })
  }

  if (!existsSync(indexHtmlPath)) {
    return res.status(503).send(
      'Frontend build missing. Run "npm run build" on the server, then restart the app.',
    )
  }

  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
  try {
    const normalizedPath = req.path.replace(/\/+$/, '') || '/'
    if (staticPagePaths.has(normalizedPath)) {
      const prerenderedPath =
        normalizedPath === '/'
          ? indexHtmlPath
          : path.join(distPath, normalizedPath.slice(1), 'index.html')
      if (existsSync(prerenderedPath)) {
        return res.status(200).sendFile(prerenderedPath)
      }
      console.error(`[server] Prerendered HTML is missing for ${normalizedPath}; serving the SPA fallback.`)
      return res.status(200).sendFile(indexHtmlPath)
    }

    const jobSeo = await getActiveJobPageSeo(req.path)
    const tagSeo = jobSeo ? null : await getTagArchiveSeo(req.path)
    const blogSeo = jobSeo || tagSeo ? null : await getPublishedBlogPageSeo(req.path)
    const status = jobSeo || tagSeo || blogSeo ? 200 : await getFrontendStatus(req.path)
    if (status !== 200) res.setHeader('X-Robots-Tag', NOINDEX_HEADER)
    if (jobSeo) {
      if (req.path.replace(/\/+$/, '') !== jobSeo.path) {
        return res.redirect(301, jobSeo.path)
      }
      res.setHeader('X-Robots-Tag', 'index, follow')
      return res
        .status(200)
        .type('html')
        .send(applyJobPageSeo(readFileSync(indexHtmlPath, 'utf8'), jobSeo))
    }
    if (tagSeo) {
      res.setHeader('X-Robots-Tag', 'index, follow')
      return res
        .status(200)
        .type('html')
        .send(applyTagArchiveSeo(readFileSync(indexHtmlPath, 'utf8'), tagSeo))
    }
    if (blogSeo) {
      res.setHeader('X-Robots-Tag', 'index, follow')
      return res
        .status(200)
        .type('html')
        .send(applyPublishedBlogPageSeo(readFileSync(indexHtmlPath, 'utf8'), blogSeo))
    }
    res.status(status).sendFile(indexHtmlPath)
  } catch (err) {
    console.error('Dynamic page rendering failed:', err)
    // Database unavailable: never answer a dynamic URL with a 200 SPA shell.
    res.setHeader('X-Robots-Tag', NOINDEX_HEADER)
    res.status(503).send('Service temporarily unavailable')
  }
})

const isDirectRun = () => {
  if (!process.argv[1]) return false
  return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
}

if (isDirectRun()) {
  const PORT = process.env.PORT || 5000
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`ITCS server listening on http://0.0.0.0:${PORT}`)
  })

  // A raw EADDRINUSE stack trace is confusing when the server is already up.
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `\n  Port ${PORT} is already in use — the ITCS backend is probably still running.\n` +
          `  Find it with:  netstat -ano | findstr :${PORT}\n` +
          `  Stop it with:  taskkill /PID <pid> /F\n`
      )
      process.exit(1)
    }
    throw err
  })
}

export default app
