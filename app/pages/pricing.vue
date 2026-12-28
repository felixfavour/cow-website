<template>
  <div class="page pricing-page relative -mt-[60px] overflow-x-clip bg-[#101010] md:-mt-[76px]">
    <!--
      Everything above the last section in one opaque layer. That section is
      pinned to the bottom of the screen from the start, so without this it
      would show through and paint over the top of the page.
    -->
    <div class="relative z-[1] bg-[#101010]">
      <!-- HERO -->
      <section class="relative px-5 pb-16 pt-[140px] text-center md:pb-[70px] md:pt-[236px]">
        <RevealText
          as="h1"
          :lines="['Cloud of Worship is free', 'Yes, without watermarks!']"
          by="words"
          effect="focus"
          immediate
          :stagger="0.08"
          class="pricing-title mx-auto font-bold text-white"
        />
        <p class="mx-auto mt-4 max-w-[440px] text-[16px] leading-[1.2] text-[#B7B7B7]">
          We believe every congregation deserves access to quality and affordable
          tools to enhance their worship experience.
        </p>
      </section>

      <!-- PLANS -->
      <section class="plans relative z-[1] mx-auto rounded-[28px] bg-[#F8F9FB] px-3 pb-10 pt-[35px] md:rounded-[48px] md:px-8 md:pb-[53px] lg:px-[66px]">
        <div class="flex justify-center">
          <PillTabs
            v-model="cycle"
            :tabs="cycles"
            label="Billing period"
            id-prefix="pricing-billing"
            class="border border-[#9BA3B2] !bg-[#F8F9FB]"
          />
        </div>
        <p class="sr-only">{{ bothPrices }}</p>

        <!-- With three plans the table scrolls sideways on a phone rather than squeezing. -->
        <div class="compare-scroll mt-[3px]" :class="{ wide: plans.length > 2 }">
        <div
          class="compare overflow-hidden rounded-[24px] bg-white md:rounded-[36px]"
          :style="{ '--plans': plans.length }"
          role="table"
          aria-label="Compare plans"
        >
          <!-- Plan names -->
          <div class="row head" role="row">
            <div class="cell label hidden md:flex" role="columnheader">
              <span class="label-text mt-auto">What’s included</span>
            </div>
            <div v-for="plan in plans" :key="plan.key" class="cell plan-cell" :class="{ teams: plan.teams, plus: plan.plus }" role="columnheader">
              <span
                v-if="plan.teams"
                class="badge mb-[6px] rounded-full bg-[#E5CBFF] px-[7px] py-[3px] text-[11px] font-medium uppercase leading-[16px] tracking-[0.04em] text-[#8A41C9]"
              >
                Recommended
              </span>
              <span class="plan-name font-bold text-[#1A1F2E]">{{ plan.name }}</span>
              <span class="mt-1 max-w-[280px] text-[14px] leading-[1.25] text-[#1A1F2E] md:text-[16px]">
                <template v-for="(part, k) in withPillarLink(plan.description)" :key="k"
                  ><a v-if="part.link" href="/pillar" class="pillar-link">{{ part.text }}</a
                  ><template v-else>{{ part.text }}</template></template
                >
              </span>
            </div>
          </div>

          <!-- Prices -->
          <div class="row" role="row">
            <div class="cell label hidden md:flex" role="rowheader">
              <span class="label-text my-auto">Plan</span>
            </div>
            <div v-for="plan in plans" :key="plan.key" class="cell plan-cell" :class="{ teams: plan.teams, plus: plan.plus }" role="cell">
              <div class="price-box">
                <Transition name="price" mode="out-in">
                  <p :key="plan.price.whole + plan.price.cents" class="price font-bold text-[#1A1F2E]" :class="{ long: longPrices }">
                    <span class="sr-only">{{ plan.price.whole }}{{ plan.price.cents ? "." + plan.price.cents : "" }}</span>
                    <span aria-hidden="true">{{ plan.price.whole }}</span
                    ><span v-if="plan.price.cents" class="price-cents" aria-hidden="true">.{{ plan.price.cents }}</span>
                  </p>
                </Transition>
              </div>
              <p class="mt-1 text-[12px] font-medium uppercase leading-[16px] tracking-[0.04em] text-[#6E7787]">
                {{ plan.price.billed }}
              </p>
              <a :href="plan.url" class="pill-btn plan-btn mt-4 w-full max-w-[287px]">Get started</a>
            </div>
          </div>

          <!-- Features, one row per group -->
          <div
            v-for="(group, i) in groups"
            :key="group.label"
            class="row"
            :class="{ tinted: i % 2 === 0 }"
            role="row"
          >
            <div class="cell label" role="rowheader">
              <span class="label-text">{{ group.label }}</span>
            </div>
            <div
              v-for="(plan, p) in plans"
              :key="plan.key"
              class="cell features"
              :class="{ teams: plan.teams, plus: plan.plus }"
              role="cell"
            >
              <span class="sr-only">{{ plan.name }}:</span>
              <p v-if="!group.plans[p].length" class="text-[#5D6270]">Not included</p>
              <ul v-else class="flex flex-col gap-[18px] md:gap-5">
                <li v-for="item in group.plans[p]" :key="item" class="flex items-start gap-[10px] md:gap-4">
                  <PhSealCheck class="mt-[-1px] h-[22px] w-[22px] flex-none text-[#1A1F2E]" aria-hidden="true" />
                  <span>
                    <template v-for="(part, k) in withPillarLink(item)" :key="k"
                      ><a v-if="part.link" href="/pillar" class="pillar-link">{{ part.text }}</a
                      ><template v-else>{{ part.text }}</template></template
                    >
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
        </div>
        <!-- The line keeps its height, so nothing moves when gifts turn out to be on. -->
        <p class="mt-8 min-h-[24px] text-center text-[16px] leading-[1.5] text-[#5D6270]">
          <template v-if="giftsOn">
            Know a church that should have this?
            <a href="/gift" class="gift-link">Gift them a year of Teams</a>
          </template>
        </p>
      </section>

      <!--
        Under the plans: a bowl of brand purple fading to white, rising from
        behind the card. Its edges are blurred so they melt into the dark page at
        the sides; the white carries on below it for as long as the page does,
        then fades back to dark into the footer.
      -->
      <div class="relative">
        <svg
          class="glow pointer-events-none absolute left-1/2 top-[-387px] -translate-x-1/2"
          viewBox="-180 1799 1800 801"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pricing-glow" x1="720" y1="1899" x2="720" y2="2646.59" gradientUnits="userSpaceOnUse">
              <stop stop-color="#8A41C9" />
              <stop offset="0.444625" stop-color="#F6E8FF" />
              <stop offset="0.513141" stop-color="#F8EDFF" />
              <stop offset="0.549202" stop-color="#fff" />
            </linearGradient>
            <filter id="pricing-glow-blur" x="-180" y="1799" width="1800" height="1121" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="50" />
            </filter>
          </defs>
          <path
            filter="url(#pricing-glow-blur)"
            fill="url(#pricing-glow)"
            d="M-80 1899L-30.7225 1923.76C459.062 2169.91 1038.33 2160.65 1520 1899V2820H-80V1899Z"
          />
        </svg>
        <div class="glow-fill pointer-events-none absolute bottom-0 left-1/2 top-[414px] -translate-x-1/2" aria-hidden="true"></div>

        <!-- TRUSTED BY -->
        <section class="relative pt-[120px] md:pt-[220px]">
          <h2 class="trusted-title mb-8 text-center font-bold text-[#1A1F2E] md:mb-[34px]">Trusted By</h2>
          <HomeChurches light />
        </section>

        <!-- Where Teams money goes -->
        <HomeMission class="relative" />
      </div>
    </div>

    <!--
      The home page's last section, pinned under the glow until it slides off,
      then covered by the footer (see .footer-over in app.vue).
    -->
    <HomeCta medium="pricing_cta" />
  </div>
