<template>
  <div class="page roadmap overflow-x-clip bg-white text-[#1A1F2E]">
    <!-- HERO: what this is, then every request as a dot on one line -->
    <section class="mx-auto max-w-[1600px] px-5 pt-14 md:px-10 md:pt-20 lg:px-16">
      <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end lg:gap-16">
        <RevealText as="h1" :lines="['Product Roadmap']" immediate class="rm-h1 font-bold" />
        <p class="text-[19px] leading-[1.4] text-[#4B5263] md:text-[21px]">
          See what we’re building, what’s next and what just shipped. Follow anything you’re waiting for.
        </p>
      </div>
      <RoadmapPath
        v-if="items.length"
        class="mt-16 hidden lg:grid"
        :items="items"
        :visible="matchingIds"
        :followed="isFollowed"
        :lit-id="hoveredId"
        :morph-id="morph?.from === 'dot' ? morph.id : null"
        @open="(item) => open(item, 'dot')"
        @hover="(id) => (hoveredId = id)"
      />
    </section>

    <!-- BOARD -->
    <section class="mx-auto max-w-[1600px] px-5 pb-20 pt-10 md:px-10 md:pb-28 lg:px-16 lg:pt-14" aria-label="Roadmap board">
      <!-- What moved since the last visit, for followed requests -->
      <Transition name="rm-news">
        <div v-if="moved.length" class="rm-news" role="status">
          <div class="min-w-0 flex-1">
            <p class="font-semibold">Since your last visit</p>
            <ul class="mt-1 flex flex-col gap-1">
              <li v-for="item in moved" :key="item.id">
                <button type="button" class="rm-news-link" @click="open(item, 'card')">{{ item.title }}</button>
                is now in {{ stageLabel(item.stage) }}.
              </li>
            </ul>
          </div>
          <button type="button" class="rm-news-ok" @click="markSeen(moved)">Got it</button>
        </div>
      </Transition>

      <div v-if="items.length" class="flex flex-col gap-3 xl:flex-row xl:items-center">
        <label class="rm-search">
          <PhMagnifyingGlass weight="bold" size="18" aria-hidden="true" />
          <span class="sr-only">Search requests</span>
          <input v-model="query" type="search" placeholder="Find a request" autocomplete="off" />
        </label>
        <div
          ref="chips"
          class="rm-chips"
          :class="{ 'fade-start': fadeStart, 'fade-end': fadeEnd }"
          role="group"
          aria-label="Filter requests"
          @scroll.passive="updateFades"
          @wheel="scrollSideways"
        >
          <button type="button" class="rm-chip" :aria-pressed="onlyFollowed" @click="toggleFollowed">
            <PhBookmarkSimple weight="fill" aria-hidden="true" />Following
            <span v-if="followedCount" class="rm-chip-count">{{ followedCount }}</span>
          </button>
          <RoadmapChip
            v-for="type in types"
            :key="type.key"
            as="button"
            :type="type"
            :aria-pressed="activeType === type.key"
            @click="pickType(type.key)"
          />
        </div>
      </div>

      <!-- Below xl one stage shows at a time -->
      <div v-if="items.length" class="mt-6 xl:hidden">
        <PillTabs v-model="activeStage" :tabs="tabs" label="Stage" id-prefix="roadmap" controls />
      </div>

      <div v-if="matching.length" class="mt-6 grid items-start gap-3 xl:mt-10 xl:grid-cols-5">
        <div
          v-for="(column, i) in columns"
          :id="`roadmap-panel-${column.key}`"
          :key="column.key"
          class="rm-column"
          :class="{ 'max-xl:hidden': i !== activeStage }"
          :style="{ '--tint': column.tint, '--pill': column.pill, '--dot': column.dot }"
        >
          <header class="mb-4 px-1.5 pt-1">
            <h2 class="flex items-center gap-2.5">
              <span class="rm-column-name"><i aria-hidden="true"></i>{{ column.label }}</span>
              <span class="rm-column-count">{{ column.items.length }}</span>
            </h2>
            <p class="mt-3 text-[15px] leading-[1.35] text-[#4B5263]">{{ column.line }}</p>
          </header>
          <TransitionGroup
            tag="ul"
            name="rm-list"
            class="relative grid items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-1"
          >
            <!-- Cards past the limit stay in the page, so search engines read them. -->
            <li v-for="(item, n) in column.items" :key="item.id" class="min-w-0" :class="{ hidden: n >= column.items.length - column.hidden }">
              <RoadmapCard
                :item="item"
                :followed="isFollowed(item.id)"
                :lit="hoveredId === item.id"
                :style="{ viewTransitionName: morph?.from === 'card' && morph.id === item.id ? 'roadmap-card' : undefined }"
                @open="open(item, 'card')"
                @follow="follow(item)"
                @pointerenter="hoveredId = item.id"
                @pointerleave="hoveredId = null"
              />
            </li>
          </TransitionGroup>
          <p v-if="!column.items.length" class="rm-none">Nothing here right now.</p>
          <button v-if="column.hidden" type="button" class="rm-more" @click="expand(column.key)">
            Show {{ column.hidden }} more
          </button>
        </div>
      </div>

      <!-- Nothing matches -->
      <div v-else-if="items.length" class="rm-empty">
        <p class="rm-empty-title">{{ emptyText }}</p>
        <button type="button" class="pill-btn pill-btn-dark mt-6" @click="clearFilters">Show everything</button>
      </div>

      <!-- The board couldn't be read -->
      <div v-else class="rm-empty" role="status">
        <p class="rm-empty-title">The board is taking a Sabbath.</p>
        <p class="mt-3 text-[17px] text-[#4B5263]">We couldn’t load it just now.</p>
        <button type="button" class="pill-btn mt-6" :disabled="status === 'pending'" @click="refresh()">Try again</button>
      </div>
    </section>

    <!-- ASK -->
    <section class="rm-poster">
      <div class="relative mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28 lg:px-16 lg:py-36">
        <h2 class="rm-poster-title">Something <span>missing?</span></h2>
        <div class="mt-10 flex flex-wrap items-center gap-x-8 gap-y-6">
          <a :href="REQUEST_URL" class="pill-btn pill-btn-dark" @click="capture('ROADMAP_REQUEST_CLICKED')">
            Ask for a feature
          </a>
          <p class="text-[18px]">We read every one.</p>
        </div>
      </div>
    </section>

    <RoadmapDialog
      ref="dialog"
      :item="current"
      :followed="!!current && isFollowed(current.id)"
      :can-step="inOrder.length > 1"
      @close="close"
      @follow="follow(current)"
      @step="step"
    />
  </div>
