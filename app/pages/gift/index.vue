<template>
  <main ref="page" class="gift-night relative -mt-[60px] md:-mt-[76px]">
    <GiftWrapped v-if="paid" :checkout-id="paid" method="overlay" :order="order" :origin="cardWas" />

    <template v-else>
      <section class="hero">
        <RevealText
          as="h1"
          :lines="['Know a church', 'that should have this?']"
          by="words"
          effect="focus"
          immediate
          :stagger="0.07"
          class="hero-title font-bold text-white"
        />
        <p class="hero-lead">Gift them a year of Cloud of Worship Teams.</p>

        <!-- The poster's own arrangement, sized as one picture. -->
        <div class="stage" aria-hidden="true">
          <img class="photo giver" src="/images/gift/giver.webp" width="394" height="466" alt="" draggable="false" />
          <img class="photo singer" src="/images/gift/singer.webp" width="394" height="466" alt="" draggable="false" />
          <div class="stage-card"><GiftCard compact /></div>
        </div>

        <a href="#give" class="pill-btn hero-btn" @click.prevent="toForm">Gift Teams to a church</a>
      </section>

      <section id="give" class="give">
        <div class="give-inner">
          <div class="preview">
            <h2 class="section-title text-[#1A1F2E]">Fill in the card.</h2>
            <div ref="cardSlot" class="preview-card">
              <GiftCard :tier="order.tier" :from="order.giverName" :note="order.note.trim()" />
            </div>
            <p class="preview-note">No wrapping paper needed. We checked.</p>
          </div>

          <div v-if="closed" class="shut">
            <h3>Gifts open soon.</h3>
            <p>
              Want to give one now? Write to
              <a href="mailto:hello@cloudofworship.com?subject=Gift%20Teams%20to%20a%20church">hello@cloudofworship.com</a>
              and we’ll sort it out with you.
            </p>
          </div>
          <div v-else-if="failed" class="shut">
            <h3>We couldn’t load the prices.</h3>
            <p>Check your connection, then try again.</p>
            <button type="button" class="pill-btn" @click="load">Try again</button>
          </div>
          <GiftForm v-else v-model="order" :options="options" @paid="onPaid" />
        </div>
      </section>

      <section class="band">
        <h2 class="section-title text-white" data-rise>How it works.</h2>
        <ol class="steps">
          <li v-for="(step, i) in steps" :key="step.title" data-rise>
            <span class="step-number" aria-hidden="true">{{ i + 1 }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </li>
        </ol>
      </section>

      <section class="band inside">
        <h2 class="section-title text-white" data-rise>What’s inside.</h2>
        <ul class="contents">
          <li v-for="item in inside" :key="item.text" data-rise>
            <component :is="item.icon" :size="26" aria-hidden="true" />
            <span>{{ item.text }}</span>
          </li>
        </ul>
      </section>

      <section class="band questions">
        <h2 class="section-title text-white" data-rise>Good questions.</h2>
        <div class="answers">
          <details v-for="q in questions" :key="q.ask" data-rise>
            <summary>{{ q.ask }}<PhPlus :size="20" aria-hidden="true" /></summary>
            <p>{{ q.answer }}</p>
          </details>
        </div>
      </section>

      <section class="closing">
        <h2 class="closing-title" data-rise>Sunday’s coming. Give them a hand.</h2>
        <a href="#give" class="pill-btn pill-btn-dark" data-rise @click.prevent="toForm">Gift {{ plan.name }} to a church</a>
      </section>
    </template>
  </main>
</template>

<script setup lang="ts">
import { PhBookOpenText, PhBroadcast, PhCloud, PhMicrophone, PhPlus, PhSparkle, PhUsersThree } from "@phosphor-icons/vue"

const title = "Gift Cloud of Worship Teams to a Church"
const description =
  "Give a church a year of Cloud of Worship Teams. Pay once, send them the link, and they’re ready for Sunday."
useHead({ title })
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogSiteName: "Cloud of Worship",
  ogType: "website",
})
useOgCard("gift")

const page = ref<HTMLElement>()
useRise(page)

const { getOptions } = useGift()
const capture = useSiteCapture()

