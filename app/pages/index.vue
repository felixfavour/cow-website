<template>
  <div class="page">
    <!-- HERO: pinned while the light horizon scrolls up over it -->
    <div
      ref="stage"
      class="hero-stage relative h-[230svh] -mt-[60px] md:-mt-[76px]"
    >
      <section
        class="hero sticky top-0 h-[100svh] overflow-hidden bg-[#101010]"
        :class="{ entering, mounted }"
      >
        <HeroSlideWall
          :clear-to="heroText"
          :progress="progress"
          :covered="progress >= 0.99"
          :held="!textSettled"
          class="absolute inset-0"
        />
        <div
          class="stack-fade absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-[#101010] from-60% to-transparent pointer-events-none"
        ></div>
        <div
          class="relative mx-auto max-w-[1600px] px-5 md:px-10 lg:px-16 h-full flex flex-col justify-end pb-[clamp(56px,15.5vh,140px)] pointer-events-none"
        >
          <div ref="heroText" class="w-fit pointer-events-auto">
            <div class="exit-slot -mx-2 -mt-1 mb-[14px] px-2 py-1">
              <a
                ref="badge"
                :href="trustpilot.url"
                target="_blank"
                rel="noopener"
                class="hero-badge"
              >
                <svg class="badge-star" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 2.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.7l7.1-.6z"
                    fill="currentColor"
                  />
                </svg>
                <span class="badge-text"
                  >Top-rated open source tool ·
                  {{ trustpilot.rating.toFixed(1) }} on Trustpilot</span
                >
                <PhCaretRight
                  class="badge-arrow"
                  weight="bold"
                  aria-hidden="true"
                />
              </a>
            </div>
            <RevealText
              ref="heading"
              as="h1"
              :lines="['Better sundays', 'usually start here']"
              by="words"
              effect="focus"
              immediate
              :stagger="0.12"
              :delay="0.15"
              class="hero-reveal text-white font-bold text-[60px] md:text-[76px] lg:text-[90px] leading-[0.943] tracking-[-0.02em]"
            />
            <div class="exit-slot mt-[22px]">
              <div ref="subtext">
                <RevealText
                  as="p"
                  by="words"
                  :lines="[subcopy]"
                  effect="focus"
                  immediate
                  :stagger="0.04"
                  :delay="0.7"
                  class="hero-reveal max-w-[372px] text-[18px] leading-[1.19] text-[#B7B7B7]"
                />
              </div>
            </div>
            <div
              class="exit-slot -mx-6 mt-[44px] px-6 pt-[8px] pb-[26px] -mb-[26px]"
            >
              <a
                ref="cta"
                :href="
                  mergeUtmsIntoUrl(
                    'https://app.cloudofworship.com/signup?utm_source=marketing_website&utm_medium=hero'
                  )
                "
                class="hero-cta pill-btn"
              >
                Get started for free
              </a>
            </div>
          </div>
        </div>

        <!-- The horizon: dark, then brand purple, then lavender, then white. -->
        <div
          class="horizon absolute inset-x-0 top-0 h-[250svh] pointer-events-none"
          :style="{ transform: `translateY(${horizonY}svh)` }"
          aria-hidden="true"
        ></div>
      </section>
    </div>

    <!--
      One box for these three, so the photo section can stick to the bottom of
      the screen behind the two above it (and never behind the hero).
    -->
    <div class="relative">
      <HomeFeatures />

      <HomeProjection />

      <HomeFamiliar />
    </div>

    <!--
      On narrow screens the numbers come after the photo section rather than
      beside it. They sit outside the box above, so the section has let go of
      the screen before they arrive; inside it, the pinned section stayed put
      while they scrolled across its photo and avatars.
    -->
    <div class="bg-[#FBF7FF] px-5 pb-20 pt-4 md:px-10 lg:hidden">
      <HomeStats auto />
    </div>

    <HomePillar />

    <HomePricing />

    <HomeTestimonials />

    <!--
      One box for these, so the last section can sit pinned under the church
      rows and then under the footer. The footer is pulled up over the space
      the section leaves after itself (see .footer-over in app.vue).
    -->
    <div class="relative">
      <HomeChurches />

      <HomeCta />
    </div>
  </div>
</template>

<script setup>
import { PhCaretRight } from "@phosphor-icons/vue"
import { trustpilot } from "~/data/trustpilot"
const { mergeUtmsIntoUrl } = useUtm()
const heroText = ref(null)
const stage = ref(null)

const subcopy =
  "Free church presentation software for congregations under 1,000. Simple enough for this Sunday."

// On load the headline, then the subtext, come into focus word by word (see
// the delays and staggers on their RevealText).
const mounted = ref(false)

// True while the text writes in and the button fades in after it. The slots
// stop clipping meanwhile, so the blurred letters aren't cut off square.
const entering = ref(true)
const ENTRANCE_MS = 2600 // when the subtext's last word is sharp
let entranceTimer = 0
// The slide wall waits for the text to settle, then sweeps in with the button.
const textSettled = ref(false)
const TEXT_MS = 1900 // when the text reads as settled
let textTimer = 0

