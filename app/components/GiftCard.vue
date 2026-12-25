<template>
  <!--
    The gift card from the poster, as one real object: it leans towards the
    pointer, flips when the plan changes, takes a ribbon once it is paid for,
    and turns over to show the note when a church opens it. Everything is sized
    in cqw, so it keeps its proportions at any width.
  -->
  <div
    ref="root"
    class="gift-card"
    :class="{ compact, tied: ribbon, turned: side === 'back', still: !settled }"
    @pointermove="onMove"
    @pointerleave="lean(0, 0)"
  >
    <div class="lean">
      <div ref="body" class="body">
        <div class="face front" :aria-hidden="side === 'back'">
          <p class="eyebrow">A gift for your church</p>
          <p class="title" :class="{ long: shown === 'teams_plus' }">{{ plan.name }}, for a year</p>
          <p v-if="!compact" class="note" :class="{ empty: !note }">{{ sealed ? "" : note || "Your note goes here." }}</p>
          <!-- Two rows, one over the other: the plan's facts, and only the name
               once it is wrapped, clear of the ribbon. -->
          <div class="facts">
            <p class="row open" :aria-hidden="ribbon">
              <span>{{ plan.people }} people</span>
              <span>{{ plan.storage }} of storage</span>
              <span class="from">From: {{ from || "you" }}</span>
            </p>
            <p v-if="!compact" class="row wrapped" :aria-hidden="!ribbon"><span class="from">From: {{ from }}</span></p>
          </div>
        </div>
        <div class="face back" :aria-hidden="side === 'front'">
          <p class="message" :class="{ small: note.length > 120 }">{{ note || "Enjoy it. You do a lot for this church." }}</p>
          <p class="signed">{{ from }}</p>
        </div>
        <div class="ribbon" aria-hidden="true">
          <span class="band across"></span>
          <span class="band down"></span>
          <svg class="bow" viewBox="0 0 120 90">
            <path class="tail left" d="M57 44 L34 84 L45 80 L50 88 L64 48 Z" />
            <path class="tail right" d="M63 44 L86 84 L75 80 L70 88 L56 48 Z" />
            <path class="loop left" d="M60 42 C44 10 14 4 8 20 C2 38 32 50 60 42 Z" />
            <path class="loop right" d="M60 42 C76 10 106 4 112 20 C118 38 88 50 60 42 Z" />
            <rect class="knot" x="50" y="32" width="20" height="20" rx="7" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    tier?: GiftTier
    from?: string
    note?: string
    /** Without the note, as on the poster. */
    compact?: boolean
    ribbon?: boolean
    /** Keeps the note for the back, so it isn't given away before the card turns. */
    sealed?: boolean
    side?: "front" | "back"
  }>(),
  { tier: "teams", from: "", note: "", side: "front" }
)

const root = ref<HTMLElement>()
const body = ref<HTMLElement>()
// The plan printed on the card. It changes at the halfway point of the flip,
// while the card is edge-on.
const shown = ref(props.tier)
const plan = computed(() => GIFT_TIERS[shown.value])
// Until mounted, a card that starts tied or turned is drawn that way at once.
const settled = ref(false)

let calm = true
let fine = false
onMounted(() => {
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches
  fine = matchMedia("(hover: hover) and (pointer: fine)").matches
  requestAnimationFrame(() => (settled.value = true))
})

const LEAN = 7 // degrees at the card's edge
const lean = (x: number, y: number) => {
  root.value?.style.setProperty("--lean-x", `${(-y * LEAN).toFixed(2)}deg`)
  root.value?.style.setProperty("--lean-y", `${(x * LEAN).toFixed(2)}deg`)
}
const onMove = (e: PointerEvent) => {
  if (calm || !fine || !root.value) return
  const box = root.value.getBoundingClientRect()
  lean(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1)
}

let flip: Animation | null = null
watch(
  () => props.tier,
  async (tier) => {
    flip?.cancel()
    if (calm || !body.value) {
      shown.value = tier
      return
    }
    const turn = (from: number, to: number, duration: number, easing: string) =>
      body.value!.animate([{ transform: `rotateY(${from}deg)` }, { transform: `rotateY(${to}deg)` }], { duration, easing })
    try {
      flip = turn(0, 90, 170, "cubic-bezier(.5,0,.9,.5)")
      await flip.finished
      shown.value = tier
      flip = turn(-90, 0, 420, "cubic-bezier(.2,.7,.2,1)")
    } catch {
      // Cancelled by a newer choice, which sets the plan itself.
    }
  }
)
onBeforeUnmount(() => flip?.cancel())
</script>

