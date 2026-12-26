<template>
  <!--
    After paying. The box they wrapped moves to the middle of the page, its bow
    hops once the payment lands, then the link slides out from under it.
  -->
  <section class="wrapped" :class="state" aria-live="polite">
    <h1 ref="heading" tabindex="-1" class="heading">{{ words.title }}</h1>
    <p class="lead">{{ words.text }}</p>

    <div v-if="state !== 'missing'" ref="slot" class="slot">
      <GiftBox :tier="tier" :from="from" :note="note" wrapped :sent="sent" />
    </div>

    <div v-if="state === 'wrapped'" class="share">
      <p class="link">{{ link.replace(/^https?:\/\//, "") }}</p>
      <div class="buttons">
        <button type="button" class="pill-btn" @click="copy">
          <PhCheck v-if="copied" :size="20" weight="bold" /><PhCopy v-else :size="20" />
          {{ copied ? "Copied" : "Copy link" }}
        </button>
        <button v-if="canShare" type="button" class="quiet" @click="share">Share</button>
        <a v-else :href="whatsapp" target="_blank" rel="noopener" class="quiet" @click="shared('whatsapp')">Send on WhatsApp</a>
      </div>
    </div>
    <a v-if="state === 'missing' || state === 'opened'" href="/gift" class="pill-btn again">Give another gift</a>
  </section>
</template>

<script setup lang="ts">
import { PhCheck, PhCopy } from "@phosphor-icons/vue"

const props = defineProps<{
  checkoutId: string
  method: "overlay" | "redirect"
  /** What the giver typed, shown while the payment is being checked. */
  order?: GiftOrder
  /** Where the box was on screen, so it can travel from there. */
  origin?: DOMRect
}>()

const { confirm } = useGift()
const capture = useSiteCapture()

const receipt = ref<GiftReceipt | null>(null)
const state = ref<"checking" | "wrapped" | "later" | "opened" | "missing">("checking")
const sent = ref(false)
const slot = ref<HTMLElement>()
const heading = ref<HTMLElement>()
const copied = ref(false)
const canShare = ref(false)

const tier = computed(() => receipt.value?.tier ?? props.order?.tier ?? "teams")
const from = computed(() => receipt.value?.giverName ?? props.order?.giverName ?? "")
const note = computed(() => receipt.value?.note ?? props.order?.note.trim() ?? "")
const link = computed(() => (receipt.value?.code ? `${window.location.origin}/gift/${receipt.value.code}` : ""))
const message = computed(() => `I got your church a gift: a year of Cloud of Worship ${GIFT_TIERS[tier.value].name}. Open it here:`)
const whatsapp = computed(() => `https://wa.me/?text=${encodeURIComponent(`${message.value} ${link.value}`)}`)

const words = computed(() => {
  switch (state.value) {
    case "checking":
      return { title: "One last check.", text: "We’re making sure your payment landed. Keep this page open." }
    case "wrapped":
      return {
        title: "It’s ready to give.",
        text: receipt.value?.churchEmailed
          ? "We’ve emailed it to the church. Here’s the link too. It works once and never expires."
          : "Send them this link. It works once and never expires.",
      }
    case "later":
      return { title: "Your payment is on its way.", text: "It can take a few minutes to land. We’ll email your gift link as soon as it does, so you can close this page." }
    case "opened":
      return receipt.value?.status === "refunded"
        ? { title: "This gift was refunded.", text: "The link no longer works." }
        : { title: "They’ve opened it.", text: "Your gift is already with its church. Well done, you." }
    default:
      return { title: "We can’t find that gift.", text: "If you paid, your gift link is in your email. Stuck? Write to hello@cloudofworship.com." }
  }
})

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const travel = () => {
  const to = slot.value?.getBoundingClientRect()
  if (!to || calm()) return
  const from = props.origin
  const start = from
    ? `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`
    : "translateY(40px)"
  slot.value!.animate([{ transform: start, ...(!from && { opacity: 0 }) }, { transform: "none", opacity: 1 }], {
    duration: 900,
    easing: "cubic-bezier(.2,.7,.2,1)",
  })
}

onMounted(async () => {
  canShare.value = typeof navigator.share === "function"
  heading.value?.focus({ preventScroll: true })
  travel()
  try {
    // Ask while the box is still moving. The answer is shown once it lands.
    const [found] = await Promise.all([confirm(props.checkoutId), wait(calm() ? 0 : 900)])
    if (!found) {
      state.value = "later"
      return
    }
    receipt.value = found
    if (found.status !== "paid" || !found.code) {
      state.value = "opened"
      return
    }
    sent.value = true
    // A refresh asks again, but the gift was only bought once.
    const seen = `gift-${props.checkoutId}`
    if (!sessionStorage.getItem(seen)) {
      sessionStorage.setItem(seen, "1")
      capture("GIFT_CHECKOUT_COMPLETED", { tier: found.tier, method: props.method }, 5)
    }
    await wait(calm() ? 0 : 1100)
    state.value = "wrapped"
  } catch {
    state.value = "missing"
  }
})

const shared = (method: string) => capture("GIFT_LINK_SHARED", { tier: tier.value, method })
let reset: ReturnType<typeof setTimeout>
const copy = async () => {
  try {
    await navigator.clipboard.writeText(link.value)
  } catch {
    window.prompt("Copy your gift link", link.value)
  }
  copied.value = true
  clearTimeout(reset)
  reset = setTimeout(() => (copied.value = false), 2000)
  shared("copy")
}
const share = async () => {
  try {
    await navigator.share({ text: message.value, url: link.value })
    shared("share_sheet")
  } catch {
    // Closed without choosing anything.
  }
}
onBeforeUnmount(() => clearTimeout(reset))
</script>

<style scoped>
.wrapped {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100svh;
  padding: clamp(100px, 14vw, 140px) 20px 90px;
  text-align: center;
  color: #fff;
}
.heading {
  font-size: clamp(44px, 7vw, 84px);
  font-weight: 800;
  line-height: 0.98;
  outline: none;
}
.lead {
  max-width: 460px;
  min-height: 2.8em;
  margin-top: 16px;
  font-size: 18px;
  line-height: 1.4;
  color: #c9c5d6;
}
.slot {
  position: relative;
  z-index: 1;
  width: min(100%, 420px);
  margin-top: 0;
  text-align: left;
  transform-origin: top left;
}
.share {
  width: min(100%, 460px);
  margin-top: 28px;
  animation: slide-out 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
}
@keyframes slide-out {
  from {
    opacity: 0;
    transform: translateY(-90px);
  }
}
.link {
  padding: 15px 20px;
  border-radius: 999px;
  background: #ffffff14;
  font-size: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  user-select: all;
}
.buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  margin-top: 20px;
}
.buttons .pill-btn {
  gap: 8px;
  min-width: 142px;
}
.quiet {
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 24px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1px #ffffff4d;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s ease, transform 0.08s ease;
}
.quiet:hover {
  background: #ffffff1a;
}
.quiet:active {
  transform: translateY(2px);
}
.quiet:focus-visible {
  outline: 2px solid #c084fc;
  outline-offset: 3px;
}
.again {
  margin-top: 36px;
}
@media (prefers-reduced-motion: reduce) {
  .share {
    animation: none;
  }
}
</style>