const badge = ref(null)
const heading = ref(null)
const subtext = ref(null)
const cta = ref(null)

// 0 while the hero is untouched, 1 once the horizon has covered it. The hero
// stays pinned for 1.3 screens of scrolling while this runs.
const progress = ref(0)

// The horizon starts just below the screen and rises to cover it; its white
// part begins 80% of a screen down its height, so it ends 12svh above the top.
// It rises fast enough that the screen is white before the features section
// (80svh up into this stage) climbs into view, so that section's top edge
// never cuts across the purple.
const horizonY = computed(() => 100 - 190 * progress.value)

const navTheme = useState("navTheme", () => "dark")

const clamp01 = (v) => Math.min(1, Math.max(0, v))

// The headline, then the subtext and button, slide up out of their slots one
// after another during the first part of the scroll.
const EXIT_START = 0.015
const EXIT_LENGTH = 0.17
const EXIT_STAGGER = 0.04

let lines = []
let frame = 0

const update = () => {
  frame = 0
  const el = stage.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const travel = el.offsetHeight - window.innerHeight
  progress.value = clamp01(-rect.top / travel)

  const items = [badge.value, ...lines, subtext.value, cta.value]
  items.forEach((item, i) => {
    if (!item) return
    const t = clamp01(
      (progress.value - EXIT_START - i * EXIT_STAGGER) / EXIT_LENGTH
    )
    const eased = t * t * (3 - 2 * t)
    item.style.transform = eased ? `translateY(${-118 * eased}%)` : ""
  })

  // The bar goes light once the white part of the horizon reaches it.
  navTheme.value = progress.value > 0.82 ? "light" : "dark"
}

const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(update)
}

// Leads with the brand (most clicks are brand searches) and names the category
// people search for, which the old "run your church media projection easily" did not.
const seoTitle = "Cloud of Worship: Free Church & Worship Presentation Software"
const seoDescription =
  "Free church presentation software that runs in your browser. Put Bible verses, worship lyrics, hymns and videos on screen, even when the Wi-Fi drops."

const SITE_URL = "https://cloudofworship.com"
// The Teams price in the structured data is the live one from the billing API.
// Until it loads the Teams offer is left out, because an offer needs a price
// and a guessed one would go stale when a billing switch changes it.
const { usdMonthly } = useTeamsPrice("home_pricing")
const teamsOffer = computed(() => {
  if (usdMonthly.value === null) return []
  const price = String(usdMonthly.value)
  return [
    {
      "@type": "Offer",
      name: "Teams",
      price,
      priceCurrency: "USD",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price,
        priceCurrency: "USD",
        unitCode: "MON",
      },
    },
  ]
})

useHead(() => ({
  title: seoTitle,
  script: [
    {
      key: "home-ld",
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: "Cloud of Worship",
            url: SITE_URL,
            logo: `${SITE_URL}/cow-logo-square.jpg`,
            sameAs: [
              "https://www.facebook.com/cloudofworshipapp/",
              "https://www.instagram.com/cloudofworshipapp/",
              "https://www.youtube.com/@CloudofWorshipApp",
            ],
          },
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: "Cloud of Worship",
            url: SITE_URL,
            publisher: { "@id": `${SITE_URL}/#organization` },
          },
          {
            "@type": "SoftwareApplication",
            name: "Cloud of Worship",
            url: SITE_URL,
            description: seoDescription,
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web browser, Windows",
            publisher: { "@id": `${SITE_URL}/#organization` },
            offers: [
              {
                "@type": "Offer",
                name: "Starter",
                price: "0",
                priceCurrency: "USD",
              },
              ...teamsOffer.value,
            ],
          },
        ],
      }),
    },
  ],
}))
useSeoMeta({
  title: seoTitle,
  ogTitle: seoTitle,
  description: seoDescription,
  ogDescription: seoDescription,
  ogSiteName: "Cloud of Worship",
  ogUrl: "https://cloudofworship.com",
  ogType: "website",
  ogLocale: "en_US",
})

useOgCard("home")

onMounted(() => {
  mounted.value = true
  entranceTimer = setTimeout(() => (entering.value = false), ENTRANCE_MS)
  textTimer = setTimeout(() => (textSettled.value = true), TEXT_MS)
  lines = heading.value
    ? [...heading.value.$el.querySelectorAll(".reveal-line-inner")]
    : []
  update()
  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("resize", onScroll)

  if (location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    useGtag()
  }
})

onBeforeUnmount(() => {
  clearTimeout(entranceTimer)
  clearTimeout(textTimer)
  cancelAnimationFrame(frame)
  window.removeEventListener("scroll", onScroll)
  window.removeEventListener("resize", onScroll)
  navTheme.value = "dark"
})
</script>

