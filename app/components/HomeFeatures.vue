<template>
  <!--
    The section pins while you scroll through its screens, one after another,
    and starts nearly two thirds of a screen early so it rises inside the white
    end of the hero's horizon rather than after it. Any earlier and its top edge
    would cut across the horizon's purple (see horizonY in pages/index.vue).
  -->
  <div
    id="products"
    ref="stage"
    class="features-stage relative z-[1]"
    :style="{ height: `calc(${sectionHeight}px + ${TRAVEL_SVH}svh)`, marginTop: tuckOffset }"
  >
    <section
      ref="section"
      class="home-features sticky min-h-[100svh] flex flex-col justify-start pt-[60px] md:pt-0 pb-6 md:pb-[38px]"
      :style="{ top: `${stickyTop}px` }"
    >
      <!-- The panel that holds everything, cut off at the bottom. -->
      <div class="panel relative mx-2 md:mx-[39px] overflow-hidden rounded-b-[32px] md:rounded-b-[48px]">
        <SmokeGradient class="absolute inset-0" :speed="rushing ? RUSH : 1" />

        <div class="relative pt-10 md:pt-[44px]">
          <!-- The chapter in big type, and what the showing screen does. Both
               are stacked, so nothing moves while they change over. -->
          <div ref="intro" class="intro headlines window-width mx-auto" :class="{ shown }">
            <h2 class="chapter grid overflow-hidden text-[#16161D] font-bold" :aria-label="chapters[chapter].name">
              <span
                v-for="(item, c) in chapters"
                :key="item.name"
                class="chapter-name col-start-1 row-start-1"
                :class="{ current: chapter === c, before: c < chapter }"
                aria-hidden="true"
              >{{ item.name }}</span>
            </h2>
            <div class="grid min-w-0 md:justify-items-end">
              <div
                v-for="(tab, i) in tabs"
                :key="tab.key"
                class="headline col-start-1 row-start-1 md:text-right"
                :class="{ current: active === i }"
                :aria-hidden="active !== i"
                :inert="active !== i"
              >
                <p class="font-medium text-[19px] leading-[1.2] tracking-[-0.01em] text-[#16161D] md:text-[26px]">
                  {{ tab.title[0] }} <br class="hidden md:inline" />{{ tab.title[1] }}
                </p>
                <a :href="tab.href" class="more mt-1 md:mt-2">{{ tab.label }}<PhArrowRight weight="bold" aria-hidden="true" /></a>
              </div>
            </div>
          </div>

          <!-- App window, in a liquid-glass frame -->
          <div
            class="window-glass window-width intro relative mx-auto mt-5 md:mt-[26px] rounded-t-[20px] md:rounded-t-[28px] px-3 md:px-[25px] pt-9 md:pt-[52px]"
            :class="{ shown }"
          >
            <div class="absolute left-4 md:left-[25px] top-3 md:top-[16px] flex gap-[5px]" aria-hidden="true">
              <span class="h-3 w-3 rounded-full bg-[#FF5F57]"></span>
              <span class="h-3 w-3 rounded-full bg-[#3A3A3A]"></span>
              <span class="h-3 w-3 rounded-full bg-[#28C840]"></span>
            </div>
            <div
              class="screen relative z-[1] overflow-hidden rounded-t-[14px] md:rounded-t-[24px]"
              style="aspect-ratio: 1105 / 555"
            >
              <template v-for="(tab, i) in tabs" :key="tab.key">
                <video
                  v-if="tab.video"
                  :ref="(el) => (videos[i] = el)"
                  :id="`feature-panel-${tab.key}`"
                  :aria-hidden="active !== i"
                  :aria-label="tab.alt"
                  :src="tab.video"
                  :poster="tab.poster"
                  muted
                  loop
                  playsinline
                  :preload="shown && Math.abs(i - active) <= 1 ? 'auto' : 'none'"
                  disablepictureinpicture
                  class="shot absolute inset-0 h-full w-full object-cover object-top"
                  :class="{ current: active === i }"
                ></video>
                <img
                  v-else
                  :id="`feature-panel-${tab.key}`"
                  :aria-hidden="active !== i"
                  :src="tab.image"
                  :alt="tab.alt"
                  width="2210"
                  height="1110"
                  decoding="async"
                  class="shot absolute inset-x-0 top-0 w-full h-auto"
                  :class="{ current: active === i }"
                />
              </template>
              <!-- The other screens in the room, recorded in the same take as the
                   operator's window, so they change with its clicks. -->
              <figure
                v-for="(view, v) in outputs"
                :key="view.key"
                class="output"
                :class="[`output-${view.key}`, { current: tabs[active].outputs }]"
                :aria-hidden="!tabs[active].outputs"
              >
                <video
                  :ref="(el) => (outputVideos[v] = el)"
                  :src="view.video"
                  :poster="view.poster"
                  :aria-label="view.alt"
                  :preload="shown && Math.abs(active - outputsIndex) <= 1 ? 'auto' : 'none'"
                  muted
                  loop
                  playsinline
                  disablepictureinpicture
                ></video>
                <figcaption>{{ view.label }}</figcaption>
              </figure>
              <!-- Sits over the "L" avatar in the screenshot's top-right corner;
                   the next section's cursors fly out of it. -->
              <span
                data-cursor-source
                class="absolute rounded-full"
                style="left: 94.48%; top: 2.07%; width: 2.44%; aspect-ratio: 1; --avatar: #1f2e50"
                aria-hidden="true"
              ></span>
            </div>
          </div>
        </div>
      </div>

      <!-- The chapters, the showing one opened out to its screens (the active
           screen fills as you scroll through it), and pause or resume. -->
      <div class="mt-6 md:mt-[34px] flex items-center justify-center gap-[10px] px-3">
        <div class="chapters flex h-[46px] items-center rounded-full bg-[#EFEFF1] p-[5px]" role="tablist" aria-label="What Cloud of Worship does">
          <button
            v-for="(item, c) in chapters"
            :key="item.name"
            type="button"
            role="tab"
            class="chapter-tab"
            :class="{ on: chapter === c }"
            :aria-selected="chapter === c"
            :aria-controls="`feature-panel-${tabs[chapter === c ? active : item.first].key}`"
            :tabindex="chapter === c ? 0 : -1"
            @click="select(item.first)"
            @keydown.right.prevent="focusChapter(c + 1)"
            @keydown.left.prevent="focusChapter(c - 1)"
          >
            {{ item.name }}
            <span class="ticks" aria-hidden="true">
              <span v-for="n in item.count" :key="n" class="tick">
                <span :style="{ transform: `scaleX(${tickFill(item.first + n - 1)})` }"></span>
              </span>
            </span>
          </button>
        </div>

        <button
          type="button"
          class="play grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-[#EFEFF1] text-[#101010]"
          :aria-label="playing ? 'Pause video' : 'Play video'"
          @click="toggle"
        >
          <svg v-if="playing" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <rect x="2.5" y="1.5" width="3" height="11" rx="1" fill="currentColor" />
            <rect x="8.5" y="1.5" width="3" height="11" rx="1" fill="currentColor" />
          </svg>
          <svg v-else width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3.5 2.2v9.6a.9.9 0 0 0 1.37.77l7.7-4.8a.9.9 0 0 0 0-1.54l-7.7-4.8A.9.9 0 0 0 3.5 2.2Z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <!-- Optional CTA under the dots, for pages (e.g. switch) that want one
           here; the home page leaves this slot empty. -->
      <div v-if="$slots.cta" class="mt-8 flex justify-center md:mt-10">
        <slot name="cta" />
      </div>
    </section>
  </div>
