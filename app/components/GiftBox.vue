<template>
  <!--
    The gift being prepared. Open, the card stands in the box to be read and
    written. Wrapped, it drops in, the lid lands and the ribbon ties itself.
    Every layer shares one 100 x 92 drawing, sized in cqw like GiftCard.
  -->
  <div class="gift-box" :class="[tier, { wrapped, sent, still: !settled }]">
    <div class="all">
      <svg class="layer" viewBox="0 0 100 92" aria-hidden="true">
        <ellipse cx="50" cy="90.5" rx="49" ry="2.4" class="ground" />
        <path d="M10 44 H90 L96 51 H4 Z" class="inside" />
      </svg>

      <div class="mouth" :aria-hidden="wrapped">
        <div class="card"><GiftCard :tier="tier" :from="from" :note="note" /></div>
      </div>

      <svg class="layer" viewBox="0 0 100 92" aria-hidden="true">
        <defs>
          <pattern :id="`${id}-dots`" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="translate(2 1)">
            <circle cx="2" cy="2" r="0.75" class="dot" />
            <circle cx="6" cy="6" r="0.75" class="dot" />
          </pattern>
          <linearGradient :id="`${id}-shade`" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stop-color="#fff" class="shine" />
            <stop offset="0.5" stop-color="#fff" stop-opacity="0" />
            <stop offset="1" stop-color="#1a0633" stop-opacity="0.2" />
          </linearGradient>
          <linearGradient :id="`${id}-under`" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stop-color="#1a0633" stop-opacity="0.38" />
            <stop offset="1" stop-color="#1a0633" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path d="M4 50 H96 V88.5 Q96 91 93.5 91 H6.5 Q4 91 4 88.5 Z" class="paper" />
        <path d="M4 50 H96 V88.5 Q96 91 93.5 91 H6.5 Q4 91 4 88.5 Z" :fill="`url(#${id}-dots)`" />
        <g class="band">
          <rect x="44" y="50" width="12" height="41" class="ribbon" />
          <rect x="45" y="50" width="1.4" height="41" class="lining" />
          <rect x="53.6" y="50" width="1.4" height="41" class="lining" />
        </g>
        <path d="M4 50 H96 V88.5 Q96 91 93.5 91 H6.5 Q4 91 4 88.5 Z" :fill="`url(#${id}-shade)`" />
      </svg>

      <svg class="layer lid" viewBox="0 0 100 92" aria-hidden="true">
        <rect x="4" y="57" width="92" height="4" :fill="`url(#${id}-under)`" />
        <path d="M9 41 H91 L98 48 H2 Z" class="paper top" />
        <path d="M6.5 43.4 H93.5 L95.5 45.4 H4.5 Z" class="ribbon" />
        <path d="M5.9 44 H94.1 L94.5 44.4 H5.5 Z" class="lining" />
        <path d="M44.9 41 H55.1 L56 48 H44 Z" class="ribbon" />
        <rect x="2" y="47.5" width="96" height="10" rx="1" class="paper" />
        <rect x="2" y="47.5" width="96" height="10" rx="1" :fill="`url(#${id}-dots)`" />
        <rect x="44" y="47.5" width="12" height="10" class="ribbon" />
        <rect x="45" y="47.5" width="1.4" height="10" class="lining" />
        <rect x="53.6" y="47.5" width="1.4" height="10" class="lining" />
        <rect x="2" y="47.5" width="96" height="10" rx="1" :fill="`url(#${id}-shade)`" />
        <rect x="2.4" y="47.5" width="95.2" height="0.6" rx="0.3" fill="#fff" opacity="0.45" />
        <g class="bow">
          <path class="piece tail" d="M48 42 C44 52 39 58 33 64 L39.5 63.5 L42.5 69 C47 62 51 53 52 43 Z" />
          <path class="piece tail" d="M52 42 C56 52 61 58 67 64 L60.5 63.5 L57.5 69 C53 62 49 53 48 43 Z" />
          <g class="piece">
            <path class="ribbon" d="M50 42 C43 24 20 15 16 26 C12 38 34 47 50 42 Z" />
            <path class="lining" d="M50 42 C43 31 28 24 23.5 29 C20 36 36 43 50 42 Z" />
          </g>
          <g class="piece">
            <path class="ribbon" d="M50 42 C57 24 80 15 84 26 C88 38 66 47 50 42 Z" />
            <path class="lining" d="M50 42 C57 31 72 24 76.5 29 C80 36 64 43 50 42 Z" />
          </g>
          <rect class="piece knot" x="44.6" y="36.6" width="10.8" height="10.4" rx="4" />
        </g>
      </svg>

      <div class="tag" :aria-hidden="!wrapped">
        <small>From</small>
        <span>{{ from || "you" }}</span>
      </div>
      <svg v-if="sent" class="layer sparks" viewBox="0 0 100 92" aria-hidden="true">
        <path v-for="(a, i) in 12" :key="a" d="M50 12 V5" :style="{ '--turn': `${i * 30}deg` }" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    tier?: GiftTier
    from?: string
    note?: string
    wrapped?: boolean
    /** Paid for: the bow gives a hop and throws a few sparks. */
    sent?: boolean
  }>(),
  { tier: "teams", from: "", note: "" }
)

const id = useId()
// Until mounted, a box that starts wrapped is drawn that way at once.
const settled = ref(false)
onMounted(() => requestAnimationFrame(() => (settled.value = true)))
</script>

