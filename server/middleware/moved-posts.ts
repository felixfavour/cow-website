/**
 * Blog posts that were renamed or removed, sent to the post that covers the
 * same ground with a 301. Google and other sites still link to these, and a 404
 * throws those visitors (and the ranking) away. Add a line here whenever a post
 * in content/blog is renamed or deleted.
 */
const MOVED: Record<string, string> = {
  "5-common-mistakes-church-media-teams-make-and-how-to-fix-them": "5-common-church-media-mistakes-that-distract-worship-and-how-to-fix-them",
  "proclaim-vs-cloud-of-worship-which-one-is-better-for-your-church-team": "proclaim-vs-cloud-of-worship-which-one-is-better-for-your-church-team-copy",
  "propresenter-vs-cloud-of-worship-which-one-fits-your-church-better-copy": "propresenter-vs-cloud-of-worship-which-one-fits-your-church-better",
  "the-silent-struggle:-what-church-media-teams-wish-pastors-knew-but-rarely-say": "the-silent-struggle-what-church-media-teams-wish-pastors-knew-but-rarely-say",
  "church-presentation-software-vs-powerpoint-what-works-better-for-worship-services": "why-churches-are-moving-beyond-powerpoint-to-dedicated-presentation-software",
  "how-to-display-bible-verses-on-a-projector-in-church-copy": "how-to-display-bible-verses-on-a-projector-in-church",
  "how-churches-can-reduce-software-licensing-costs-with-cloud-based-worship-tools-copy": "how-churches-can-reduce-software-licensing-costs-with-cloud-based-worship-tools",
  "how-our-church-reduced-software-licensing-costs-this-month": "how-churches-can-reduce-software-licensing-costs-with-cloud-based-worship-tools"
}

export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (!url.pathname.startsWith("/blog/")) return
  let slug = url.pathname.slice(6).replace(/\/$/, "")
  try {
    slug = decodeURIComponent(slug)
  } catch {
    return
  }
  const to = Object.hasOwn(MOVED, slug) ? MOVED[slug] : undefined
  if (to) return sendRedirect(event, `/blog/${to}${url.search}`, 301)
})