</template>

<script setup>
import { PhSealCheck } from "@phosphor-icons/vue"
import pricing from "~/data/pricing.json"


useOgCard("pricing")

const { mergeUtmsIntoUrl } = useUtm()
const {
  cycle,
  cycles,
  symbol,
  price,
  bothPrices,
  planUrl,
  usdMonthlyLabel,
  hasPlus,
  plusPrice,
  plusUrl,
} = useTeamsPrice("pricing_table")

// The price in the description is the live one from the billing API. Until the
// plans load (a crawler that doesn't run scripts, or a refused server fetch)
// it says nothing about price rather than a number that may be stale.
const description = computed(
  () =>
    "Cloud of Worship is free for one operator: Bible verses, hymns, song lyrics and offline use, no watermark. " +
    (usdMonthlyLabel.value
      ? `Teams starts at ${usdMonthlyLabel.value} a month.`
      : "Teams adds collaboration for your whole team. Compare plans.")
)

useHead({
  title: "Cloud of Worship Pricing: Free Plan and Teams",
})
useSeoMeta({
  title: "Cloud of Worship Pricing: Free Plan and Teams",
  ogTitle: "Cloud of Worship Pricing: Free Plan and Teams",
  description,
  ogDescription: description,
  ogSiteName: "Cloud of Worship",
  ogUrl: "https://cloudofworship.com/pricing",
  ogType: "website",
  ogLocale: "en_US",
})