const options = ref<GiftOptions | null>(null)
const failed = ref(false)
const closed = computed(() => options.value?.enabled === false)
const order = ref<GiftOrder>({ tier: "teams", currency: "", giverName: "", giverEmail: "", note: "", churchEmail: "" })
const plan = computed(() => GIFT_TIERS[order.value.tier])

const load = async () => {
  failed.value = false
  try {
    const found = await getOptions()
    options.value = found
    if (!order.value.currency) {
      order.value.currency = found.prices[found.currency] ? found.currency : Object.keys(found.prices)[0] ?? ""
    }
  } catch {
    failed.value = true
  }
}
onMounted(() => {
  load()
  capture("GIFT_PAGE_VIEWED", {}, 5)
})

const toForm = () => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
  document.getElementById("give")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" })
}

// Paid in the overlay: the page gives way to the card, which travels from where
// it was. The address changes too, so a refresh still finds the gift.
const paid = ref("")
const cardSlot = ref<HTMLElement>()
const cardWas = ref<DOMRect>()
const onPaid = (checkoutId: string) => {
  const box = cardSlot.value?.getBoundingClientRect()
  // Only from somewhere they could see it.
  if (box && box.bottom > 0 && box.top < window.innerHeight) cardWas.value = box
  paid.value = checkoutId
  window.scrollTo({ top: 0, behavior: "instant" })
  history.replaceState(history.state, "", `/gift/thanks?checkout_id=${encodeURIComponent(checkoutId)}`)
}

const steps = [
  { title: "Fill in the card", text: "Pick a plan and write them a note. It takes a minute." },
  { title: "Pay once", text: "You get a gift link straight away, and a copy by email." },
  { title: "Send the link", text: "They open it, sign in and claim it. It’s on before Sunday." },
]

const inside = computed(() => [
  { icon: PhUsersThree, text: `${plan.value.people} people preparing Sunday together` },
  { icon: PhCloud, text: `${plan.value.storage} for photos, videos and slides` },
  { icon: PhMicrophone, text: `${plan.value.hours} hours of sermon transcription a week` },
  { icon: PhBookOpenText, text: "17,000+ songs, ready for the screen" },
  { icon: PhBroadcast, text: "A livestream link for OBS or vMix, with no session limit" },
  { icon: PhSparkle, text: "Pillar, their planning partner" },
])

const questions = [
  {
    ask: "They’ve never used Cloud of Worship. Is that fine?",
    answer: "Yes. They sign up free from your link, then claim the gift. It takes a few minutes.",
  },
  {
    ask: "What if they’re already on Teams?",
    answer: "Your year is added after the time they’ve paid for. Their own renewal stops, so they aren’t charged during it.",
  },
  {
    ask: "Will I be charged again?",
    answer: "No. It’s one payment for one year. When the year ends, the church decides what’s next.",
  },
  {
    ask: "What if nobody claims it?",
    answer: "The link never expires. If you change your mind before it’s claimed, write to hello@cloudofworship.com and we’ll refund you.",
  },
]
</script>

<style scoped>
.hero {
  padding: 128px 20px 72px;
  text-align: center;
}
.hero-title {
  font-size: clamp(46px, 8.4vw, 116px);
  font-weight: 800;
  line-height: 0.98;
}
.hero-lead {
  margin-top: 18px;
  font-size: clamp(18px, 1.7vw, 22px);
  line-height: 1.35;
  color: #d9d5e6;
  animation: settle 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 0.45s backwards;
}
.stage {
  container-type: inline-size;
  position: relative;
  width: min(100%, 620px);
  aspect-ratio: 1010 / 606;
  margin: 40px auto 0;
  user-select: none;
  cursor: default;
}
/* Positions are shares of the poster's 1010px stage. */
.photo {
  position: absolute;
  top: 1.6cqw;
  width: 42cqw;
  height: 49.6cqw;
  border: 0.8cqw solid #fff;
  border-radius: 3.6cqw;
  object-fit: cover;
  background: #1a0a2b;
  pointer-events: none;
}
.giver {
  left: 2cqw;
  transform: rotate(-6deg);
  animation: deal-left 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.25s backwards;
}
.singer {
  right: 2cqw;
  transform: rotate(6deg);
  animation: deal-right 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.33s backwards;
}
.stage-card {
  position: absolute;
  left: 15.4cqw;
  top: 30.4cqw;
  width: 69.2cqw;
  text-align: left;
  animation: rise 1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.55s backwards;
}
.hero-btn {
  height: 56px;
  margin-top: 40px;
  padding: 0 34px;
  font-size: 18px;
  font-weight: 600;
}
@keyframes settle {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
}
@keyframes deal-left {
  from {
    opacity: 0;
    transform: translate(22cqw, 6cqw) rotate(4deg);
  }
}
@keyframes deal-right {
  from {
    opacity: 0;
    transform: translate(-22cqw, 6cqw) rotate(-4deg);
  }
}
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(12cqw);
  }
}

