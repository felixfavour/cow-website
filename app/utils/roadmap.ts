import BibleIcon from "~/components/slide-icons/BibleIcon.vue"
import CameraIcon from "~/components/slide-icons/CameraIcon.vue"
import CountdownIcon from "~/components/slide-icons/CountdownIcon.vue"
import GoLiveIcon from "~/components/slide-icons/GoLiveIcon.vue"
import HymnIcon from "~/components/slide-icons/HymnIcon.vue"
import InterludeIcon from "~/components/slide-icons/InterludeIcon.vue"
import MediaIcon from "~/components/slide-icons/MediaIcon.vue"
import PillarIcon from "~/components/slide-icons/PillarIcon.vue"
import PptIcon from "~/components/slide-icons/PptIcon.vue"
import SettingsIcon from "~/components/slide-icons/SettingsIcon.vue"
import SongsIcon from "~/components/slide-icons/SongsIcon.vue"
import TextSlideIcon from "~/components/slide-icons/TextSlideIcon.vue"
import TimeIcon from "~/components/slide-icons/TimeIcon.vue"

/**
 * The stages in the order a request travels through them. The colours are its
 * column on the board, matching the stage colours in Notion.
 */
export const ROADMAP_STAGES = [
  { key: "later", label: "Later", line: "Good ideas, waiting their turn.", tint: "#f0f1f4", pill: "#dfe2e8", dot: "#6b7280" },
  { key: "next", label: "Next up", line: "Coming after what we're building.", tint: "#eaf2fe", pill: "#cfe1fd", dot: "#3b82f6" },
  { key: "now", label: "Building now", line: "We're working on it.", tint: "#fef1e4", pill: "#fedcb8", dot: "#f97316" },
  { key: "testing", label: "Testing", line: "Making sure it's ready for Sunday.", tint: "#f3e9fe", pill: "#e2ccfb", dot: "#a855f7" },
  { key: "shipped", label: "Shipped", line: "Ready for your next service.", tint: "#e8f7ed", pill: "#c6ecd3", dot: "#22c55e" },
] as const

export const roadmapStageIndex = (key: string) => ROADMAP_STAGES.findIndex((stage) => stage.key === key)

/**
 * The app's slide chips: same icons and colours as SlideChip.vue in the app
 * repo, so change them there first. Keys match the Notion tags.
 *
 * Live and App have no slide type of their own. They borrow the app's neutral
 * greys, so they don't pass for one.
 */
export const ROADMAP_TYPES = [
  { key: "Song", icon: SongsIcon, bg: "#dcfce7", border: "#22c55e", ink: "#15803d" },
  { key: "Hymn", icon: HymnIcon, bg: "#fce7f3", border: "#ec4899", ink: "#be185d" },
  { key: "Bible", icon: BibleIcon, bg: "#e9d5ff", border: "#a855f7", ink: "#7e22ce" },
  { key: "Text", icon: TextSlideIcon, bg: "#cffafe", border: "#06b6d4", ink: "#0e7490" },
  { key: "Media", icon: MediaIcon, bg: "#ffedd5", border: "#f97316", ink: "#c2410c" },
  { key: "Presentation", icon: PptIcon, bg: "#dbeafe", border: "#3b82f6", ink: "#1d4ed8" },
  { key: "Interlude", icon: InterludeIcon, bg: "#fae8ff", border: "#d946ef", ink: "#a21caf" },
  { key: "Camera", icon: CameraIcon, bg: "#ffe4e6", border: "#f43f5e", ink: "#be123c" },
  { key: "Countdown", icon: CountdownIcon, bg: "#f3f4f6", border: "#6b7280", ink: "#374151" },
  { key: "Time", icon: TimeIcon, bg: "#f1f5f9", border: "#64748b", ink: "#334155" },
  // Pillar has no slide chip in the app, so it wears its own face and violet.
  { key: "Pillar", icon: PillarIcon, bg: "#f4eafe", border: "#8a41c9", ink: "#6b17a9" },
  { key: "Live", icon: GoLiveIcon, bg: "#f1f5f9", border: "#64748b", ink: "#334155" },
  { key: "App", icon: SettingsIcon, bg: "#f3f4f6", border: "#6b7280", ink: "#374151" },
]

export const roadmapType = (key?: string | null) => ROADMAP_TYPES.find((type) => type.key === key) ?? null
