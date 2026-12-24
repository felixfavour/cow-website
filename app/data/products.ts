// What we offer, in one place: the navbar's Products menu and the footer both
// read this, so a product is added, renamed or moved here only.

export interface ProductLink {
  label: string
  href: string
}
export interface ProductGroup {
  name: string
  note: string
  links: ProductLink[]
}

/** Cloud of Worship, by when in the week you need it. */
export const productGroups: ProductGroup[] = [
  {
    name: "Plan",
    note: "Build Sunday in minutes",
    links: [
      { label: "Songs & hymns", href: "/features/song-lyrics" },
      { label: "Bible & scripture", href: "/features/bible-verses" },
      { label: "Slides & templates", href: "/features/slide-templates" },
    ],
  },
  {
    name: "Present",
    note: "Run the room calmly",
    links: [
      { label: "Live projection", href: "/features/live-projection" },
      { label: "Stage display", href: "/features/stage-display" },
      { label: "Sermon transcription", href: "/features/live-transcription" },
      { label: "Phone remote", href: "/features/phone-remote" },
    ],
  },
  {
    name: "Stream",
    note: "Take it beyond the room",
    links: [
      { label: "Live streaming", href: "/features/live-streaming" },
      { label: "Cameras & slide pairs", href: "/features/cameras" },
      { label: "OBS & vMix", href: "/features/obs-vmix" },
      { label: "NDI output", href: "/features/ndi-output" },
    ],
  },
  {
    name: "Together",
    note: "Share the load",
    links: [
      { label: "Team workflow", href: "/features/team-workflow" },
      { label: "Church Cloud", href: "/features/church-cloud" },
    ],
  },
]

/** Our second product. It is still rolling out, so its page is a waitlist. */
export const pillarProduct = {
  name: "Pillar",
  by: "by Cloud of Worship",
  note: "Say what Sunday needs. Pillar builds the schedule and the slides.",
  status: "Rolling out",
  href: "/pillar",
}

/** True of every product, so they sit under the groups rather than in one. */
export const everywhereLinks: ProductLink[] = [
  { label: "Works in your browser", href: "/features/browser-ready" },
  { label: "Works offline", href: "/features/offline-first" },
]