</template>

<script setup>
import { PhArrowRight } from "@phosphor-icons/vue"

// What Cloud of Worship does, in four chapters (Plan, Present, Stream,
// Together) over an app window with one or more screens each. The section pins, and scrolling steps through the
// screens; each one fades in a muted, looping screen recording of that part of
// the app (or a screenshot where there is no recording yet). Only the showing
// screen's video plays, and only while the section is on screen. Clicking a
// chapter scrolls to its place, so scroll position and screen always agree; the
// button beside the chapters pauses and resumes the video.

// Recordings are of the real app: 1600px wide, no sound. The older ones stream
// from the media bucket (R2 `cow-media`) as open/marketing/landscape-<key>.mp4,
// with posters in public/features/posters/. The newer ones sit in
// public/videos/home/, each beside its <key>-poster.webp. To film them again,
// see sites/landing-capture in the app's repo.
// On the home page this section rises up under the end of the pinned hero's
// white horizon, so it starts 80svh higher than it sits in normal flow. Pages
// without that pinned hero (e.g. switch) pass tuckOffset="0px" to drop it in
// as a plain section instead.
const { tuckOffset = "-80svh" } = defineProps({ tuckOffset: { type: String, default: "-80svh" } })

const marketingVideoUrl = (key) => `https://media.cloudofworship.com/open/marketing/landscape-${key}.mp4`
const posterUrl = (key) => `/features/posters/${key}.webp`
const home = (key) => ({ video: `/videos/home/${key}.mp4`, poster: `/videos/home/${key}-poster.webp` })