<style scoped>
/* The fade that keeps the wall from showing through the text is for layouts
   that stack the text under the wall: phones, and tablets held upright. Wide
   landscape screens put the wall beside the text instead (see isWide in
   HeroSlideWall). */
@media (min-width: 768px) and (orientation: landscape) {
  .stack-fade {
    display: none;
  }
}

.exit-slot {
  overflow: hidden;
}
/* Each headline line slides up out of its own slot (RevealText's lines) on
   the way out. Focus text leaves its slots unclipped, so clip them again
   once the text has written in. */
.hero:not(.entering) :deep(.reveal-line) {
  overflow: hidden;
}
.exit-slot > * {
  will-change: transform;
}

/* The headline is rendered already revealed (RevealText's `immediate`), so
   its words come into focus from the first paint instead of waiting for the
   page's JavaScript; hiding it until mount cost phones seconds of LCP. The
   button fades in once the text has settled (see .hero-cta). */
.entering .exit-slot {
  overflow: visible;
}
.hero-cta {
  animation: fade-in 0.6s ease-out 1.9s backwards;
}
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hero-cta {
    animation: none;
  }
}

/* The Trustpilot badge over the headline: a dark glossy pill whose border
   carries a light sweeping round it, with a shine passing over the text. The
   arrow slides in on hover. */
@property --badge-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}
.hero-badge {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px 8px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
  color: #fff;
  background: linear-gradient(180deg, #1d1d21 0%, #0c0c0e 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.6),
    0 10px 28px -12px rgba(0, 0, 0, 0.9);
  transition: box-shadow 0.3s ease;
}
@media (min-width: 768px) {
  .hero-badge {
    font-size: 13px;
  }
}
/* The border: a faint ring with one bright arc travelling round it. */
.hero-badge::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  padding: 1px;
  border-radius: inherit;
  background: conic-gradient(
    from var(--badge-angle),
    rgba(255, 255, 255, 0.12) 0deg,
    rgba(255, 255, 255, 0.12) 230deg,
    rgba(192, 132, 252, 0.7) 290deg,
    #ffffff 318deg,
    rgba(255, 255, 255, 0.12) 350deg
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;
  animation: badge-spin 5s linear infinite;
}
/* The gloss: light catching the top half of the pill. */
.hero-badge::after {
  content: "";
  position: absolute;
  inset: 1px;
  z-index: -1;
  border-radius: inherit;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.09) 0%,
    rgba(255, 255, 255, 0) 55%
  );
  pointer-events: none;
}
.hero-badge:hover {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    inset 0 -1px 0 rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(255, 255, 255, 0.06),
    0 10px 32px -10px rgba(139, 92, 246, 0.45);
}
.badge-star {
  width: 13px;
  height: 13px;
  flex: none;
  color: #00b67a;
}
.badge-text {
  background: linear-gradient(110deg, #a1a1aa 40%, #ffffff 50%, #a1a1aa 60%);
  background-size: 250% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: badge-shine 5s linear infinite;
}
.badge-arrow {
  width: 0;
  height: 13px;
  flex: none;
  margin-left: -8px;
  opacity: 0;
  color: #fff;
  transform: translateX(-4px);
  transition:
    width 0.25s ease,
    margin 0.25s ease,
    opacity 0.2s ease,
    transform 0.25s ease;
}
.hero-badge:hover .badge-arrow,
.hero-badge:focus-visible .badge-arrow {
  width: 13px;
  margin-left: 0;
  opacity: 1;
  transform: none;
}
@keyframes badge-spin {
  to {
    --badge-angle: 360deg;
  }
}
/* The shine crosses in the first half, then rests off the right edge. */
@keyframes badge-shine {
  0% {
    background-position: 100% 0;
  }
  50%,
  100% {
    background-position: 0% 0;
  }
}
/* Fades in with the headline, once the page is live. */
.hero:not(.mounted) .hero-badge {
  opacity: 0;
}
.hero.mounted .hero-badge {
  animation: fade-in 0.6s ease-out 0.1s backwards;
}
@media (prefers-reduced-motion: reduce) {
  .hero-badge::before,
  .badge-text,
  .hero.mounted .hero-badge {
    animation: none;
  }
}

/* Bowl-shaped: the edge sits higher at the sides than in the middle, like the
   rim of a planet seen from just above it. The ellipse is wider than the
   screen so its top edge stays clear all the way across. It settles on pure
   white before the ellipse ends, so the light navbar and the white features
   section meet it without a lavender band between them. */
.horizon {
  will-change: transform;
  background: radial-gradient(
    ellipse 110% 32% at 50% 0%,
    rgba(16, 16, 16, 0) 0%,
    rgba(16, 16, 16, 0) 52%,
    rgba(30, 10, 52, 0.92) 64%,
    #4c1d95 72%,
    #8a41c9 79%,
    #d8b4fe 86%,
    #f6e8ff 92%,
    #ffffff 97%
  );
}
</style>
