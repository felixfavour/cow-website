#!/usr/bin/env node
/**
 * Generates /public/llms.txt and /public/llms-full.txt for AI-friendly indexing.
 * See: https://llmstxt.org
 *
 * Run with: node scripts/generate-llms.js
 * Or via npm: npm run generate-llms
 */

import { readFileSync, writeFileSync, readdirSync } from "fs"
import { join, dirname } from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = join(__dirname, "..")

const BASE_URL = "https://cloudofworship.com"

/**
 * Strip HTML/Vue template tags and clean up whitespace to produce plain text.
 */
function stripHtml(html) {
  // Remove block-level tags (script/style) iteratively to handle malformed nesting
  let result = html
  let prev
  do {
    prev = result
    result = result
      .replace(/<script\b[^>]*>[\s\S]*?<\/script[^>]*>/gi, "")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style[^>]*>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "")
  } while (result !== prev)

  return result
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Extract plain text content from a Vue single-file component.
 */
function extractVuePageText(filePath) {
  const content = readFileSync(filePath, "utf-8")
  const templateMatch = content.match(/<template>([\s\S]*?)<\/template>/)
  if (!templateMatch) return ""
  return stripHtml(templateMatch[1])
}

/**
 * Parse YAML frontmatter and body from a markdown file.
 */