const tabs = [
  {
    chapter: "Plan",
    key: "songs",
    label: "Songs & hymns",
    href: "/features/song-lyrics",
    title: ["Find any song or hymn,", "typos and all"],
    video: marketingVideoUrl("songs-hymns"),
    poster: posterUrl("songs-hymns"),
    alt: "Searching for a song with a typo in Cloud of Worship and adding it to the service",
  },
  {
    chapter: "Plan",
    key: "bibles",
    label: "Bible & scripture",
    href: "/features/bible-verses",
    title: ["Put scripture on", "screen in seconds"],
    video: marketingVideoUrl("bibles"),
    poster: posterUrl("bibles"),
    alt: "Searching the Bible in Cloud of Worship and putting a verse on screen",
  },
  {
    chapter: "Plan",
    key: "templates",
    label: "Slides & templates",
    href: "/features/slide-templates",
    title: ["Start with a slide that", "already looks good"],
    ...home("templates"),
    alt: "Picking a sermon title and a verse design from the template gallery in Cloud of Worship",
  },
  {
    chapter: "Present",
    key: "screens",
    label: "Live projection",
    href: "/features/live-projection",
    title: ["One click changes", "every screen"],
    ...home("operator"),
    outputs: true,
    alt: "Clicking through a service in Cloud of Worship while the projector and stage display change with it",
  },
  {
    chapter: "Present",
    key: "transcription",
    label: "Sermon transcription",
    href: "/features/live-transcription",
    title: ["Say the verse,", "see it on screen"],
    video: marketingVideoUrl("transcription"),
    poster: posterUrl("transcription"),
    alt: "Cloud of Worship hearing a Bible reference in the sermon and putting the verse on screen",
  },
  {
    chapter: "Present",
    key: "offline",
    label: "Works offline",
    href: "/features/offline-first",
    title: ["Keeps going when", "the Wi-Fi doesn't"],
    video: marketingVideoUrl("offline"),
    poster: posterUrl("offline"),
    alt: "Cloud of Worship staying live after the Wi-Fi is turned off, saving work until it returns",
  },
  {
    chapter: "Stream",
    key: "stream",
    label: "Live streaming",
    href: "/features/live-streaming",
    title: ["Stream to YouTube,", "no other software"],
    ...home("stream"),
    alt: "Choosing Go live and stream in Cloud of Worship, passing the checks and going live",
  },
  {
    chapter: "Stream",
    key: "livestream",
    label: "Cameras & slide pairs",
    href: "/features/cameras",
    title: ["The preacher and the verse,", "side by side"],
    video: "https://media.cloudofworship.com/open/marketing/camera-pairs.mp4",
    poster: posterUrl("livestream"),
    alt: "Pairing a camera with scripture slides for the livestream in Cloud of Worship",
  },
  {
    chapter: "Together",
    key: "cloud",
    label: "Church Cloud",
    href: "/features/church-cloud",
    title: ["Uploads and sermons,", "in one place"],
    ...home("cloud"),
    alt: "Opening a church's cloud in Cloud of Worship to see its storage, uploads and past sermons",
  },
  {
    chapter: "Together",
    key: "team",
    label: "Team workflow",
    href: "/features/team-workflow",
    title: ["Plan Sunday's", "service together"],
    video: marketingVideoUrl("team"),
    poster: "/features/songs-hymns.webp",
    alt: "Inviting team members to work on the same service in Cloud of Worship",
  },
]

