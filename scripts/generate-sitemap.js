#!/usr/bin/env node
/**
 * Generates /public/sitemap.xml from static page routes and blog posts.
 * Blog post lastmod dates are read from their frontmatter `updated` or `created` fields.
 *
 * Run with: node scripts/generate-sitemap.js
 * Or via npm: npm run generate-sitemap
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = join(__dirname, '..')

const BASE_URL = 'https://cloudofworship.com'

/**
 * Parse YAML frontmatter fields from a markdown file.
 */
function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}

  const frontmatter = {}
  match[1].split('\n').forEach((line) => {
    const kv = line.match(/^([\w-]+):\s*(.+)$/)
    if (kv) frontmatter[kv[1]] = kv[2].replace(/^["']|["']$/g, '')
  })
  return frontmatter
}

/**
 * Convert a human-readable date string (e.g. "December 26, 2025 12:00 PM")
 * to a YYYY-MM-DD string. Falls back to today's date if parsing fails.
 */
function toISODate(dateStr) {
  if (!dateStr) return new Date().toISOString().split('T')[0]
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0]
  return d.toISOString().split('T')[0]
}

/**
 * Read and parse all blog posts from content/blog/.
 */
function readBlogPosts() {
  const blogDir = join(ROOT, 'content/blog')
  const files = readdirSync(blogDir)
    .filter((f) => f.endsWith('.md'))
    .sort()

  return files.map((file) => {
    const raw = readFileSync(join(blogDir, file), 'utf-8')
    const frontmatter = parseFrontmatter(raw)
    const slug = file.replace('.md', '')
    const lastmod = toISODate(frontmatter.updated || frontmatter.created)
    return { slug, lastmod }
  })
}

/**
 * Read all Help Center pages from content/documentation/.
 * <category>/index.md → /docs/<category>, <category>/<slug>.md → /docs/<category>/<slug>
 */
function readDocsPages() {
  const docsDir = join(ROOT, 'content/documentation')
  const pages = []
  for (const category of readdirSync(docsDir, { withFileTypes: true })) {
    if (!category.isDirectory()) continue
    const files = readdirSync(join(docsDir, category.name)).filter((f) => f.endsWith('.md')).sort()
    const categoryPages = []
    for (const file of files) {
      const raw = readFileSync(join(docsDir, category.name, file), 'utf-8')
      const frontmatter = parseFrontmatter(raw)
      if (frontmatter.draft === 'true') continue
      const slug = file.replace('.md', '')
      const isIndex = slug === 'index'
      const path = isIndex ? `/docs/${category.name}` : `/docs/${category.name}/${slug}`
      categoryPages.push({ path, isIndex, lastUpdated: frontmatter.lastUpdated })
    }
    // A category page lists its articles, so it changes when its newest article
    // does. Using today's date on every build would make lastmod meaningless.
    const newestArticle = categoryPages
      .filter((page) => !page.isIndex && page.lastUpdated)
      .map((page) => toISODate(page.lastUpdated))
      .sort()
      .pop()
    for (const page of categoryPages) {
      const date = page.lastUpdated || (page.isIndex ? newestArticle : undefined)
      pages.push({ path: page.path, lastmod: toISODate(date) })
    }
  }
  return pages
}

/**
 * Static page route definitions.
 * Add a new entry here whenever you add a new public page.
 */
const STATIC_PAGES = [
  { path: '/', changefreq: 'weekly' },
  { path: '/pricing', changefreq: 'weekly' },
  { path: '/gift', changefreq: 'monthly' },
  { path: '/changelog', changefreq: 'weekly' },
  { path: '/roadmap', changefreq: 'weekly' },
  { path: '/wall-of-love', changefreq: 'weekly' },
  { path: '/download', changefreq: 'monthly' },
  { path: '/switch', changefreq: 'weekly' },
  { path: '/contact', changefreq: 'weekly' },
  { path: '/pillar', changefreq: 'weekly' },
  { path: '/open-source', changefreq: 'monthly' },
  { path: '/privacy-policy', changefreq: 'monthly' },
  { path: '/terms-of-service', changefreq: 'monthly' },
  { path: '/content-licenses', changefreq: 'monthly' },
  { path: '/features/browser-ready', changefreq: 'weekly' },
  { path: '/features/offline-first', changefreq: 'weekly' },
  { path: '/features/team-workflow', changefreq: 'weekly' },
  { path: '/features/bible-verses', changefreq: 'weekly' },
  { path: '/features/song-lyrics', changefreq: 'weekly' },
  { path: '/features/live-projection', changefreq: 'weekly' },
  { path: '/features/live-transcription', changefreq: 'weekly' },
  { path: '/features/slide-templates', changefreq: 'weekly' },
  { path: '/features/stage-display', changefreq: 'weekly' },
  { path: '/features/phone-remote', changefreq: 'weekly' },
  { path: '/features/live-streaming', changefreq: 'weekly' },
  { path: '/features/cameras', changefreq: 'weekly' },
  { path: '/features/obs-vmix', changefreq: 'weekly' },
  { path: '/features/ndi-output', changefreq: 'weekly' },
  { path: '/features/church-cloud', changefreq: 'weekly' },
]

/**
 * Escape special XML characters in a URL string.
 */
function xmlEscape(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Build the sitemap XML string.
 */
function buildSitemap(blogPosts, docsPages) {
  const today = new Date().toISOString().split('T')[0]

  // No lastmod for static pages: we don't track when each was last edited, and
  // stamping today's date on every build teaches Google to ignore lastmod for
  // the whole sitemap, including the accurate blog and docs dates.
  const staticEntries = STATIC_PAGES.map(
    ({ path, changefreq }) =>
      `  <url>\n    <loc>${xmlEscape(BASE_URL + path)}</loc>\n    <changefreq>${changefreq}</changefreq>\n  </url>`,
  ).join('\n')

  const blogLastmod = blogPosts.map((post) => post.lastmod).sort().pop() || today
  const blogIndexEntry = `  <url>\n    <loc>${xmlEscape(BASE_URL + '/blog')}</loc>\n    <changefreq>weekly</changefreq>\n    <lastmod>${blogLastmod}</lastmod>\n  </url>`

  const docsLastmod = docsPages.map((page) => page.lastmod).sort().pop() || today
  const docsIndexEntry = `  <url>\n    <loc>${xmlEscape(BASE_URL + '/docs')}</loc>\n    <changefreq>weekly</changefreq>\n    <lastmod>${docsLastmod}</lastmod>\n  </url>`

  const docsEntries = docsPages
    .map(
      ({ path, lastmod }) =>
        `  <url>\n    <loc>${xmlEscape(BASE_URL + path)}</loc>\n    <changefreq>monthly</changefreq>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join('\n')

  const blogEntries = blogPosts
    .map(
      ({ slug, lastmod }) =>
        `  <url>\n    <loc>${xmlEscape(BASE_URL + '/blog/' + slug)}</loc>\n    <changefreq>weekly</changefreq>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join('\n')

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n` +
    `        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n` +
    `        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n` +
    staticEntries +
    '\n' +
    blogIndexEntry +
    '\n' +
    blogEntries +
    '\n' +
    docsIndexEntry +
    '\n' +
    docsEntries +
    '\n</urlset>\n'
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────

const blogPosts = readBlogPosts()
const docsPages = readDocsPages()
const sitemap = buildSitemap(blogPosts, docsPages)
writeFileSync(join(ROOT, 'public/sitemap.xml'), sitemap, 'utf-8')
console.log(`✓ Generated public/sitemap.xml (${blogPosts.length} blog posts, ${docsPages.length} help pages)`)
