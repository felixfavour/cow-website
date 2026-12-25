<template>
  <!--
    What a church sees from its gift link. The card arrives tied; opening it
    pulls the bow, turns the card over to the note, then offers the claim.
  -->
  <section class="opening">
    <div class="words" aria-live="polite">
      <Transition name="focus" mode="out-in">
        <div :key="stage">
          <h1 class="heading">{{ words.title }}</h1>
          <p class="lead">{{ words.text }}</p>
        </div>
      </Transition>
    </div>

    <template v-if="gift && gift.status === 'paid'">
      <component
        :is="stage === 'sealed' ? 'button' : 'div'"
        class="slot"
        :type="stage === 'sealed' ? 'button' : undefined"
        :aria-label="stage === 'sealed' ? 'Open the gift' : undefined"
        @click="open"
      >
        <GiftCard :tier="gift.tier" :from="gift.giverName" :note="gift.note" sealed :ribbon="tied" :side="turned ? 'back' : 'front'" />
      </component>
      <div class="action">
        <Transition name="focus" mode="out-in">
          <button v-if="stage === 'sealed'" type="button" class="pill-btn" @click="open">Open it</button>
          <div v-else-if="stage === 'open'">
            <a ref="claim" :href="claimUrl" class="pill-btn">Claim it for your church</a>
            <p class="small">New here? Signing up is free, and your gift will be waiting.</p>
          </div>
        </Transition>
      </div>
    </template>
    <div v-else-if="stage === 'waiting'" class="slot blank" aria-hidden="true"></div>
    <button v-else-if="stage === 'offline'" type="button" class="pill-btn lone" @click="load">Try again</button>
    <a v-else href="/" class="pill-btn lone">See Cloud of Worship</a>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ code: string }>()
const { getGift } = useGift()
const capture = useSiteCapture()

const gift = ref<GiftView | null>(null)
const stage = ref<"waiting" | "sealed" | "opening" | "open" | "claimed" | "refunded" | "missing" | "offline">("waiting")
const tied = ref(true)
const turned = ref(false)
const claim = ref<HTMLElement>()

const claimUrl = computed(
  () => `https://app.cloudofworship.com/gift/${props.code}?utm_source=marketing_website&utm_medium=gift_link`
)
const words = computed(() => {
  switch (stage.value) {
    case "waiting":
      return { title: "There’s a gift here.", text: "Bringing it over now." }
    case "sealed":
    case "opening":
      return { title: "There’s a gift here for your church.", text: "Go on, pull the ribbon." }
    case "open":
      return {
        title: `${gift.value!.giverName} got your church a gift.`,
        text: `${GIFT_TIERS[gift.value!.tier].name}, for a year. It’s already paid for.`,
      }
    case "claimed":
      return { title: "This gift is already in use.", text: "A church has claimed it. If that was yours, sign in and it’s on." }
    case "refunded":
      return { title: "This gift was taken back.", text: "The link no longer works. The person who sent it can tell you more." }
    case "offline":
      return { title: "We couldn’t fetch your gift.", text: "It’s safe. Check your connection and try again." }
    default:
      return { title: "We can’t find this gift.", text: "Check the link is complete. If it still won’t open, write to hello@cloudofworship.com." }
  }
})

const load = async () => {
  stage.value = "waiting"
  if (!/^[\w-]{22}$/.test(props.code)) {
    stage.value = "missing"
    return
  }
  try {
    gift.value = await getGift(props.code)
    stage.value = gift.value.status === "paid" ? "sealed" : gift.value.status === "claimed" ? "claimed" : "refunded"
  } catch (error) {
    stage.value = error instanceof GiftError && error.code === "GIFT_NOT_FOUND" ? "missing" : "offline"
  }
}
onMounted(load)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const open = async () => {
  if (stage.value !== "sealed") return
  stage.value = "opening"
  capture("GIFT_OPENED", { tier: gift.value!.tier })
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
  tied.value = false
  // The next words are about who it's from, so make sure they can be seen.
  window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" })
  await wait(calm ? 0 : 850)
  turned.value = true
  await wait(calm ? 0 : 450)
  stage.value = "open"
  // The button they pressed is gone, so put keyboards on the next one.
  await wait(calm ? 0 : 450)
  await nextTick()
  claim.value?.focus({ preventScroll: true })
}
</script>

<style scoped>
.opening {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100svh;
  padding: 92px 20px 80px;
  text-align: center;
  color: #fff;
}
/* Room for the tallest words, so the card never moves as they change. */
.words {
  display: grid;
  align-items: end;
  width: 100%;
  max-width: 820px;
  min-height: clamp(176px, 26vw, 236px);
}
.heading {
  font-size: clamp(42px, 6.4vw, 78px);
  font-weight: 800;
  line-height: 0.98;
  overflow-wrap: anywhere;
}
.lead {
  max-width: 460px;
  margin: 16px auto 0;
  font-size: 18px;
  line-height: 1.4;
  color: #c9c5d6;
}
.slot {
  display: block;
  width: min(100%, 520px);
  margin-top: 36px;
  text-align: left;
  border-radius: 18px;
  animation: arrive 1s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
}
.slot:focus-visible {
  outline: 2px solid #c084fc;
  outline-offset: 6px;
}
button.slot :deep(.gift-card) {
  cursor: pointer;
}
.blank {
  aspect-ratio: 680 / 430;
  background: #ffffff14;
  animation: none;
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(48px) rotate(-3deg);
  }
}
.action {
  min-height: 92px;
  margin-top: 34px;
}
.small {
  margin-top: 18px;
  font-size: 15px;
  color: #c9c5d6;
}
.lone {
  margin-top: 36px;
}
.focus-enter-active {
  transition: opacity 0.5s ease, filter 0.5s ease;
}
.focus-leave-active {
  transition: opacity 0.2s ease, filter 0.2s ease;
}
.focus-enter-from,
.focus-leave-to {
  opacity: 0;
  filter: blur(10px);
}
@media (prefers-reduced-motion: reduce) {
  .slot {
    animation: none;
  }
  .focus-enter-active,
  .focus-leave-active {
    transition: none;
  }
}
</style>