const chapters = [...new Set(tabs.map((tab) => tab.chapter))].map((name) => ({
  name,
  first: tabs.findIndex((tab) => tab.chapter === name),
  count: tabs.filter((tab) => tab.chapter === name).length,
}))
const outputsIndex = tabs.findIndex((tab) => tab.outputs)
const outputs = [
  { key: "projector", label: "Projector", ...home("projector"), alt: "The projector, showing the slide the operator clicked" },
  { key: "stage", label: "Stage display", ...home("stage"), alt: "The stage display, showing the band what is on now and what is next" },
]

// Scrolling spent on each screen while the section is pinned.
const STEP_SVH = 36
const TRAVEL_SVH = STEP_SVH * tabs.length
// The headline sits this far down the section; it must stay clear of the navbar.
const HEADLINE_OFFSET = 44
const NAV_HEIGHT = 76
// While the screens change over, the smoke behind them rushes on at this many
// times its pace, then settles back once the new screen has faded in.
const RUSH = 5
const RUSH_MS = 1200 // the old screen's fade out and the new one's in (see .shot)

const active = ref(0)
const stepProgress = ref(0)
const playing = ref(true)
const onScreen = ref(false)
const shown = ref(false)
const sectionHeight = ref(900)
const stickyTop = ref(0)
const stage = ref(null)
const section = ref(null)
const intro = ref(null)
const rushing = ref(false)
const videos = []
const outputVideos = []
const chapter = computed(() => chapters.findLastIndex((item) => item.first <= active.value))
// How much of screen i has been scrolled through, for its tick.
const tickFill = (i) => (i < active.value ? 1 : i > active.value ? 0 : Math.max(0.2, stepProgress.value))

// Play the showing screen's video and pause the rest, but only while the
// section is on screen and the visitor hasn't paused it.
const syncVideos = () => {
  videos.forEach((video, i) => {
    if (!video) return
    if (i === active.value && onScreen.value && playing.value) video.play().catch(() => {})
    else if (!video.paused) video.pause()
  })
  keepOutputsInStep()
}

// The projector and stage follow the operator's video, so a click still
// changes all three when one of them buffers, loops or falls behind.
const OUTPUT_DRIFT = 0.08
let outputTimer = 0
const keepOutputsInStep = () => {
  clearInterval(outputTimer)
  const lead = videos[outputsIndex]
  const live = active.value === outputsIndex && onScreen.value && playing.value
  const follow = () =>
    outputVideos.forEach((video) => {
      if (!video) return
      if (!live) return video.pause()
      if (Math.abs(video.currentTime - lead.currentTime) > OUTPUT_DRIFT) video.currentTime = lead.currentTime
      if (video.paused) video.play().catch(() => {})
    })
  follow()
  if (live) outputTimer = setInterval(follow, 250)
}

// Each screen's video starts from the top when you arrive at it.
watch(active, (now, before) => {
  const video = videos[now]
  if (video && now !== before) video.currentTime = 0
  syncVideos()
})
watch(onScreen, syncVideos)

let rushTimer = 0
watch(active, () => {
  rushing.value = true
  clearTimeout(rushTimer)
  rushTimer = setTimeout(() => (rushing.value = false), RUSH_MS)
})

const toggle = () => {
  playing.value = !playing.value
  syncVideos()
}

const travel = () => stage.value.offsetHeight - section.value.offsetHeight

const measure = () => {
  if (!section.value) return
  sectionHeight.value = section.value.offsetHeight
  // Pin flush with the top of the screen. On screens shorter than the section,
  // pin higher so its bottom shows, but never so high the headline goes under
  // the bar.
  const fit = window.innerHeight - sectionHeight.value
  stickyTop.value = Math.max(Math.min(0, fit), NAV_HEIGHT + 8 - HEADLINE_OFFSET)
  update()
}

let frame = 0

const update = () => {
  frame = 0
  if (!stage.value || !section.value) return
  const pinned = stickyTop.value - stage.value.getBoundingClientRect().top
  const p = Math.min(1, Math.max(0, pinned / travel()))
  const position = p * tabs.length
  active.value = Math.min(tabs.length - 1, Math.floor(position))
  stepProgress.value = Math.min(1, position - active.value)
}

