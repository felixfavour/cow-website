<template>
  <!-- Our second product, on its own night sky. The window shows the real panel
       in the app, from asking to the slides arriving in the schedule. -->
  <section class="home-pillar bg-[#FBF7FF] px-2 pb-16 pt-2 md:px-[39px] md:pb-24" aria-labelledby="pillar-heading">
    <div ref="panel" class="night relative overflow-hidden rounded-[32px] md:rounded-[48px]">
      <PillarSky :paused="!onScreen || still" />

      <div class="layout relative">
        <div class="words">
          <img
            :src="`/images/pillar-mascot.svg${onScreen && !still ? '#greeting' : ''}`"
            alt=""
            width="150"
            height="150"
            loading="lazy"
            draggable="false"
            class="mascot"
          />
          <h2 id="pillar-heading" class="font-bold text-white">Meet Pillar.</h2>
          <p class="mt-4 max-w-[360px] text-[18px] leading-[1.35] text-white md:text-[20px]">
            {{ pillarProduct.note }}
          </p>
          <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
            <a :href="pillarProduct.href" class="pill-btn">Join the waitlist</a>
            <span class="text-[15px] text-white/75">Rolling out to churches now</span>
          </div>
        </div>

        <AppClip
          class="window"
          src="/videos/home/pillar.mp4"
          poster="/videos/home/pillar-poster.webp"
          :height="1014"
          label="Asking Pillar for two hymns, Psalm 23 and an interlude, and the slides arriving in the schedule"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import { pillarProduct } from "~/data/products"

const panel = ref(null)
const onScreen = ref(false)
const still = ref(false)

let observer = null
onMounted(() => {
  still.value = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  observer = new IntersectionObserver(([entry]) => (onScreen.value = entry.isIntersecting), { threshold: 0.2 })
  observer.observe(panel.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.night {
  background:
    radial-gradient(70% 60% at 72% 108%, rgba(168, 85, 247, 0.75) 0%, rgba(126, 34, 206, 0.35) 45%, rgba(126, 34, 206, 0) 100%),
    #0c0f19;
}
.layout {
  display: grid;
  gap: 40px;
  padding: 40px 0 0 24px;
}
.words {
  padding-right: 24px;
}
.mascot {
  width: 120px;
  height: 120px;
  margin: 0 0 14px -12px;
  user-select: none;
}
h2 {
  font-size: clamp(56px, 7.4vw, 112px);
  line-height: 0.9;
  letter-spacing: -0.02em;
}
/* The window runs off the panel's right and bottom edges. */
.window {
  border-radius: 18px 0 0 0;
  box-shadow: 0 0 0 6px rgba(255, 255, 255, 0.14), 0 30px 80px -20px rgba(0, 0, 0, 0.7);
}
.window :deep(video) {
  /* Cropped from the left, so the chat reads at any size. */
  aspect-ratio: 1;
  object-fit: cover;
  object-position: right;
}
@media (min-width: 1024px) {
  .layout {
    grid-template-columns: minmax(330px, 0.62fr) 1fr;
    align-items: center;
    gap: 48px;
    padding: 72px 0 0 64px;
  }
  .words {
    padding: 0 0 72px;
  }
  .mascot {
    width: 150px;
    height: 150px;
  }
  .window :deep(video) {
    aspect-ratio: 1260 / 1014;
  }
  .window {
    align-self: end;
    border-radius: 28px 0 0 0;
  }
}
</style>
