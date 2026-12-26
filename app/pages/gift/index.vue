<template>
  <main ref="page" class="gift-night relative -mt-[60px] md:-mt-[76px]">
    <GiftWrapped v-if="paid" :checkout-id="paid" method="overlay" :order="order" :origin="boxWas" />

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
        <p class="hero-lead">Someone there stays up late on Saturday so everyone can sing on Sunday. Give them a year of Teams.</p>

        <!-- Saturday night at the laptop, everyone singing on Sunday, and the gift
             between them. Sized as one picture. -->
        <div class="stage" aria-hidden="true">
          <img class="photo saturday" src="/images/gift/saturday.webp" width="780" height="910" alt="" draggable="false" />
          <img class="photo sunday" src="/images/gift/sunday.webp" width="780" height="910" alt="" draggable="false" />
          <div class="stage-card"><GiftEnvelope /></div>
        </div>

        <a href="#give" class="pill-btn hero-btn" @click.prevent="toForm">Gift Teams to a church</a>
      </section>

      <section id="give" class="give">
        <div class="give-inner">
          <div class="preview">
            <div class="preview-inner">
              <h2 class="section-title">Wrap their gift.</h2>
              <div class="status">
                <Transition name="focus" mode="out-in">
                  <p :key="status">{{ status }}</p>
                </Transition>
                <button v-if="touched" type="button" class="peek" @click="peek">{{ wrapped ? "Peek inside" : "Wrap it up" }}</button>
              </div>
              <div ref="boxSlot" class="art" data-rise>
                <GiftBox :tier="order.tier" :from="order.giverName" :note="order.note.trim()" :wrapped="wrapped" />
              </div>
            </div>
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
          <GiftForm v-else v-model="order" :options="options" @paid="onPaid" @picked="onPicked" @writing="onWriting" />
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
            <span><a v-if="item.pillar" href="/pillar" class="pillar-link">Pillar</a>{{ item.text }}</span>
          </li>
        </ul>
      </section>

      <section class="band questions">
        <h2 class="section-title text-white" data-rise>Good questions.</h2>
        <div class="answers">
          <details v-for="q in questions" :key="q.ask" data-rise>
            <summary @click="toggle">{{ q.ask }}<PhPlus :size="20" aria-hidden="true" /></summary>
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
      // The API knows the giver's country, so nobody has to choose.
      order.value.currency = found.prices[found.currency] ? found.currency : "USD"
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

// The box wraps itself once a plan is picked, opens again while they write on
// the card, and wraps back up when they stop.
const wrapped = ref(false)
const writing = ref(false)
const touched = ref(false)
let wrapTimer: ReturnType<typeof setTimeout>
const wrapIn = (ms: number) => {
  clearTimeout(wrapTimer)
  wrapTimer = setTimeout(() => (wrapped.value = true), ms)
}
const onPicked = () => {
  touched.value = true
  // Time to see the card turn over to the new plan. A wrapped box just changes paper.
  if (!wrapped.value && !writing.value) wrapIn(750)
}
const onWriting = (on: boolean) => {
  touched.value = true
  writing.value = on
  clearTimeout(wrapTimer)
  if (on) wrapped.value = false
  // Long enough to move from the name to the note without the lid coming down.
  else wrapIn(600)
}
const peek = () => {
  clearTimeout(wrapTimer)
  wrapped.value = !wrapped.value
  capture("GIFT_BOX_TOGGLED", { on: wrapped.value })
}
onBeforeUnmount(() => clearTimeout(wrapTimer))

const status = computed(() => {
  if (closed.value || failed.value) return "This is what lands on their side."
  if (writing.value) return "Say it like you’d say it to them."
  if (!touched.value) return "Pick a plan and watch it go in the box."
  if (!wrapped.value) return "Take a look before the lid goes on."
  if (!order.value.giverName) return "That’s a good-looking gift. Who’s it from?"
  if (!order.value.giverEmail) return "Tied with a bow. Where do we send your copy?"
  return "All wrapped. Someone’s Sunday is about to get easier."
})

// Paid in the overlay: the page gives way to the box, which travels from where
// it was. The address changes too, so a refresh still finds the gift.
const paid = ref("")
const boxSlot = ref<HTMLElement>()
const boxWas = ref<DOMRect>()
const onPaid = (checkoutId: string) => {
  const box = boxSlot.value?.getBoundingClientRect()
  // Only from somewhere they could see it.
  if (box && box.bottom > 0 && box.top < window.innerHeight) boxWas.value = box
  paid.value = checkoutId
  window.scrollTo({ top: 0, behavior: "instant" })
  history.replaceState(history.state, "", `/gift/thanks?checkout_id=${encodeURIComponent(checkoutId)}`)
}

const steps = [
  { title: "Wrap the gift", text: "Pick a plan and write them a note. It takes a minute." },
  { title: "Pay once", text: "You get a gift link straight away, and a copy by email." },
  { title: "Send the link", text: "They open it, sign in and claim it. It’s on before Sunday." },
]

const inside = computed(() => [
  {
    icon: PhSparkle,
    pillar: true,
    text:
      order.value.tier === "teams_plus"
        ? " at full strength, with photos of notes turned into slides"
        : ", their planning partner",
  },
  { icon: PhUsersThree, text: `${plan.value.people} people preparing Sunday together` },
  { icon: PhCloud, text: `${plan.value.storage} for photos, videos and slides` },
  { icon: PhMicrophone, text: `${plan.value.hours} hours of sermon transcription a week` },
  { icon: PhBookOpenText, text: "17,000+ songs, ready for the screen" },
  { icon: PhBroadcast, text: "A livestream link for OBS or vMix, with no session limit" },
])