const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(update)
}

// Scroll to the start of screen i's stretch; the scroll handler then shows it.
const select = (i) => {
  const top =
    stage.value.getBoundingClientRect().top +
    window.scrollY -
    stickyTop.value +
    ((i + 0.02) / tabs.length) * travel()
  active.value = i
  window.scrollTo({ top: Math.ceil(top), behavior: "smooth" })
}

const focusChapter = (c) => {
  const n = (c + chapters.length) % chapters.length
  select(chapters[n].first)
  section.value.querySelectorAll('[role="tab"]')[n]?.focus()
}

let observer = null
let visibility = null
let resizeObserver = null

onMounted(() => {
  // Visitors who ask for reduced motion see each screen's poster until they
  // press play.
  playing.value = !window.matchMedia("(prefers-reduced-motion: reduce)").matches

  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(section.value)
  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("resize", measure)
  measure()

  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      shown.value = true
      observer.disconnect()
    },
    { rootMargin: "0px 0px -15% 0px" }
  )
  observer.observe(intro.value)

  // Counts as on screen once a third of the section shows, so the first video
  // starts as the window comes into view rather than at its first pixel.
  visibility = new IntersectionObserver(([entry]) => (onScreen.value = entry.isIntersecting), {
    threshold: 0.35,
  })
  visibility.observe(section.value)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(rushTimer)
  clearInterval(outputTimer)
  observer?.disconnect()
  visibility?.disconnect()
  resizeObserver?.disconnect()
  window.removeEventListener("scroll", onScroll)
  window.removeEventListener("resize", measure)
})
</script>

<style scoped>
/* Plain white, matching the end of the hero's horizon and the light navbar;
   the only purple here is the smoke inside the panel. */
.home-features {
  background: #ffffff;
}

.chapter-tab:focus-visible,
.more:focus-visible,
.play:focus-visible {
  outline: 2px solid #8a41c9;
  outline-offset: 2px;
}

/* The words and the window share one width, so their edges line up. */
.window-width {
  width: 94%;
}
.headlines {
  display: grid;
  gap: 10px;
}
.chapter {
  font-size: clamp(64px, 19vw, 84px);
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: -0.02em;
}
/* The names roll like a counter: the old one leaves upwards as the next one
   follows it in from below (and the other way round, scrolling back). */
.chapter-name {
  padding-bottom: 0.12em;
  transform: translateY(110%);
  transition: transform 0.8s cubic-bezier(0.7, 0, 0.15, 1);
}
.chapter-name.before {
  transform: translateY(-110%);
}
.chapter-name.current {
  transform: none;
}
.more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 500;
  color: #5a1d8c;
}
.more svg {
  transition: transform 0.2s ease;
}
.more:hover svg {
  transform: translateX(4px);
}

.chapter-tab {
  display: flex;
  height: 36px;
  align-items: center;
  border-radius: 9999px;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 500;
  color: #5d6270;
  transition: background-color 0.3s ease, color 0.2s ease;
}
.chapter-tab:hover {
  color: #16161d;
}
.chapter-tab.on {
  background: #ffffff;
  color: #16161d;
  box-shadow: 0 1px 3px rgba(26, 31, 46, 0.14);
}
.ticks {
  display: flex;
  gap: 4px;
  max-width: 0;
  overflow: hidden;
  opacity: 0;
  transition: max-width 0.45s cubic-bezier(0.3, 0.7, 0.2, 1), margin 0.45s cubic-bezier(0.3, 0.7, 0.2, 1), opacity 0.3s ease;
}
.on .ticks {
  max-width: 90px;
  margin-left: 9px;
  opacity: 1;
}
.tick {
  width: 14px;
  height: 5px;
  overflow: hidden;
  border-radius: 9999px;
  background: #dcd7e2;
}
.tick span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: #a855f7;
  transform-origin: left;
}

/* The projector and stage come forward out of the operator's window, leaving
   its schedule clear so the clicks that drive them can be seen. */
