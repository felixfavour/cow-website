/**
 * Social card manifest — the single source of truth for every generated OG image.
 *
 * The PNGs are generated LOCALLY and committed to public/images/og/. Nothing is
 * rendered on the server at request time. After editing this file (or the card
 * template at app/components/OgImage/Default.takumi.vue), regenerate with:
 *
 *   yarn og:generate
 *
 * ...and commit the changed images alongside the code change.
 */
export interface OgCard {
  /** Output filename, without extension, under public/images/og/. */
  file: string
  eyebrow?: string
  accent?: string
  title: string
  subtitle?: string
  /** Hand-made artwork committed as-is: og:generate leaves the file alone. */
  static?: boolean
}

export const OG_CARDS = {
  // Designed by hand ("Prepare Once, Use Everywhere" over the hero), not rendered.
  home: { file: "home", static: true, title: "Prepare Once, Use Everywhere" },
  pricing: { file: "pricing", eyebrow: "Pricing", accent: "Free forever", title: "for one operator. Teams when you grow." },
  // The gift page hero (heading, photos and envelope), not rendered.
  gift: { file: "gift", static: true, title: "Know a church that should have this?" },
  // Designed by hand (heading plus the Pillar mascot on night), not rendered.
  pillar: { file: "pillar", static: true, title: "Pillar, the agent that builds your slides." },
  contact: { file: "contact", eyebrow: "Contact", accent: "Talk to us.", title: "We reply to every church that writes in." },
  wallOfLove: { file: "wall-of-love", eyebrow: "Wall of Love", accent: "What churches say", title: "after moving their Sunday to Cloud of Worship." },
  changelog: { file: "changelog", eyebrow: "Changelog", accent: "Every release,", title: "every fix, shipped in the open." },
  roadmap: { file: "roadmap", eyebrow: "Roadmap", accent: "Product Roadmap.", title: "See what's next." },
  privacy: { file: "privacy-policy", eyebrow: "Legal", accent: "Privacy Policy.", title: "How we handle your church's data." },
  terms: { file: "terms-of-service", eyebrow: "Legal", accent: "Terms of Service.", title: "The agreement behind your account." },

  // Section cards. Docs articles and cover-less blog posts share these rather
  // than getting one image each, to keep the repo small.
  docs: { file: "docs", eyebrow: "Help Center", accent: "Guides, shortcuts", title: "and answers for your tech team." },
  blog: { file: "blog", eyebrow: "Blog", accent: "Guides and stories", title: "for the people who run church services." },

  // Served from app.cloudofworship.com (the operator app repo), not this site.
  // Regenerated here so the card template stays in one place; copy the output
  // to that repo's public/images/og/ after running yarn og:generate.
  app: {
    file: "app",
    title: "Prepare once, use everywhere",
    subtitle: "Scriptures. Songs. Slides. Sermons - everything",
  },

  download: { file: "download", eyebrow: "Desktop app", accent: "Download for Windows.", title: "Native projection, NDI output, automatic updates." },
  openSource: { file: "open-source", eyebrow: "Open source", accent: "Open to every church.", title: "Read the code, change it and run it, free." },

  browserReady: { file: "features-browser-ready", eyebrow: "Feature", accent: "No install.", title: "Run your whole service from the browser." },
  offlineFirst: { file: "features-offline-first", eyebrow: "Feature", accent: "Works offline.", title: "Keep presenting when the wifi drops." },
  teamWorkflow: { file: "features-team-workflow", eyebrow: "Feature", accent: "Build the service together,", title: "long before Sunday morning." },
  bibleVerses: { file: "features-bible-verses", eyebrow: "Feature", accent: "Every verse,", title: "on screen in seconds." },
  liveProjection: { file: "features-live-projection", eyebrow: "Feature", accent: "One click to the screen.", title: "Live projection your team can trust." },
  liveTranscription: { file: "features-live-transcription", eyebrow: "Feature", accent: "Live captions,", title: "generated as your pastor speaks." },
  songLyrics: { file: "features-song-lyrics", eyebrow: "Feature", accent: "Song lyrics", title: "cued up before the band starts." },
  slideTemplates: { file: "features-slide-templates", eyebrow: "Feature", accent: "Slide templates.", title: "Start with a slide that already looks good." },
  stageDisplay: { file: "features-stage-display", eyebrow: "Feature", accent: "Stage display.", title: "The band always knows what's next." },
  phoneRemote: { file: "features-phone-remote", eyebrow: "Feature", accent: "Phone remote.", title: "Run the screen from your pocket." },
  liveStreaming: { file: "features-live-streaming", eyebrow: "Feature", accent: "Stream to YouTube", title: "with no other software." },
  cameras: { file: "features-cameras", eyebrow: "Feature", accent: "Cameras.", title: "The preacher and the verse, side by side." },
  obsVmix: { file: "features-obs-vmix", eyebrow: "Feature", accent: "OBS and vMix.", title: "One link puts your slides on the stream." },
  ndiOutput: { file: "features-ndi-output", eyebrow: "Feature", accent: "NDI output.", title: "Your slides, on the video desk's network." },
  churchCloud: { file: "features-church-cloud", eyebrow: "Feature", accent: "Church Cloud.", title: "Uploads and sermons, in one place." },
} as const satisfies Record<string, OgCard>

export type OgCardKey = keyof typeof OG_CARDS