// Shown only while gifts can be bought.
const giftsOn = ref(false)
const { getOptions } = useGift()
onNuxtReady(async () => {
  giftsOn.value = await getOptions().then((o) => o.enabled, () => false)
})

// "Pillar" in a plan or feature line links to its page.
const withPillarLink = (text) =>
  text
    .split(/(Pillar)/)
    .filter(Boolean)
    .map((part) => ({ text: part, link: part === "Pillar" }))

// "UGX 26,350" is too wide for a column at full size. All the columns step down
// together, so the prices still line up.
const longPrices = computed(() =>
  [price.value, plusPrice.value].some((p) => p.whole.length > 7)
)

const plans = computed(() => [
  {
    key: "starter",
    name: pricing.plans.free.name,
    description: pricing.plans.free.description,
    price: { whole: `${symbol.value}0`, cents: "", billed: "Free forever" },
    url: mergeUtmsIntoUrl(
      "https://app.cloudofworship.com/signup?utm_source=marketing_website&utm_medium=pricing_table"
    ),
  },
  {
    key: "teams",
    teams: true,
    name: pricing.plans.teams.name,
    description: pricing.plans.teams.description,
    price: price.value,
    url: planUrl.value,
  },
  // Only while the API lists Plus, which it does while the Plus checkout
  // switch is on.
  ...(hasPlus.value
    ? [
        {
          key: "plus",
          plus: true,
          name: "Teams Plus",
          description:
            "For churches that want the most from Pillar, with more people and more storage.",
          price: plusPrice.value,
          url: plusUrl.value,
        },
      ]
    : []),
])