function parseMarkdown(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { frontmatter: {}, body: content }

  const frontmatter = {}
  match[1].split("\n").forEach((line) => {
    const kv = line.match(/^([\w-]+):\s*(.+)$/)
    if (kv) frontmatter[kv[1]] = kv[2].replace(/^["']|["']$/g, "")
  })

  return { frontmatter, body: match[2] }
}

/**
 * Drop the `:span{.as-h3}` size markers from the end of heading lines; they
 * style the page and mean nothing to a reader of the raw text.
 */
function stripAttributes(markdown) {
  return markdown.replace(/^(#{1,6} .*?)\s*:span\{[^}\n]*\}\s*$/gm, "$1")
}

/**
 * Read and parse all blog posts from content/blog/.
 */
function readBlogPosts() {
  const blogDir = join(ROOT, "content/blog")
  const files = readdirSync(blogDir)
    .filter((f) => f.endsWith(".md"))
    .sort()

  return files.map((file) => {
    const raw = readFileSync(join(blogDir, file), "utf-8")
    const { frontmatter, body } = parseMarkdown(raw)
    const slug = file.replace(".md", "")
    return {
      slug,
      title: frontmatter.title || slug,
      description: frontmatter.paragraph || "",
      url: `${BASE_URL}/blog/${slug}`,
      body,
    }
  })
}

/**
 * Read every published Help Center page from content/documentation/.
 * <category>/index.md → /docs/<category>, <category>/<slug>.md → /docs/<category>/<slug>
 * Categories come back in their `order`, each followed by its articles in order.
 */
function readDocsPages() {
  const docsDir = join(ROOT, "content/documentation")
  const byOrder = (a, b) => a.order - b.order || a.title.localeCompare(b.title)

  const categories = readdirSync(docsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const pages = readdirSync(join(docsDir, entry.name))
        .filter((f) => f.endsWith(".md"))
        .map((file) => {
          const raw = readFileSync(join(docsDir, entry.name, file), "utf-8")
          const { frontmatter, body } = parseMarkdown(raw)
          const slug = file.replace(".md", "")
          const isIndex = slug === "index"
          return {
            isIndex,
            draft: frontmatter.draft === "true",
            title: frontmatter.title || slug,
            description: frontmatter.description || "",
            order: Number(frontmatter.order ?? 999),
            url: `${BASE_URL}/docs/${entry.name}${isIndex ? "" : "/" + slug}`,
            body,
          }
        })
        .filter((page) => !page.draft)
      const index = pages.find((page) => page.isIndex)
      return {
        title: index?.title || entry.name,
        description: index?.description || "",
        order: index?.order ?? 999,
        url: `${BASE_URL}/docs/${entry.name}`,
        body: index?.body || "",
        articles: pages.filter((page) => !page.isIndex).sort(byOrder),
      }
    })
    .sort(byOrder)

  return categories
}

/**
 * Static definitions for Vue page routes.
 * Add a new entry here whenever you add a new public page.
 */
const PAGE_DEFINITIONS = [
  {
    url: `${BASE_URL}/`,
    title: "Home",
    description:
      "Run your church media smoothly, without the heavy setup. Cloud of Worship is a free browser-based presentation software to display song lyrics, scriptures, videos and fully customizable slides for your growing church.",
    file: "app/pages/index.vue",
  },
  {
    url: `${BASE_URL}/pricing`,
    title: "Pricing",
    description:
      "Cloud of Worship is free to use. A Starter plan is available at no cost; a Teams plan is available for $24.99/month or $249.99/year for advanced collaboration features.",
    file: "app/pages/pricing.vue",
  },
  {
    url: `${BASE_URL}/features/browser-ready`,
    title: "Browser-Ready Feature",
    description:
      "No downloads or installations required. Cloud of Worship runs directly in your web browser on Mac, Windows, Linux, iOS, and Android.",
    file: "app/pages/features/browser-ready.vue",
  },
  {
    url: `${BASE_URL}/features/team-workflow`,
    title: "Team Workflow Feature",
    description:
      "Work together with your media team in real-time, no matter where you are.",
    file: "app/pages/features/team-workflow.vue",
  },
  {
    url: `${BASE_URL}/features/offline-first`,
    title: "Offline-First Feature",
    description:
      "Full offline functionality after initial setup, ensuring reliable services even without an internet connection.",
    file: "app/pages/features/offline-first.vue",
  },
  {
    url: `${BASE_URL}/features/bible-verses`,
    title: "Bible & Scripture Feature",
    description:
      "Project Bible verses in seconds by typing a reference. Multiple translations including Spanish, Igbo, Yoruba and Hausa, full-text Bible search, all stored offline.",
    file: "app/pages/features/bible-verses.vue",
  },
  {
    url: `${BASE_URL}/features/song-lyrics`,
    title: "Song Lyrics & Hymns Feature",
    description:
      "Project song lyrics and hymns. Over 3,000 hymns offline, a shared library of 17,000+ songs on the Teams plan, and jump to any verse or chorus mid song.",
    file: "app/pages/features/song-lyrics.vue",
  },
  {
    url: `${BASE_URL}/features/live-projection`,
    title: "Live Projection Feature",
    description:
      "Dual screen output where controls stay on the operator window, phone and tablet remote control, and an output window OBS can capture for livestream.",
    file: "app/pages/features/live-projection.vue",
  },
  {
    url: `${BASE_URL}/features/live-transcription`,
    title: "Live Transcription Feature",
    description:
      "Transcribes the sermon live and suggests the Bible passage when the preacher names a reference, for the operator to send to screen with one click.",
    file: "app/pages/features/live-transcription.vue",
  },
  {
    url: `${BASE_URL}/features/slide-templates`,
    title: "Slide Templates Feature",
    description:
      "Designed slides for sermon titles, scripture, songs, giving and announcements, with colour themes and templates your church can save. Part of the Teams plan.",
    file: "app/pages/features/slide-templates.vue",
  },
  {
    url: `${BASE_URL}/features/stage-display`,
    title: "Stage Display Feature",
    description:
      "A confidence monitor for the band and preacher with the current verse, the next one, a timer and the clock, on a monitor, TV, tablet or phone. Part of the Teams plan.",
    file: "app/pages/features/stage-display.vue",
  },
  {
    url: `${BASE_URL}/features/phone-remote`,
    title: "Phone Remote Feature",
    description:
      "Build a service from a phone browser on any plan, and control the projector's slides from it on the Teams plan.",
    file: "app/pages/features/phone-remote.vue",
  },
  {
    url: `${BASE_URL}/features/live-streaming`,
    title: "Live Streaming Feature",
    description:
      "Stream slides, cameras and sound straight to YouTube, Facebook or any RTMP server from the Windows desktop app, with no other software. In beta, a paid feature.",
    file: "app/pages/features/live-streaming.vue",
  },
  {
    url: `${BASE_URL}/features/cameras`,
    title: "Cameras & Slide Pairs Feature",
    description:
      "Put a webcam or capture card on the projector, on its own or beside lyrics and scripture. Slide pairs are part of the Teams plan.",
    file: "app/pages/features/cameras.vue",
  },
  {
    url: `${BASE_URL}/features/obs-vmix`,
    title: "OBS & vMix Feature",
    description:
      "Add live lyrics and scripture to OBS or vMix with one browser source link. 10 free sessions a month, unlimited on the Teams plan.",
    file: "app/pages/features/obs-vmix.vue",
  },
  {
    url: `${BASE_URL}/features/ndi-output`,
    title: "NDI Output Feature",
    description:
      "Send the live screen over the local network to OBS, vMix, TriCaster or any NDI receiver. Free on the Windows desktop app.",
    file: "app/pages/features/ndi-output.vue",
  },
  {
    url: `${BASE_URL}/features/church-cloud`,
    title: "Church Cloud Feature",
    description:
      "A church's uploads, past sermons, storage and media team in one place. 500 MB free, 10 GB on Teams.",
    file: "app/pages/features/church-cloud.vue",
  },
  {
    url: `${BASE_URL}/contact`,
    title: "Contact",
    description:
      "Get in touch with Cloud of Worship via WhatsApp community, feature requests, feedback, or email.",
    file: "app/pages/contact.vue",
  },
  {
    url: `${BASE_URL}/changelog`,
    title: "Changelog",
    description:
      "Version history and release notes for the Cloud of Worship app.",
    file: "app/pages/changelog.vue",
  },
  {
    url: `${BASE_URL}/roadmap`,
    title: "Roadmap",
    description:
      "What is being built now in Cloud of Worship, what is next and what has shipped.",
    file: "app/pages/roadmap.vue",
  },
  {
    url: `${BASE_URL}/wall-of-love`,
    title: "Wall of Love",
    description:
      "Testimonials and success stories from churches using Cloud of Worship.",
    file: "app/pages/wall-of-love.vue",
  },
  {
    url: `${BASE_URL}/open-source`,
    title: "Open Source",
    description:
      "Cloud of Worship is open source under AGPLv3. Why the code is public, what the license allows, and the Ends of The Earth Initiative.",
    file: "app/pages/open-source.vue",
  },
]

/**
 * Format a single blog post as a markdown list item.
 */
function formatBlogEntry(post) {
  return `- [${post.title}](${post.url})${post.description ? ": " + post.description : ""}`
}

/**
 * Build the content of llms.txt (index/summary file).
 */
function buildLlmsTxt(blogPosts, docsCategories) {
  const blogLines = blogPosts.map(formatBlogEntry).join("\n")
  const docsLines = docsCategories
    .map(
      (cat) =>
        `### ${cat.title}\n\n` +
        [cat, ...cat.articles].map((page) => `- [${page.title}](${page.url}): ${page.description}`).join("\n")
    )
    .join("\n\n")

  return `# Cloud of Worship

> Cloud of Worship is a free, browser-based worship presentation software built for growing churches. It enables church media teams to display song lyrics, Bible scriptures, videos, and fully customizable slides without any installation. The platform works across all major operating systems and devices, and functions fully offline after initial setup.

## Main Content

- [Home](${BASE_URL}/): Overview of Cloud of Worship — a free, browser-based church media tool serving 2,000+ churches worldwide.
- [Pricing](${BASE_URL}/pricing): Free Starter plan and Teams plan ($24.99/month or $249.99/year) with a full feature comparison.
- [Browser-Ready](${BASE_URL}/features/browser-ready): Run Cloud of Worship directly in your web browser — no downloads or installations needed on any platform.
- [Team Workflow](${BASE_URL}/features/team-workflow): Real-time collaboration tools for church media teams working across multiple devices.
- [Offline-First](${BASE_URL}/features/offline-first): Full offline functionality after initial setup, ensuring reliable service even without an internet connection.
- [Bible & Scripture](${BASE_URL}/features/bible-verses): Type a reference and project the verse in seconds, with multiple translations and full-text Bible search stored offline.
- [Song Lyrics & Hymns](${BASE_URL}/features/song-lyrics): Over 3,000 hymns offline, 17,000+ shared songs, and jump to any verse or chorus while a song is live.
- [Live Projection](${BASE_URL}/features/live-projection): Dual screen output, phone remote control, and an output window OBS can capture for livestream.
- [Live Transcription](${BASE_URL}/features/live-transcription): Transcribes the sermon live and suggests the Bible passage the moment the preacher names it.
- [Slide Templates](${BASE_URL}/features/slide-templates): Designed slides for sermon titles, scripture, songs, giving and announcements, with colour themes and templates your church can save. Part of the Teams plan.
- [Stage Display](${BASE_URL}/features/stage-display): A confidence monitor for the band and preacher with the current verse, the next one, a timer and the clock, on a monitor, TV, tablet or phone. Part of the Teams plan.
- [Phone Remote](${BASE_URL}/features/phone-remote): Build a service from a phone browser on any plan, and control the projector's slides from it on the Teams plan.
- [Live Streaming](${BASE_URL}/features/live-streaming): Stream slides, cameras and sound straight to YouTube, Facebook or any RTMP server from the Windows desktop app, with no other software. In beta, a paid feature.
- [Cameras & Slide Pairs](${BASE_URL}/features/cameras): Put a webcam or capture card on the projector, on its own or beside lyrics and scripture. Slide pairs are part of the Teams plan.
- [OBS & vMix](${BASE_URL}/features/obs-vmix): Add live lyrics and scripture to OBS or vMix with one browser source link. 10 free sessions a month, unlimited on the Teams plan.
- [NDI Output](${BASE_URL}/features/ndi-output): Send the live screen over the local network to OBS, vMix, TriCaster or any NDI receiver. Free on the Windows desktop app.
- [Church Cloud](${BASE_URL}/features/church-cloud): A church's uploads, past sermons, storage and media team in one place. 500 MB free, 10 GB on Teams.
- [Help Center](${BASE_URL}/docs): Step-by-step guides for every feature, from creating an account to multi-screen setups, livestreams and troubleshooting.

## Help Center

${docsLines}

## Optional

- [Blog](${BASE_URL}/blog): Guides, tutorials, comparisons, and updates for church media teams.
- [Changelog](${BASE_URL}/changelog): Release notes and version history for the Cloud of Worship app.
- [Roadmap](${BASE_URL}/roadmap): What is being built now in Cloud of Worship, what is next and what has shipped.
- [Wall of Love](${BASE_URL}/wall-of-love): Testimonials and stories from churches using Cloud of Worship.
- [Open Source](${BASE_URL}/open-source): Why Cloud of Worship's code is public, and what the AGPLv3 license allows.
- [Contact](${BASE_URL}/contact): Reach the team via WhatsApp community, feature requests, feedback, or email.

## Blog Posts

${blogLines}
`
}

/**
 * Build the content of llms-full.txt (consolidated full-text file).
 */
function buildLlmsFullTxt(pageDefs, blogPosts, docsCategories) {
  const sections = []

  // Primary pages
  for (const page of pageDefs) {
    const filePath = join(ROOT, page.file)
    const pageText = extractVuePageText(filePath)
    sections.push(
      `# ${page.title}\n\nURL: ${page.url}\n\n${page.description}\n\n${pageText}`
    )
  }

  // Help Center: each category's intro, then its articles in order
  for (const cat of docsCategories) {
    sections.push(
      `# Help Center: ${cat.title}\n\nURL: ${cat.url}\n\n${cat.description}\n\n${cat.body.trim()}`.trim()
    )
    for (const article of cat.articles) {
      sections.push(
        `## Help Center: ${article.title}\n\nURL: ${article.url}\n\n${article.description}\n\n${article.body.trim()}`
      )
    }
  }

  // Blog index
  const blogIndex = blogPosts.map(formatBlogEntry).join("\n")
  sections.push(
    `# Blog\n\nURL: ${BASE_URL}/blog\n\nGuides, tutorials, comparisons, and updates for church media teams.\n\n${blogIndex}`
  )

  // Individual blog post content
  for (const post of blogPosts) {
    sections.push(
      `## Blog: ${post.title}\n\nURL: ${post.url}\n\n${stripAttributes(post.body.trim())}`
    )
  }

  return sections.join("\n\n---\n\n")
}

// ── Main ──────────────────────────────────────────────────────────────────────

const blogPosts = readBlogPosts()
const docsCategories = readDocsPages()

const llmsTxt = buildLlmsTxt(blogPosts, docsCategories)
writeFileSync(join(ROOT, "public/llms.txt"), llmsTxt, "utf-8")
console.log("✓ Generated public/llms.txt")

const llmsFullTxt = buildLlmsFullTxt(PAGE_DEFINITIONS, blogPosts, docsCategories)
writeFileSync(join(ROOT, "public/llms-full.txt"), llmsFullTxt, "utf-8")
console.log("✓ Generated public/llms-full.txt")