<style scoped>
.gift-box {
  --soft: cubic-bezier(0.2, 0.7, 0.2, 1);
  --paper: #e9d5ff;
  --top: #f3e8ff;
  --dot: #c084fc;
  /* Violet, lined and edged in the coral accent. */
  --ribbon: #7e22ce;
  --tail: #581c87;
  --lining: #ff8980;
  --knot: #9333ea;
  --shine: 0.22;
  container-type: inline-size;
  position: relative;
  width: 100%;
  aspect-ratio: 100 / 92;
  cursor: default;
  user-select: none;
  -webkit-user-select: none;
}
/* Teams Plus gets the good paper, and the ribbon the other way round. */
.gift-box.teams_plus {
  --paper: #3b0764;
  --top: #581c87;
  --dot: #7e22ce;
  --ribbon: #ff8980;
  --tail: #d8b4fe;
  --lining: #e9d5ff;
  --knot: #ff8980;
  --shine: 0.09;
}
.all,
.layer,
.mouth {
  position: absolute;
  inset: 0;
}
.layer {
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
/* Wrapped, the box is shorter, so it moves up to stay in the middle. */
.all {
  transition: transform 0.7s var(--soft);
}
.wrapped .all {
  transform: translateY(-9cqw);
}
.paper {
  fill: var(--paper);
}
.top {
  fill: var(--top);
}
.dot {
  fill: var(--dot);
}
.ribbon {
  fill: var(--ribbon);
}
.tail {
  fill: var(--tail);
}
.lining {
  fill: var(--lining);
}
.knot {
  fill: var(--knot);
}
.paper,
.dot,
.ribbon,
.tail,
.lining,
.knot {
  transition: fill 0.45s ease;
}
.shine {
  stop-opacity: var(--shine);
}
.inside {
  fill: #1f0a3d;
}
.ground {
  fill: #2a0a55;
  opacity: 0.35;
  filter: blur(1.4px);
}

/* Cuts the card off at the bottom of the box while it is inside. */
.mouth {
  clip-path: inset(-12cqw -12cqw 2cqw);
}
.card {
  position: absolute;
  left: 8cqw;
  top: -1.5cqw;
  width: 84cqw;
}

/* Unwrapping: ribbon off, lid away, card up. */
.card {
  transition: transform 0.75s var(--soft) 0.32s;
}
.lid {
  opacity: 0;
  transform: translate(10cqw, -52cqw) rotate(12deg);
  transform-origin: 50% 50%;
  transition: transform 0.5s cubic-bezier(0.5, 0, 0.8, 0.5) 0.12s, opacity 0.2s ease 0.4s;
}
.band {
  transform: scaleY(0);
  transform-origin: 50px 91px;
  transition: transform 0.25s ease;
}
.piece {
  transform: scale(0);
  transform-origin: 50px 42px;
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.7, 0.4);
}
.tag {
  position: absolute;
  left: 61cqw;
  top: 68cqw;
  max-width: 34cqw;
  padding: 1.8cqw 3.2cqw 2.2cqw 5.6cqw;
  border-radius: 4cqw 1.6cqw 1.6cqw 4cqw;
  background: radial-gradient(circle at 2.8cqw 50%, var(--lining) 0.8cqw, transparent 0.9cqw), #faf7ff;
  box-shadow: 0 1cqw 2.4cqw -0.6cqw rgba(26, 6, 51, 0.5);
  font-size: 3.9cqw;
  font-weight: 600;
  line-height: 1.2;
  color: #0c0f19;
  opacity: 0;
  transform: translateY(-3cqw) rotate(-16deg);
  transform-origin: 0 50%;
  transition: transform 0.2s ease, opacity 0.15s ease;
}
.tag small {
  display: block;
  font-size: 2.8cqw;
  font-weight: 500;
  color: #5d6270;
}
/* Two lines hold any real name; only a very long one is cut. */
.tag span {
  display: -webkit-box;
  overflow: hidden;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* Wrapping: card in, lid down, ribbon up and over, bow, tag. */
.wrapped .card {
  transform: translateY(53cqw);
  transition: transform 0.6s cubic-bezier(0.5, 0, 0.6, 1);
}
.wrapped .lid {
  opacity: 1;
  transform: none;
  transition: transform 0.55s cubic-bezier(0.3, 1.25, 0.5, 1) 0.42s, opacity 0.15s ease 0.42s;
}
.wrapped .band {
  transform: none;
  transition: transform 0.4s var(--soft) 0.8s;
}
.wrapped .piece {
  transform: none;
  transition: transform 0.6s cubic-bezier(0.3, 1.5, 0.5, 1) 1.1s;
}
.wrapped .knot {
  transition-delay: 1.05s;
}
.wrapped .tag {
  opacity: 1;
  transform: rotate(7deg);
  transition: transform 0.7s cubic-bezier(0.3, 1.8, 0.5, 1) 1.4s, opacity 0.2s ease 1.4s;
}

.sent .bow {
  transform-origin: 50px 46px;
  animation: hop 0.8s var(--soft);
}
.sparks path {
  fill: none;
  stroke: #fff;
  stroke-width: 1.2;
  stroke-linecap: round;
  stroke-dasharray: 7;
  stroke-dashoffset: 7;
  opacity: 0;
  transform: rotate(var(--turn));
  transform-origin: 50px 40px;
  animation: spark 0.9s var(--soft) 0.15s;
}
@keyframes hop {
  30% {
    transform: scale(1.14, 0.9);
  }
  60% {
    transform: scale(0.95, 1.08);
  }
}
@keyframes spark {
  0% {
    opacity: 1;
    stroke-dashoffset: 7;
  }
  60% {
    opacity: 1;
    stroke-dashoffset: 0;
  }
  100% {
    opacity: 0;
    stroke-dashoffset: -7;
  }
}
.still * {
  transition: none !important;
}
@media (prefers-reduced-motion: reduce) {
  .gift-box * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