// What each plan includes: Starter, Teams, then Teams Plus. Teams and Plus list
// only what they add. The Plus list only shows while Plus is on sale.
const groups = computed(() => [
  {
    label: "Best for",
    plans: [
      ["Churches with a single steward"],
      ["Churches needing collaboration tools for multiple stewards"],
      ["Churches that want the most from Pillar, with more people and more storage"],
    ],
  },
  {
    label: "Pillar",
    plans: [
      [],
      ["Pillar, your planning partner"],
      [
        "Pillar at full strength, with a bigger allowance",
        "Turn photos of your notes into slides with Pillar",
      ],
    ],
  },
  {
    label: "Streaming",
    plans: [
      ["Livestream URL for OBS or vMix (10 sessions a month)"],
      ["Livestream URL for OBS or vMix, including to YouTube, with no session limit"],
      [
        "Everything in Teams plus",
        "Go live on YouTube straight from Cloud of Worship, with no other software",
      ],
    ],
  },
  {
    label: "Bible Access",
    plans: [
      [
        "Display passages offline",
        "Full-text Bible search offline",
        "Multiple translations (English, Spanish, Igbo, Yoruba, Hausa, etc)",
        "Quick scripture lookup (e.g., Gen 1:1)",
        "Sermon transcription with voice commands (10 minutes to try it)",
      ],
      [
        "Everything in Starter plus",
        "Sermon transcription with voice commands (3 hours a week, unused minutes roll over)",
      ],
      [
        "Everything in Teams plus",
        "Sermon transcription with voice commands (6 hours a week)",
      ],
    ],
  },
  {
    label: "Hymns & Lyrics",
    plans: [
      [
        "Add & display your own song lyrics",
        "Access over 3,000+ hymns offline",
        "Personal library to save songs & slides",
      ],
      [
        "Everything in Starter plus",
        "Access growing library (17,000+ songs)",
        "Create dynamic text slides",
      ],
      ["Everything in Teams"],
    ],
  },
  {
    label: "Media Support",
    plans: [
      [
        "Slide backgrounds",
        "Slide modifications: blur, brightness, font styles",
        "Slide, lyrics, and verse transitions",
        "Add images, audio and local video files",
        "Live output display",
        "One live countdown per schedule",
        "Media playback controls",
      ],
      [
        "Everything in Starter plus",
        "External video playback (YouTube/Vimeo)",
        "Slide overlays (snow, confetti, etc.)",
        "Banners & alerts",
        "Multiple live countdowns per schedule",
        "Stage display with a service timer and private countdown",
      ],
      ["Everything in Teams"],
    ],
  },
  {
    label: "Collaboration",
    plans: [
      ["Real-time sync", "Up to 5 service schedules"],
      [
        "Everything in Starter plus",
        "Workspace invitations for up to 8 people",
        "Live editing across multiple devices",
        "Mobile operator app for phones and tablets",
        "Unlimited service schedules",
      ],
      ["Everything in Teams plus", "Up to 12 people in your workspace (8 on Teams)"],
    ],
  },
  {
    label: "Features & Tools",
    plans: [
      [
        "Quick actions to access all features",
        "Light/dark mode",
        "Customer support",
        "Community access",
        "Auto-sync with cloud",
        "Frequent updates",
        "Free storage (up to 500MB)",
      ],
      ["Everything in Starter plus", "Slide templates", "Free storage up to 10GB"],
      ["Everything in Teams plus", "Free storage up to 20GB"],
    ],
  },
])

onMounted(() => {
  if (location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    useGtag()
  }
})
</script>

<style scoped>
.pricing-title {
  font-size: clamp(44px, 5.2vw, 75px);
  line-height: 0.96;
  letter-spacing: -0.01em;
}
.plan-name,
.label-text,
.price,
.price span,
.trusted-title {
  font-family: var(--heading-font);
}

/* The glow is drawn at the design's 1440px width (1800px with its blurred
   margins) and widens with the page. The fill below it carries on the white
   down to the end of the page; its sides sit outside the screen. */
.glow,
.glow-fill {
  width: max(125vw, 1800px);
}
.glow {
  height: 801px;
}
.glow-fill {
  background: #fff;
}

.plans {
  width: calc(100% - 24px);
  max-width: 1381px;
}
@media (min-width: 768px) {
  .plans {
    width: calc(100% - 60px);
  }
}

/* ---- The comparison ---- */
/* Narrow screens: each group's name across the top, the two plans beside each
   other under it. Wider: the names get a column of their own on the left. */