.give {
  padding: 0 8px;
  scroll-margin-top: 76px;
}
.give-inner {
  display: grid;
  gap: 40px;
  max-width: 1240px;
  margin: 0 auto;
  padding: 44px 16px 48px;
  border-radius: 28px;
  background: #f8f9fb;
}
.section-title {
  font-size: clamp(40px, 5vw, 64px);
  font-weight: 700;
  line-height: 1;
}
.preview {
  min-width: 0;
}
.preview-card {
  width: min(100%, 520px);
  margin-top: 26px;
}
.preview-note {
  margin-top: 26px;
  font-size: 15px;
  color: #5d6270;
}
@media (min-width: 768px) {
  .give-inner {
    padding: 64px 48px;
    border-radius: 48px;
  }
}
@media (min-width: 1024px) {
  .give-inner {
    grid-template-columns: 1fr 1fr;
    gap: 72px;
    padding: 72px 66px;
  }
  .preview {
    position: sticky;
    top: 120px;
    align-self: start;
  }
}
.shut {
  align-self: center;
  color: #1a1f2e;
}
.shut h3 {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.05;
}
.shut p {
  margin: 12px 0 22px;
  max-width: 420px;
  font-size: 17px;
  line-height: 1.45;
  color: #5d6270;
}
.shut a {
  color: #8a41c9;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.band {
  max-width: 1240px;
  margin: 0 auto;
  padding: 110px 24px 0;
}
.steps {
  display: grid;
  gap: 40px;
  margin-top: 40px;
}
.step-number {
  font-family: var(--heading-font);
  font-size: 64px;
  font-weight: 800;
  line-height: 1;
  color: #a855f7;
}
.steps h3 {
  margin-top: 12px;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.05;
  color: #fff;
}
.steps p {
  margin-top: 8px;
  max-width: 320px;
  font-size: 17px;
  line-height: 1.45;
  color: #c9c5d6;
}
.contents {
  display: grid;
  gap: 22px 48px;
  margin-top: 40px;
}
.contents li {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  font-size: 19px;
  line-height: 1.4;
  color: #fff;
}
.contents svg {
  flex: none;
  color: #c084fc;
}
@media (min-width: 768px) {
  .steps {
    grid-template-columns: repeat(3, 1fr);
  }
  .contents {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 1024px) {
  .inside,
  .questions {
    display: grid;
    grid-template-columns: 1fr 1.7fr;
    gap: 48px;
  }
  .contents,
  .answers {
    margin-top: 8px !important;
  }
}
.answers {
  margin-top: 28px;
}
details {
  border-radius: 20px;
  background: #ffffff0f;
  color: #fff;
}
details + details {
  margin-top: 10px;
}
summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px;
  border-radius: 20px;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.35;
  list-style: none;
  cursor: pointer;
}
summary::-webkit-details-marker {
  display: none;
}
summary:focus-visible {
  outline: 2px solid #c084fc;
  outline-offset: 2px;
}
summary svg {
  flex: none;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
}
details[open] summary svg {
  transform: rotate(45deg);
}
details p {
  max-width: 560px;
  padding: 0 22px 22px;
  font-size: 17px;
  line-height: 1.5;
  color: #c9c5d6;
}
details[open] p {
  animation: settle 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.closing {
  margin-top: 120px;
  padding: 100px 20px 112px;
  text-align: center;
  background: #a855f7;
}
.closing-title {
  max-width: 900px;
  margin: 0 auto 36px;
  font-size: clamp(52px, 9vw, 124px);
  font-weight: 800;
  line-height: 0.95;
  color: #0c0f19;
}
@media (prefers-reduced-motion: reduce) {
  .hero *,
  details p {
    animation: none !important;
  }
  summary svg {
    transition: none;
  }
}
</style>