.output {
  position: absolute;
  bottom: 5%;
  width: 35%;
  opacity: 0;
  transform: translateY(40px) scale(0.92);
  transition: opacity 0.35s ease, transform 0.5s ease;
  pointer-events: none;
}
.output-projector {
  left: 1.5%;
}
.output-stage {
  left: 38%;
}
.output.current {
  opacity: 1;
  transform: none;
  transition: opacity 0.6s ease 0.8s, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 0.8s;
}
.output-stage.current {
  transition-delay: 1s;
}
.output video {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: clamp(8px, 1.2vw, 18px);
  background: #101010;
  object-fit: cover;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.9), 0 24px 50px -14px rgba(16, 16, 16, 0.6);
}
@media (max-width: 767px) {
  .chapter-tab {
    padding: 0 9px;
    font-size: 14px;
  }
  .on .ticks {
    margin-left: 7px;
  }
  .ticks {
    gap: 3px;
  }
  .tick {
    width: 9px;
  }
  .output {
    width: 47%;
  }
  .output-stage {
    left: 51%;
  }
}
.output figcaption {
  position: absolute;
  left: 50%;
  top: 0;
  padding: 5px 12px;
  border-radius: 9999px;
  background: #ffffff;
  color: #16161d;
  font-size: clamp(10px, 1vw, 14px);
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  transform: translate(-50%, -60%);
}
.play {
  transition: background-color 0.2s ease;
}
.play:hover {
  background: #e4e4e8;
}

/* Liquid glass: a faint grey tint over a frosted, colour-boosted blur of the
   smoke behind, a bright rim that catches the light at the top left, and a
   soft sheen across the top. */
.window-glass {
  background: rgba(218, 213, 224, 0.3);
  -webkit-backdrop-filter: blur(22px) saturate(1.45);
  backdrop-filter: blur(22px) saturate(1.45);
  box-shadow: 0 30px 70px -40px rgba(76, 29, 149, 0.35);
}
.window-glass::before,
.window-glass::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}
/* From tablets up the window takes 80% of the panel, but on short screens it
   narrows (and so shortens; its screen is about twice as wide as it is tall)
   so the headline, window and controls all fit while the section is pinned.
   380px is roughly everything but the screen itself. */
@media (min-width: 768px) {
  .window-width {
    width: max(56%, min(80%, calc((100svh - 400px) * 2)));
  }
  .headlines {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: end;
  }
  .chapter {
    font-size: clamp(110px, 11vw, 150px);
  }
}
.window-glass::before {
  z-index: 2;
  padding: 1.5px;
  background: linear-gradient(
    165deg,
    rgba(255, 255, 255, 1) 0%,
    rgba(255, 255, 255, 0.5) 18%,
    rgba(255, 255, 255, 0.14) 45%,
    rgba(255, 255, 255, 0.6) 100%
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
}
.window-glass::after {
  z-index: 0;
  background: radial-gradient(120% 45% at 0% 0%, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0) 60%),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0) 120px);
}

/* Changing screen, the old one fades right out before the new one fades in,
   so the smoke shows through the empty glass for a moment in between. The
   headline changes over on the same beat, coming into focus as it rises. */
.shot,
.headline {
  opacity: 0;
  transition: opacity 0.6s ease;
}
.shot.current,
.headline.current {
  opacity: 1;
  transition: opacity 0.7s ease 0.5s;
}
.headline {
  filter: blur(6px);
  transform: translateY(-8px);
  transition-property: opacity, filter, transform;
}
.headline.current {
  filter: none;
  transform: none;
  transition-property: opacity, filter, transform;
}

/* The headline fades up first, then the window rises into place. */
.intro {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.7s ease, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.window-glass.intro {
  transform: translateY(60px);
  transition-delay: 0.15s;
}
.intro.shown {
  opacity: 1;
  transform: none;
}
@media (prefers-reduced-motion: reduce) {
  .shot,
  .shot.current,
  .chapter-name,
  .output,
  .output.current,
  .headline,
  .headline.current {
    filter: none;
    transform: none;
    transition-duration: 0.3s;
    transition-delay: 0s;
  }
  .chapter-name:not(.current) {
    opacity: 0;
  }
  .intro,
  .window-glass.intro {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