.row {
  display: grid;
  grid-template-columns: repeat(var(--plans, 2), minmax(0, 1fr));
  border-top: 1px solid rgba(26, 31, 46, 0.1);
}
.row.head {
  border-top: 0;
}
@media (min-width: 768px) {
  .row {
    grid-template-columns: minmax(0, 0.78fr) repeat(var(--plans, 2), minmax(0, 1fr));
  }
}
/* Three plans: on a phone the table scrolls sideways instead of squeezing. */
.compare-scroll.wide {
  overflow-x: auto;
  border-radius: 24px;
}
.compare-scroll.wide .compare {
  min-width: 640px;
}
@media (min-width: 768px) {
  .compare-scroll.wide {
    overflow-x: visible;
  }
  .compare-scroll.wide .compare {
    min-width: 0;
  }
}


.cell {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.cell.label {
  grid-column: 1 / -1;
  padding: 18px 16px 0;
}
@media (min-width: 768px) {
  .cell.label {
    grid-column: auto;
    padding: 28px 24px 28px 56px;
  }
}
.label-text {
  font-size: 20px;
  line-height: 1.2;
  font-weight: 700;
  color: #1a1f2e;
}
@media (min-width: 768px) {
  .label-text {
    font-size: 24px;
  }
}

/* The Teams column is lavender all the way down. */
.teams {
  background: #f8edff;
}
/* Every other group is tinted, outside the Teams column. */
.row.tinted {
  background: #fdfaff;
}
.row.tinted .cell.teams {
  background: #f8edff;
}
/* Teams Plus is white, so Teams stays the one lavender column. */
.plus,
.row.tinted .cell.plus {
  background: #fff;
}
.gift-link {
  font-weight: 500;
  color: #8a41c9;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.pillar-link {
  text-decoration: underline;
  text-decoration-color: rgba(138, 65, 201, 0.6);
  text-underline-offset: 3px;
}
.pillar-link:hover {
  color: #8a41c9;
}
/* The group name sits on the white (or tint), not on the lavender. */
.row .cell.label {
  background: transparent;
}

.plan-cell {
  align-items: center;
  text-align: center;
  padding: 24px 12px 28px;
}
@media (min-width: 768px) {
  .plan-cell {
    padding: 24px 24px 24px;
  }
  .head .plan-cell {
    justify-content: flex-end;
    padding-top: 24px;
    padding-bottom: 30px;
  }
}
.plan-name {
  font-size: 24px;
  line-height: 1.1;
}
@media (min-width: 768px) {
  .plan-name {
    font-size: 28px;
  }
}

.price-box {
  display: grid;
  place-items: center;
  height: 64px;
}
@media (min-width: 768px) {
  .price-box {
    height: 80px;
  }
}
.price {
  font-size: 48px;
  line-height: 1;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
@media (min-width: 768px) {
  .price {
    font-size: clamp(44px, 5.7vw, 64px);
  }
}
.price.long {
  font-size: 40px;
}
@media (min-width: 768px) {
  .price.long {
    font-size: clamp(34px, 4.4vw, 64px);
  }
}
.price-cents {
  font-size: 0.45em;
  vertical-align: 0.95em;
  margin-left: 0.04em;
}
.plan-btn {
  height: 40px;
  font-size: 14px;
}

.features {
  padding: 16px 12px 24px;
  font-size: 14px;
  line-height: 1.25;
  color: #1a1f2e;
}
@media (min-width: 768px) {
  .features {
    padding: 28px 32px 30px;
    font-size: 16px;
  }
}

.trusted-title {
  font-size: 24px;
  line-height: 1.2;
}

/* The price blurs out and back in when the billing period changes. */
.price-enter-active,
.price-leave-active {
  transition:
    opacity 0.2s ease,
    filter 0.2s ease,
    transform 0.2s ease;
}
.price-enter-from,
.price-leave-to {
  opacity: 0;
  filter: blur(8px);
  transform: translateY(6px);
}
</style>