// Answers grow open and shrink shut. Pressing again partway turns it round from
// where it is. With reduced motion the browser opens and closes them itself.
const growing = new WeakMap<HTMLElement, Animation>()
const toggle = (e: MouseEvent) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  e.preventDefault()
  const summary = e.currentTarget as HTMLElement
  const box = summary.parentElement as HTMLDetailsElement
  const from = box.offsetHeight
  growing.get(box)?.cancel()
  const opening = !box.open || box.hasAttribute("data-closing")
  box.open = true
  box.toggleAttribute("data-closing", !opening)
  const to = opening ? box.offsetHeight : summary.offsetHeight
  const grow = box.animate(
    [
      { height: `${from}px`, overflow: "hidden" },
      { height: `${to}px`, overflow: "hidden" },
    ],
    { duration: 400, easing: "cubic-bezier(.2,.7,.2,1)" }
  )
  growing.set(box, grow)
  grow.onfinish = () => {
    if (!opening) box.open = false
    box.removeAttribute("data-closing")
  }
}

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
  max-width: 560px;
  margin: 18px auto 0;
  text-wrap: balance;
  font-size: clamp(18px, 1.7vw, 22px);
  line-height: 1.35;
  color: #d9d5e6;
  animation: settle 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 0.45s backwards;
}
.stage {
  container-type: inline-size;
  position: relative;
  width: min(100% + 16px, 760px);
  aspect-ratio: 1010 / 726;
  margin: 40px 0 0 50%;
  translate: -50%;
  user-select: none;
  cursor: default;
}
.photo {
  position: absolute;
  top: 1.6cqw;
  width: 48cqw;
  height: 56cqw;
  border: 0.7cqw solid #fff;
  border-radius: 3.6cqw;
  object-fit: cover;
  background: #1a0a2b;
  pointer-events: none;
}
.saturday {
  left: 1cqw;
  transform: rotate(-6deg);
  animation: deal-left 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.25s backwards;
}
.sunday {
  right: 1cqw;
  transform: rotate(6deg);
  animation: deal-right 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.33s backwards;
}
.stage-card {
  position: absolute;
  left: 21cqw;
  top: 36.4cqw;
  width: 58cqw;
  text-align: left;
  animation: rise 1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.55s backwards;
}
/* A phone gives the envelope a bigger share, so its words stay readable. */
@media (max-width: 639px) {
  .stage {
    aspect-ratio: 1010 / 790;
  }
  .stage-card {
    left: 12cqw;
    top: 32cqw;
    width: 76cqw;
  }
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
  gap: 32px;
  max-width: 1240px;
  margin: 0 auto;
  padding: 8px 8px 40px;
  border-radius: 28px;
  background: #f8f9fb;
}
.section-title {
  font-size: clamp(40px, 5vw, 64px);
  font-weight: 700;
  line-height: 1;
}
/* The poster's purple, lit from two corners. */
.preview {
  min-width: 0;
  padding: 32px 20px 36px;
  border-radius: 22px;
  background: radial-gradient(90% 60% at 100% 0%, #c084fc 0%, transparent 70%),
    radial-gradient(90% 60% at 0% 100%, #9333ea 0%, transparent 75%), #a855f7;
  color: #0c0f19;
}
.preview-inner {
  max-width: 520px;
  margin: 0 auto;
}
.status {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  min-height: 48px;
  margin-top: 12px;
  font-size: 17px;
  line-height: 1.4;
}
.status p {
  text-wrap: balance;
}
.peek {
  flex: none;
  height: 36px;
  margin-top: -5px;
  padding: 0 16px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1.5px #0c0f19;
  font-size: 15px;
  font-weight: 500;
  transition: background-color 0.2s ease, transform 0.08s ease;
}
.peek:hover {
  background: #0c0f1914;
}
.peek:active {
  transform: translateY(2px);
}
.peek:focus-visible {
  outline: 2px solid #0c0f19;
  outline-offset: 3px;
}
.focus-enter-active,
.focus-leave-active {
  transition: opacity 0.25s ease, filter 0.25s ease;
}
.focus-enter-from,
.focus-leave-to {
  opacity: 0;
  filter: blur(8px);
}
.art {
  margin-top: 24px;
}
.gift-form,
.shut {
  min-width: 0;
  padding: 0 12px;
}
@media (min-width: 768px) {
  .give-inner {
    padding: 14px 14px 48px;
    border-radius: 48px;
  }
  .preview {
    padding: 48px 44px 56px;
    border-radius: 36px;
  }
  .gift-form,
  .shut {
    padding: 0 34px;
  }
}
@media (min-width: 1024px) {
  .give-inner {
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    padding: 14px;
  }
  /* The card stays in view while the form scrolls past it. */
  .preview-inner {
    position: sticky;
    top: 110px;
  }
  .gift-form,
  .shut {
    padding: 48px 44px 40px;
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
.pillar-link {
  text-decoration: underline;
  text-decoration-color: #c084fc;
  text-underline-offset: 4px;
}
.pillar-link:hover {
  color: #d8b4fe;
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
details[open]:not([data-closing]) summary svg {
  transform: rotate(45deg);
}
details p {
  max-width: 560px;
  padding: 0 22px 22px;
  font-size: 17px;
  line-height: 1.5;
  color: #c9c5d6;
  transition: opacity 0.25s ease;
}
details[open] p {
  animation: settle 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
}
details[data-closing] p {
  opacity: 0;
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
  summary svg,
  .focus-enter-active,
  .focus-leave-active {
    transition: none;
  }
}
</style>