</template>

<script setup>
import { PhBookmarkSimple, PhMagnifyingGlass } from "@phosphor-icons/vue"

// Cards a column shows before "Show more".
const COLUMN_LIMIT = 6

const { data, error, status, refresh } = await useFetch("/api/roadmap", { key: "roadmap" })
const items = computed(() => data.value?.items ?? [])

const { follows, restore, isFollowed, toggle, markSeen } = useRoadmapFollows()
const capture = useSiteCapture()

const stageLabel = (key) => ROADMAP_STAGES[roadmapStageIndex(key)].label

// ---- Filters ----

const query = ref("")
const activeType = ref(null)
const onlyFollowed = ref(false)
const expanded = ref(new Set())
// Phones and tablets open on what's being built.
const activeStage = ref(roadmapStageIndex("now"))
const hoveredId = ref(null)

// Only types with something in them get a chip.
const types = computed(() => ROADMAP_TYPES.filter((type) => items.value.some((item) => item.type === type.key)))
const followedCount = computed(() => items.value.filter((item) => isFollowed(item.id)).length)
const filtering = computed(() => !!(query.value.trim() || activeType.value || onlyFollowed.value))

const matching = computed(() => {
  const words = query.value.toLowerCase().split(/\s+/).filter(Boolean)
  return items.value.filter((item) => {
    if (activeType.value && item.type !== activeType.value) return false
    if (onlyFollowed.value && !isFollowed(item.id)) return false
    const text = `${item.title} ${item.note ?? ""} ${item.type ?? ""}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
})
const matchingIds = computed(() => new Set(matching.value.map((item) => item.id)))

const columns = computed(() =>
  ROADMAP_STAGES.map((stage) => {
    const all = matching.value.filter((item) => item.stage === stage.key)
    const open = filtering.value || expanded.value.has(stage.key)
    return { ...stage, items: all, hidden: open ? 0 : Math.max(0, all.length - COLUMN_LIMIT) }
  })
)
const inOrder = computed(() => columns.value.flatMap((column) => column.items))
const tabs = computed(() =>
  columns.value.map((column) => ({ key: column.key, label: column.label, badge: String(column.items.length) }))
)

const emptyText = computed(() =>
  onlyFollowed.value && !followedCount.value ? "You’re not following anything yet." : "No request matches that."
)

const pickType = (key) => {
  activeType.value = activeType.value === key ? null : key
  if (activeType.value) capture("ROADMAP_FILTER_CHANGED", { filter: "type", value: key })
}
const toggleFollowed = () => {
  onlyFollowed.value = !onlyFollowed.value
  if (onlyFollowed.value) capture("ROADMAP_FILTER_CHANGED", { filter: "following", value: true })
}
const clearFilters = () => {
  query.value = ""
  activeType.value = null
  onlyFollowed.value = false
}
const expand = (key) => (expanded.value = new Set([...expanded.value, key]))

// With one stage on screen, a filter that empties it would look like no
// results, so move to the first stage that has some.
watch(matching, () => {
  if (!filtering.value || columns.value[activeStage.value].items.length) return
  const first = columns.value.findIndex((column) => column.items.length)
  if (first >= 0) activeStage.value = first
})

// ---- Chip row ----

// One line that scrolls, fading only the side that still has chips to show.
const chips = ref(null)
const fadeStart = ref(false)
const fadeEnd = ref(false)
const updateFades = () => {
  const el = chips.value
  if (!el) return
  fadeStart.value = el.scrollLeft > 1
  fadeEnd.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}
// A mouse wheel only scrolls down, so turn it sideways until the row ends.
const scrollSideways = (event) => {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
  if (event.deltaY > 0 ? !fadeEnd.value : !fadeStart.value) return
  event.preventDefault()
  chips.value.scrollLeft += event.deltaY
}
let chipsResize
watch(chips, (el) => {
  chipsResize?.disconnect()
  if (!el) return
  chipsResize = new ResizeObserver(updateFades)
  chipsResize.observe(el)
})
watch([types, followedCount], updateFades, { flush: "post" })
onBeforeUnmount(() => chipsResize?.disconnect())

// ---- Following ----

const moved = computed(() =>
  items.value.filter((item) => isFollowed(item.id) && follows.value[item.id] !== item.stage)
)
const follow = (item) => {
  const on = toggle(item.id, item.stage)
  capture(on ? "ROADMAP_ITEM_FOLLOWED" : "ROADMAP_ITEM_UNFOLLOWED", { itemId: item.id, stage: item.stage })
}

// ---- Detail ----

const dialog = ref(null)
const current = ref(null)
// The card or dot that grows into the dialog, and shrinks back from it.
const morph = ref(null)
let origin = null
let moving = false

const setAddress = (id) => {
  const url = new URL(location.href)
  if (id) url.searchParams.set("item", id)
  else url.searchParams.delete("item")
  // Keep the router's own state object.
  history.replaceState(history.state, "", url)
}

// Runs `change` inside a view transition where the browser has them.
const transition = async (change) => {
  const plain = !document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (plain) {
    morph.value = null
    return change()
  }
  moving = true
  try {
    await nextTick()
    await document.startViewTransition(async () => {
      await change()
      await nextTick()
    }).finished
  } finally {
    morph.value = null
    moving = false
  }
}

const open = (item, from) => {
  if (moving) return
  hoveredId.value = null
  origin = from
  morph.value = { id: item.id, from }
  transition(async () => {
    morph.value = null
    current.value = item
    await nextTick()
    dialog.value.show()
  })
  setAddress(item.id)
  capture("ROADMAP_ITEM_OPENED", { itemId: item.id, stage: item.stage, from })
}

const close = () => {
  if (moving || !current.value) return
  const id = current.value.id
  transition(() => {
    dialog.value.hide()
    current.value = null
    morph.value = { id, from: origin }
  })
  setAddress(null)
}

const step = (by) => {
  const list = inOrder.value
  const at = list.findIndex((item) => item.id === current.value?.id)
  const next = list[(at + by + list.length) % list.length]
  if (!next) return
  current.value = next
  setAddress(next.id)
}

onMounted(async () => {
  restore()
  // The server's read failed; the browser may get a cached good one.
  if (error.value) await refresh()
  const id = new URLSearchParams(location.search).get("item")
  const linked = id && items.value.find((item) => item.id === id)
  if (!linked) return
  activeStage.value = roadmapStageIndex(linked.stage)
  origin = "card"
  current.value = linked
  await nextTick()
  dialog.value?.show()
  capture("ROADMAP_ITEM_OPENED", { itemId: linked.id, stage: linked.stage, from: "link" })
})

const title = "Cloud of Worship Roadmap: What's Coming Next"
const description =
  "What's coming to Cloud of Worship, the church presentation software: what we're building now, what's next and what just shipped."
const url = "https://cloudofworship.com/roadmap"
useHead({
  title,
  script: [
    {
      key: "roadmap-ld",
      type: "application/ld+json",
      innerHTML: () =>
        JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": url,
              url,
              name: title,
              description,
              isPartOf: { "@type": "WebSite", name: "Cloud of Worship", url: "https://cloudofworship.com" },
              mainEntity: {
                "@type": "ItemList",
                itemListElement: items.value.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.title })),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://cloudofworship.com" },
                { "@type": "ListItem", position: 2, name: "Product Roadmap", item: url },
              ],
            },
          ],
        }).replace(/</g, "\\u003c"),
    },
  ],
})
useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
  ogSiteName: "Cloud of Worship",
  ogUrl: url,
  ogType: "website",
  ogLocale: "en_US",
})
useOgCard("roadmap")
</script>

<style scoped>
.rm-h1 {
  font-size: clamp(52px, 8vw, 112px);
  line-height: 0.92;
  letter-spacing: -0.02em;
}

/* Followed requests that moved */
.rm-news {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 24px;
  margin-bottom: 28px;
  padding: 18px 22px;
  border-radius: 20px;
  background: #fdefd4;
  font-size: 16px;
  line-height: 1.45;
}
.rm-news-link {
  font-weight: 600;
  text-align: left;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.rm-news-ok {
  height: 40px;
  padding: 0 18px;
  border-radius: 9999px;
  background: #fff;
  font-weight: 500;
}
.rm-news-enter-active,
.rm-news-leave-active {
  transition: opacity 0.3s ease, transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.rm-news-enter-from,
.rm-news-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Search and chips */
.rm-search {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 20px;
  border-radius: 9999px;
  background: #f4f2f7;
  color: #6e7787;
}
.rm-search:focus-within {
  outline: 2px solid #8a41c9;
  outline-offset: 2px;
}
.rm-search input {
  width: 100%;
  min-width: 0;
  background: none;
  border: 0;
  outline: none;
  font-size: 16px;
  color: #1a1f2e;
}
.rm-search input::placeholder {
  color: #6e7787;
}
@media (min-width: 1280px) {
  .rm-search {
    width: 230px;
  }
}
.rm-chips {
  --fade-start: 0px;
  --fade-end: 0px;
  display: flex;
  gap: 6px;
  min-width: 0;
  /* On small screens the row scrolls to the screen's edges. */
  margin: 0 -20px;
  padding: 4px 20px;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 var(--fade-start), #000 calc(100% - var(--fade-end)), transparent);
  mask-image: linear-gradient(to right, transparent, #000 var(--fade-start), #000 calc(100% - var(--fade-end)), transparent);
}
.rm-chips::-webkit-scrollbar {
  display: none;
}
.rm-chips.fade-start {
  --fade-start: 48px;
}
.rm-chips.fade-end {
  --fade-end: 48px;
}
@media (min-width: 768px) {
  .rm-chips {
    /* Room for the focus outline, which the scroller would otherwise clip. */
    margin: -4px;
    padding: 4px;
  }
}
.rm-chip {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 7px;
  height: 44px;
  padding: 0 14px;
  border-radius: 9999px;
  font-size: 15px;
  font-weight: 500;
  white-space: nowrap;
  color: #4b5263;
  transition: background-color 0.2s ease, color 0.2s ease;
}
.rm-chip:hover {
  background: #f3eafb;
  color: #1a1f2e;
}
.rm-chip[aria-pressed="true"] {
  background: #1a1f2e;
  color: #fff;
}
.rm-chip-count {
  min-width: 20px;
  padding: 3px 6px;
  border-radius: 9999px;
  background: #f4eafe;
  color: #8a41c9;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.1;
  text-align: center;
}
.rm-chip:focus-visible,
.rm-more:focus-visible,
.rm-news-ok:focus-visible,
.rm-news-link:focus-visible {
  outline: 2px solid #8a41c9;
  outline-offset: 2px;
}

/* Cards slide to their new places as filters change */
.rm-list-move,
.rm-list-enter-active,
.rm-list-leave-active {
  transition: transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1), opacity 0.25s ease, filter 0.35s ease;
}
.rm-list-enter-from,
.rm-list-leave-to {
  opacity: 0;
  filter: blur(8px);
}
/* Out of the flow while it fades, so the rest can close up. */
.rm-list-leave-active {
  position: absolute;
  width: 100%;
  pointer-events: none;
}
/* Each stage sits in its own tinted container */
.rm-column {
  min-width: 0;
  padding: 10px;
  border-radius: 28px;
  background: var(--tint);
}
.rm-column-name {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  padding: 0 14px 0 12px;
  border-radius: 9999px;
  background: var(--pill);
  font-family: var(--body-font);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0;
  white-space: nowrap;
}
.rm-column-name i {
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  background: var(--dot);
}
.rm-column-count {
  font-family: var(--body-font);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: 0;
  color: #4b5263;
}
.rm-none {
  padding: 6px 6px 14px;
  font-size: 15px;
  color: #4b5263;
}
.rm-more {
  width: 100%;
  height: 46px;
  margin-top: 10px;
  border-radius: 9999px;
  background: var(--pill);
  color: #1a1f2e;
  font-weight: 500;
  transition: background-color 0.2s ease;
}
.rm-more:hover {
  background: #fff;
}
.rm-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 90px 0;
  text-align: center;
}
.rm-empty-title {
  font-family: var(--heading-font);
  font-size: clamp(34px, 5vw, 52px);
  font-weight: 700;
  line-height: 0.98;
}

/* The closing poster */
.rm-poster {
  position: relative;
  overflow: hidden;
  background: #a855f7;
  color: #0c0f19;
}
.rm-poster::before {
  content: "";
  position: absolute;
  right: -12vw;
  top: 50%;
  width: 62vw;
  aspect-ratio: 1;
  border-radius: 9999px;
  transform: translateY(-50%);
  background: repeating-radial-gradient(circle, transparent 0 5vw, rgba(233, 213, 255, 0.28) 5vw calc(5vw + 2px));
}
.rm-poster-title {
  font-size: clamp(68px, 15vw, 240px);
  font-weight: 800;
  line-height: 0.88;
  letter-spacing: -0.01em;
}
.rm-poster-title span {
  font-weight: 200;
}
@media (prefers-reduced-motion: reduce) {
  .rm-list-move,
  .rm-list-enter-active,
  .rm-list-leave-active,
  .rm-news-enter-active,
  .rm-news-leave-active {
    transition: none;
  }
}
</style>

<style>
/* The card growing into its dialog. These live on the document, so they
   can't be scoped. */
::view-transition-group(roadmap-card) {
  animation-duration: 0.42s;
  animation-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1);
  overflow: hidden;
  border-radius: 28px;
}
::view-transition-old(roadmap-card),
::view-transition-new(roadmap-card) {
  height: 100%;
  object-fit: cover;
  object-position: top;
}
</style>
