<template>
  <!-- A silent clip of the real app. It loads and plays only while it is on
       screen, and anyone can pause it. -->
  <div ref="root" class="app-clip">
    <video
      ref="video"
      :src="loaded ? src : undefined"
      :poster="poster"
      :width="width"
      :height="height"
      muted
      loop
      playsinline
      preload="none"
      disablepictureinpicture
      :aria-label="label"
    ></video>
    <button type="button" class="pause" :aria-label="playing ? 'Pause video' : 'Play video'" @click="playing = !playing">
      <component :is="playing ? PhPause : PhPlay" weight="fill" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup>
import { PhPause, PhPlay } from "@phosphor-icons/vue"

defineProps({
  src: { type: String, required: true },
  poster: { type: String, required: true },
  width: { type: Number, default: 1600 },
  height: { type: Number, default: 804 },
  label: { type: String, required: true },
})

const root = ref(null)
const video = ref(null)
const onScreen = ref(false)
const loaded = ref(false)
const playing = ref(true)

watch([onScreen, playing], async () => {
  if (onScreen.value && playing.value) {
    loaded.value = true
    await nextTick()
    video.value?.play().catch(() => {})
  } else video.value?.pause()
})

let observer = null
onMounted(() => {
  // Visitors who ask for reduced motion see the poster until they press play.
  playing.value = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  observer = new IntersectionObserver(([entry]) => (onScreen.value = entry.isIntersecting), { threshold: 0.2 })
  observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.app-clip {
  position: relative;
  overflow: hidden;
}
video {
  display: block;
  width: 100%;
  height: auto;
}
.pause {
  position: absolute;
  left: 14px;
  bottom: 14px;
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 9999px;
  background: rgba(12, 15, 25, 0.72);
  color: #ffffff;
}
.pause:hover {
  background: #0c0f19;
}
.pause:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}
</style>
