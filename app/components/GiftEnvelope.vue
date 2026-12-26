<template>
  <!--
    The gift as it arrives: an envelope that lands shut, lifts its flap and lets
    the card rise out. The motion is CSS only and ends on the plain styles, so
    with reduced motion the envelope is simply open. Sized in cqw, like GiftCard.
  -->
  <div class="gift-envelope">
    <div class="lining"></div>
    <svg class="flap" viewBox="0 0 100 24" preserveAspectRatio="none">
      <path d="M2 24 H98 L53 1.4 Q50 0 47 1.4 Z" />
    </svg>
    <div class="mouth">
      <div class="card">
        <p class="eyebrow">A gift for your church</p>
        <p class="title">{{ plan.name }}, for a year</p>
        <p class="facts">{{ plan.people }} people, {{ plan.storage }} of storage</p>
      </div>
    </div>
    <div class="pocket">
      <svg viewBox="0 0 100 36">
        <path class="side" d="M0 1.6 Q0 -0.6 2 0.4 L50 19 V36 H3 Q0 36 0 33 Z" />
        <path class="side" d="M100 1.6 Q100 -0.6 98 0.4 L50 19 V36 H97 Q100 36 100 33 Z" />
        <path class="bottom" d="M1 35 L46.5 16.6 Q50 15.2 53.5 16.6 L99 35 Q98.2 36 97 36 H3 Q1.8 36 1 35 Z" />
      </svg>
      <p class="from">From: you</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const plan = GIFT_TIERS.teams
</script>

<style scoped>
.gift-envelope {
  --soft: cubic-bezier(0.2, 0.7, 0.2, 1);
  container-type: inline-size;
  isolation: isolate;
  position: relative;
  width: 100%;
  aspect-ratio: 100 / 60;
  cursor: default;
  user-select: none;
  -webkit-user-select: none;
}
/* The envelope's body is the bottom 36cqw. The card stands 24cqw clear of it. */
.lining,
.pocket {
  position: absolute;
  inset: 24cqw 0 0;
}
.lining {
  border-radius: 1cqw 1cqw 3cqw 3cqw;
  background: #6b17a9;
  box-shadow: 0 3cqw 6cqw -2cqw rgba(5, 3, 12, 0.55);
}
.flap {
  position: absolute;
  left: 0;
  top: 0.4cqw;
  width: 100%;
  height: 24cqw;
  fill: #8a41c9;
  transform-origin: bottom;
  animation: unseal 0.65s var(--soft) 1.3s backwards;
}
/* Cuts the card off at the envelope's bottom edge while it is still inside. */
.mouth {
  position: absolute;
  inset: 0;
  clip-path: inset(-6cqw -4cqw 1cqw);
}
.card {
  position: absolute;
  inset: 0 5cqw auto;
  height: 52cqw;
  padding-top: 5.2cqw;
  border-radius: 2.6cqw;
  background: #faf7ff;
  color: #0c0f19;
  text-align: center;
  white-space: nowrap;
  animation: draw-out 0.95s var(--soft) 1.65s backwards;
}
.eyebrow {
  font-size: 2.8cqw;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #8a41c9;
}
.title {
  margin-top: 1.4cqw;
  font-size: 8.4cqw;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.035em;
}
.facts {
  margin-top: 1.4cqw;
  font-size: 3.4cqw;
  font-weight: 500;
  line-height: 1.3;
}
.eyebrow,
.title,
.facts {
  animation: focus-in 0.8s var(--soft) 1.85s backwards;
}
.title {
  animation-delay: 1.95s;
}
.facts {
  animation-delay: 2.05s;
}
.pocket svg {
  display: block;
  width: 100%;
  height: 100%;
}
.side {
  fill: #d8b4fe;
}
.bottom {
  fill: #e9d5ff;
  filter: drop-shadow(0 -0.4px 0.6px rgba(59, 7, 100, 0.3));
}
.from {
  position: absolute;
  inset: auto 0 4.4cqw;
  text-align: center;
  font-size: 4cqw;
  font-weight: 500;
  line-height: 1.3;
  color: #0c0f19;
}

/* Shut, the flap lies over the pocket in the envelope's own colour. Edge-on at
   halfway, it goes behind the card and shows its lining. */
@keyframes unseal {
  0% {
    z-index: 1;
    fill: #f3e8ff;
    transform: perspective(160cqw) rotateX(-180deg);
    animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5);
  }
  45% {
    z-index: 1;
    fill: #f3e8ff;
    transform: perspective(160cqw) rotateX(-90deg);
  }
  45.01% {
    z-index: 0;
    fill: #8a41c9;
    transform: perspective(160cqw) rotateX(-90deg);
    animation-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  100% {
    z-index: 0;
    fill: #8a41c9;
    transform: perspective(160cqw) rotateX(0deg);
  }
}
@keyframes draw-out {
  from {
    transform: translateY(44cqw);
  }
}
@keyframes focus-in {
  from {
    opacity: 0;
    filter: blur(12px);
    color: #c084fc;
  }
  60% {
    color: #8a41c9;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gift-envelope * {
    animation: none !important;
  }
}
</style>