<style scoped>
.gift-card {
  container-type: inline-size;
  position: relative;
  width: 100%;
  aspect-ratio: 680 / 430;
  perspective: 1200px;
  cursor: default;
  user-select: none;
  -webkit-user-select: none;
}
.gift-card.compact {
  aspect-ratio: 680 / 280;
}
.lean,
.body {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}
.lean {
  transform: rotateX(var(--lean-x, 0deg)) rotateY(var(--lean-y, 0deg));
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.body {
  transition: transform 0.9s cubic-bezier(0.3, 0.7, 0.2, 1);
}
.turned .body {
  transform: rotateY(180deg);
}
.face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: 5cqw 6.5cqw 5.2cqw;
  border-radius: 3.4cqw;
  background: #faf7ff;
  color: #0c0f19;
  box-shadow: 0 3cqw 6cqw -2cqw rgba(5, 3, 12, 0.55);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.back {
  transform: rotateY(180deg);
}
.eyebrow {
  font-size: 3cqw;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #8a41c9;
}
.title {
  margin-top: 1.4cqw;
  font-family: var(--heading-font);
  font-size: 12.4cqw;
  font-weight: 800;
  line-height: 1.05;
  white-space: nowrap;
}
.title.long {
  font-size: 10.4cqw;
  line-height: 1.252;
}
.note {
  flex: 1;
  min-height: 0;
  margin-top: 1.6cqw;
  overflow: hidden;
  font-size: 4.1cqw;
  line-height: 1.35;
  color: #3b4151;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}
.note.empty {
  color: #6e7787;
}
.facts {
  display: grid;
  margin-top: auto;
  padding-top: 3.2cqw;
  background: repeating-linear-gradient(to right, #b9b5c4 0 0.9cqw, transparent 0.9cqw 1.5cqw) top / 100% 0.35cqw no-repeat;
  font-size: 3.6cqw;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
}
.row {
  grid-area: 1 / 1;
  display: flex;
  justify-content: space-between;
  gap: 3cqw;
  min-width: 0;
}
.wrapped {
  max-width: 78%;
}
.row,
.note {
  transition: opacity 0.35s ease;
}
.wrapped,
.tied .open,
.tied .note {
  opacity: 0;
}
.tied .wrapped {
  opacity: 1;
}
.from {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.back {
  justify-content: center;
}
.message {
  font-size: 5.6cqw;
  font-weight: 500;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.message.small {
  font-size: 4.5cqw;
}
.signed {
  margin-top: 3cqw;
  font-size: 3.8cqw;
  color: #8a41c9;
  font-weight: 600;
  overflow-wrap: anywhere;
}

/* The ribbon: two bands drawn across, then the bow pulled tight. Untying runs
   the same steps backwards, bow first. */
.ribbon {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 3.4cqw;
  pointer-events: none;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transform: translateZ(1px);
}
.band {
  position: absolute;
  background: linear-gradient(var(--grain), #6b17a9, #a855f7 22% 78%, #6b17a9);
  transition: transform 0.55s cubic-bezier(0.3, 0.7, 0.2, 1);
}
.across {
  --grain: to bottom;
  left: 0;
  right: 0;
  top: 62%;
  height: 6.4cqw;
  transform: scaleX(0);
  transform-origin: left;
  transition-delay: 0.4s;
}
.down {
  --grain: to right;
  top: 0;
  bottom: 0;
  left: 84%;
  width: 6.4cqw;
  transform: scaleY(0);
  transform-origin: top;
  transition-delay: 0.25s;
}
.tied .band {
  transform: none;
}
.tied .across {
  transition-delay: 0.1s;
}
.tied .down {
  transition-delay: 0.35s;
}
.bow {
  position: absolute;
  left: calc(84% + 3.2cqw);
  top: calc(62% + 3.2cqw);
  width: 25cqw;
  overflow: visible;
  transform: translate(-50%, -47%);
}
.bow > * {
  transform: scale(0);
  transform-origin: 60px 42px;
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.7, 0.4);
}
.tied .bow > * {
  transform: none;
  transition: transform 0.6s cubic-bezier(0.3, 1.45, 0.5, 1) 0.8s;
}
.tied .bow .loop.right {
  transition-delay: 0.88s;
}
.tied .bow .tail {
  transition-delay: 1s;
}
.loop {
  fill: #a855f7;
  stroke: #6b17a9;
  stroke-width: 1.5;
}
.tail {
  fill: #8a41c9;
}
.knot {
  fill: #c084fc;
}
.turned .ribbon {
  visibility: hidden;
}
.still *,
.still .bow > * {
  transition: none !important;
}
@media (prefers-reduced-motion: reduce) {
  .gift-card * {
    transition: none !important;
  }
}
</style>
